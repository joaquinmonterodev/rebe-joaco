create table public.categorias (
  id          uuid                    primary key default gen_random_uuid(),
  nombre      text                    not null,
  tipo        public.tipo_categoria   not null,
  created_at  timestamptz             not null default now()
);

alter table public.categorias enable row level security;