-- Fotos subidas a la aplicación.
-- El archivo vive en Storage (bucket "fotos"); esta tabla guarda sus datos.
-- Convención de ruta en el bucket: '<perfil_id>/<nombre_archivo>'.
create table public.fotos (
  id             uuid          primary key default gen_random_uuid(),
  perfil_id      uuid          not null default auth.uid() references public.perfiles (id) on delete cascade,
  ruta           text          not null unique,
  descripcion    text,
  created_at     timestamptz   not null default now(),
  constraint ruta_en_carpeta_del_perfil check (split_part(ruta, '/', 1) = perfil_id::text)
);

create index fotos_perfil_id_idx on public.fotos (perfil_id);

alter table public.fotos enable row level security;

-- Lectura compartida; cada usuario crea, edita y borra solamente sus propias fotos.
grant select, insert, update, delete on public.fotos to authenticated;

create policy "Usuarios autenticados leen fotos"
on public.fotos
for select
to authenticated
using (true);

create policy "Crear fotos propias"
on public.fotos
for insert
to authenticated
with check ((select auth.uid()) = perfil_id);

create policy "Editar fotos propias"
on public.fotos
for update
to authenticated
using ((select auth.uid()) = perfil_id)
with check ((select auth.uid()) = perfil_id);

create policy "Borrar fotos propias"
on public.fotos
for delete
to authenticated
using ((select auth.uid()) = perfil_id);

-- Bucket privado para los archivos: máximo 10 MB, solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'fotos',
  'fotos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/gif']
);

-- Mismo criterio en Storage: los dos leen todo, cada uno escribe en su carpeta.
create policy "Usuarios autenticados leen archivos de fotos"
on storage.objects
for select
to authenticated
using (bucket_id = 'fotos');

create policy "Subir archivos de fotos a carpeta propia"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'fotos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Editar archivos de fotos de carpeta propia"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'fotos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'fotos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Borrar archivos de fotos de carpeta propia"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'fotos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
