create table public.movimientos (
  id             uuid                    primary key default gen_random_uuid(),
  perfil_id      uuid                    not null references public.perfiles (id) on delete cascade,
  tipo           public.tipo_movimiento  not null,
  monto          numeric(10, 2)          not null check (monto > 0),
  fecha          date                    not null default current_date,
  descripcion    text,
  categoria_id   uuid                    references public.categorias (id) on delete set null,
  created_at     timestamptz             not null default now()
);

alter table public.movimientos enable row level security;