-- NÚCLEO DE RESPIRO: perfil, tareas, días y uso de IA. Cada persona solo ve y toca lo suyo (RLS en TODAS las tablas).
-- Reglas: las políticas usan (select auth.uid()) y las columnas de las políticas están indexadas (guía 25).

-- ───────────── perfil ─────────────
create table public.profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  momento      text check (momento in ('despertar', 'trabajo', 'mediodia')),
  dias_respiro integer not null default 0 check (dias_respiro >= 0 and dias_respiro < 100000),
  contado      date,
  creado_en    timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy profiles_select on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy profiles_insert on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy profiles_update on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- sin política de delete: el perfil solo desaparece al borrar la cuenta (cascade)

-- ───────────── tareas ─────────────
create table public.tareas (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titulo       text not null check (char_length(titulo) between 1 and 200),
  esfuerzo     text not null check (esfuerzo in ('baja', 'media', 'alta')),
  min          integer not null default 15 check (min between 1 and 600),
  estado       text not null check (estado in ('hoy', 'espera', 'hecha')),
  guardada     date not null,
  hecha_en     date,
  pasos        jsonb check (pasos is null or (jsonb_typeof(pasos) = 'array' and jsonb_array_length(pasos) <= 10 and pg_column_size(pasos) < 4000)),
  origen_pasos text check (origen_pasos in ('ia', 'plantilla')),
  variante     integer not null default 0 check (variante between 0 and 100),
  creado_en    timestamptz not null default now()
);
create index tareas_user_estado_idx on public.tareas (user_id, estado);
alter table public.tareas enable row level security;

create policy tareas_select on public.tareas for select to authenticated using ((select auth.uid()) = user_id);
create policy tareas_insert on public.tareas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy tareas_update on public.tareas for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- borrar solo existe para deshacer una tarea recién creada; la app nunca borra lo que la persona ya trabajó
create policy tareas_delete on public.tareas for delete to authenticated using ((select auth.uid()) = user_id);

-- tope de tareas por persona (evita que una cuenta llene la base)
create function public.limitar_tareas() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if (select count(*) from public.tareas where user_id = new.user_id) >= 500 then
    raise exception 'limite_tareas' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger tareas_limite before insert on public.tareas for each row execute function public.limitar_tareas();

-- ───────────── días (check-in de energía y resumen del día) ─────────────
create table public.dias (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  fecha    date not null,
  energia  text check (energia in ('baja', 'media', 'alta')),
  elegidas uuid[] not null default '{}' check (cardinality(elegidas) <= 3),
  cerrado  boolean not null default false,
  hechas   integer not null default 0 check (hechas between 0 and 100),
  pasos    integer not null default 0 check (pasos between 0 and 300),
  primary key (user_id, fecha)
);
alter table public.dias enable row level security;

create policy dias_select on public.dias for select to authenticated using ((select auth.uid()) = user_id);
create policy dias_insert on public.dias for insert to authenticated with check ((select auth.uid()) = user_id);
create policy dias_update on public.dias for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ───────────── uso de la IA (el tope diario lo decide la base, no el navegador) ─────────────
create table public.uso_ia (
  user_id   uuid not null references auth.users (id) on delete cascade,
  dia       date not null,
  llamadas  integer not null default 0 check (llamadas >= 0),
  primary key (user_id, dia)
);
alter table public.uso_ia enable row level security;
-- solo lectura para la persona; escribir SOLO a través de reservar_ia()
create policy uso_ia_select on public.uso_ia for select to authenticated using ((select auth.uid()) = user_id);

-- Reserva una partida de IA de forma atómica. Devuelve cuántas lleva hoy, o -1 si ya llegó al tope (10) o la fecha no es plausible.
-- La fecha la manda el servidor con el día local de la persona; solo se acepta a ±1 día de la fecha UTC.
create function public.reservar_ia(p_dia date) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_hoy  date := (now() at time zone 'utc')::date;
  v_n    integer;
begin
  if v_user is null or p_dia is null or p_dia < v_hoy - 1 or p_dia > v_hoy + 1 then
    return -1;
  end if;
  insert into public.uso_ia as u (user_id, dia, llamadas) values (v_user, p_dia, 1)
  on conflict (user_id, dia) do update set llamadas = u.llamadas + 1 where u.llamadas < 10
  returning u.llamadas into v_n;
  return coalesce(v_n, -1);
end $$;
revoke execute on function public.reservar_ia(date) from public, anon;
grant execute on function public.reservar_ia(date) to authenticated;

-- ───────────── perfil automático al crear la cuenta ─────────────
create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;
revoke execute on function public.crear_perfil() from public, anon, authenticated;
create trigger auth_crea_perfil after insert on auth.users for each row execute function public.crear_perfil();
