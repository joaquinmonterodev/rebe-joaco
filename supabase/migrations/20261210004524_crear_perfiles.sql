create table public.perfiles (
  id          uuid          primary key references auth.users (id) on delete cascade,
  nombre      text          not null,
  avatar_url  text,
  created_at  timestamptz   not null default now()
);

alter table public.perfiles enable row level security;