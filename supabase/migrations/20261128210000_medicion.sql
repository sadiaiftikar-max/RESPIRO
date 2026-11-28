-- MEDICIÓN DEL EMBUDO (auditoría I4). Sin datos personales: evento, sesión anónima y pocos datos de contexto.
-- Nadie la lee ni la escribe desde el navegador: solo el servidor (clave secreta) y el dueño desde su panel.
create table public.eventos (
  id        bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  evento    text not null check (char_length(evento) between 3 and 60),
  sesion    text not null check (char_length(sesion) between 3 and 70),
  datos     jsonb not null default '{}'::jsonb check (jsonb_typeof(datos) = 'object' and pg_column_size(datos) < 1200),
  qa        boolean not null default false
);
create index eventos_evento_creado_idx on public.eventos (evento, creado_en);
alter table public.eventos enable row level security;
revoke all on public.eventos from anon, authenticated;

-- Embudo por día: cuántas personas distintas llegan a cada paso (sin las pruebas marcadas como QA).
create view public.embudo_diario with (security_invoker = true) as
select (creado_en at time zone 'utc')::date as dia, evento, count(distinct sesion) as sesiones, count(*) as veces
from public.eventos
where not qa
group by 1, 2;
revoke all on public.embudo_diario from anon, authenticated;
