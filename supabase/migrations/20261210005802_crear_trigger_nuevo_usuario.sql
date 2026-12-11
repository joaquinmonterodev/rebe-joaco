create function public.crear_datos_nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- 2. Crear el perfil (id del usuario, nombre de los metadatos)
  insert into public.perfiles (id, nombre)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1), 'Usuario'));
  return new;
end;
$$;

-- El enganche: después de insertar en auth.users
create trigger crear_datos_nuevo_usuario
after insert on auth.users
for each row execute function public.crear_datos_nuevo_usuario();