-- Cada usuario crea, edita y borra solamente sus propios movimientos.
-- La lectura sigue siendo compartida.
grant insert, update, delete on public.movimientos to authenticated;

create policy "Crear movimientos propios"
on public.movimientos
for insert
to authenticated
with check ((select auth.uid()) = perfil_id);

create policy "Editar movimientos propios"
on public.movimientos
for update
to authenticated
using ((select auth.uid()) = perfil_id)
with check ((select auth.uid()) = perfil_id);

create policy "Borrar movimientos propios"
on public.movimientos
for delete
to authenticated
using ((select auth.uid()) = perfil_id);
