-- ROBUSTEZ (auditoría 2026-11-28): tope de tareas sin bloquear el guardado (C7), límites y registro de IA en la base (I5, P4)
-- y borrado de la propia cuenta (C9). Todo es aditivo o reemplaza funciones sin cambiar su firma: el código ya publicado sigue funcionando.

-- ───────────── C7 · tope de tareas ─────────────
-- Antes: el disparador contaba TODAS las filas y se disparaba también al actualizar (upsert) una tarea existente:
-- al llegar a 500 se bloqueaba todo el guardado. Ahora solo cuenta tareas NUEVAS: 500 sin terminar y 5000 en total.
create or replace function public.limitar_tareas() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if exists (select 1 from public.tareas t where t.id = new.id) then
    return new; -- es la actualización de una tarea que ya existe
  end if;
  if new.estado <> 'hecha' and (select count(*) from public.tareas t where t.user_id = new.user_id and t.estado <> 'hecha') >= 500 then
    raise exception 'limite_tareas' using errcode = 'P0001';
  end if;
  if (select count(*) from public.tareas t where t.user_id = new.user_id) >= 5000 then
    raise exception 'limite_tareas' using errcode = 'P0001';
  end if;
  return new;
end $$;

-- ───────────── P4 · la fecha del tope diario no puede volver atrás ─────────────
create or replace function public.reservar_ia(p_dia date) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_hoy  date := (now() at time zone 'utc')::date;
  v_n    integer;
begin
  if v_user is null or p_dia is null or p_dia < v_hoy - 1 or p_dia > v_hoy + 1 then
    return -1;
  end if;
  -- si ya se contó un día posterior, no se acepta uno anterior (así no se suman topes cambiando la fecha)
  if p_dia < coalesce((select max(u.dia) from public.uso_ia u where u.user_id = v_user), p_dia) then
    return -1;
  end if;
  insert into public.uso_ia as u (user_id, dia, llamadas) values (v_user, p_dia, 1)
  on conflict (user_id, dia) do update set llamadas = u.llamadas + 1 where u.llamadas < 10
  returning u.llamadas into v_n;
  return coalesce(v_n, -1);
end $$;
revoke execute on function public.reservar_ia(date) from public, anon;
grant execute on function public.reservar_ia(date) to authenticated;

-- Devuelve una partida cuando la IA falló. SOLO el servidor (clave secreta): si la persona pudiera llamarla, anularía su tope.
create function public.devolver_ia(p_user uuid, p_dia date) returns void
language sql security definer set search_path = '' as $$
  update public.uso_ia set llamadas = llamadas - 1 where user_id = p_user and dia = p_dia and llamadas > 0;
$$;
revoke execute on function public.devolver_ia(uuid, date) from public, anon, authenticated;
grant execute on function public.devolver_ia(uuid, date) to service_role;

-- ───────────── I5 · límites sin cuenta y registro del gasto de IA ─────────────
-- Sin políticas: ni anónimos ni personas con cuenta pueden leer o escribir estas tablas; solo el servidor.
create table public.ia_cupos (
  clave  text not null check (char_length(clave) between 3 and 120),
  inicio timestamptz not null,
  n      integer not null default 0,
  primary key (clave, inicio)
);
alter table public.ia_cupos enable row level security;
revoke all on public.ia_cupos from anon, authenticated;

-- Reserva atómica en una ventana fija. Devuelve false si ya se llegó al máximo.
create function public.consumir_cupo(p_clave text, p_max integer, p_segundos integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_inicio timestamptz := to_timestamp(floor(extract(epoch from now()) / p_segundos) * p_segundos);
  v_n integer;
begin
  delete from public.ia_cupos where clave = p_clave and inicio < now() - interval '2 days';
  insert into public.ia_cupos as c (clave, inicio, n) values (p_clave, v_inicio, 1)
  on conflict (clave, inicio) do update set n = c.n + 1 where c.n < p_max
  returning c.n into v_n;
  return v_n is not null and v_n <= p_max;
end $$;
revoke execute on function public.consumir_cupo(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consumir_cupo(text, integer, integer) to service_role;

create table public.ia_llamadas (
  id             bigint generated always as identity primary key,
  creado_en      timestamptz not null default now(),
  user_id        uuid references auth.users (id) on delete set null,
  modo           text not null check (modo in ('onboarding', 'app')),
  modelo         text not null,
  ok             boolean not null,
  tokens_entrada integer not null default 0,
  tokens_salida  integer not null default 0,
  usd            numeric(12, 6) not null default 0,
  ms             integer not null default 0
);
create index ia_llamadas_creado_idx on public.ia_llamadas (creado_en);
create index ia_llamadas_user_idx on public.ia_llamadas (user_id);
alter table public.ia_llamadas enable row level security;
revoke all on public.ia_llamadas from anon, authenticated;

create function public.gasto_ia(p_desde timestamptz) returns numeric
language sql security definer stable set search_path = '' as $$
  select coalesce(sum(usd), 0) from public.ia_llamadas where creado_en >= p_desde;
$$;
revoke execute on function public.gasto_ia(timestamptz) from public, anon, authenticated;
grant execute on function public.gasto_ia(timestamptz) to service_role;

-- ───────────── C9 · borrar la propia cuenta ─────────────
-- Borra SOLO a quien la llama; las tareas, días, perfil y uso caen en cascada.
create function public.borrar_mi_cuenta() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
begin
  if v_user is null then
    raise exception 'sin_sesion' using errcode = '28000';
  end if;
  delete from auth.users where id = v_user;
end $$;
revoke execute on function public.borrar_mi_cuenta() from public, anon;
grant execute on function public.borrar_mi_cuenta() to authenticated;
