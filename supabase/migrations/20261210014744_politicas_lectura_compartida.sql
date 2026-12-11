-- Los dos usuarios comparten todo: cualquier usuario con sesión iniciada
-- puede leer todos los perfiles, categorías y movimientos.
grant select on public.perfiles, public.categorias, public.movimientos to authenticated;

create policy "Usuarios autenticados leen perfiles"
on public.perfiles
for select
to authenticated
using (true);

create policy "Usuarios autenticados leen categorias"
on public.categorias
for select
to authenticated
using (true);

create policy "Usuarios autenticados leen movimientos"
on public.movimientos
for select
to authenticated
using (true);
