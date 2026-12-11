-- Dinero actual: todos los ingresos menos todos los egresos, de ambos usuarios.
-- Los pagos de tarjeta no se cuentan.
-- Se ejecuta con los permisos de quien la llama, así que respeta las políticas de lectura.
create function public.dinero_actual()
returns numeric
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(sum(case when tipo = 'ingreso' then monto else -monto end), 0)
  from public.movimientos
  where tipo in ('ingreso', 'egreso');
$$;

revoke execute on function public.dinero_actual() from public, anon;
grant execute on function public.dinero_actual() to authenticated;
