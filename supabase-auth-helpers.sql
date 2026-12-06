-- Ejecuta este archivo una sola vez en Supabase > SQL Editor.
-- Los nicks ya tienen un índice único sin distinguir mayúsculas/minúsculas.

create or replace function public.is_username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1
    from public.profiles p
    where lower(p.username) = lower(btrim(p_username))
  );
$$;

revoke all on function public.is_username_available(text) from public, anon, authenticated;
grant execute on function public.is_username_available(text) to anon, authenticated;

-- Esta función solo la usa la Edge Function con su clave secreta del servidor.
-- Nunca permite que el navegador obtenga el correo asociado a un nick.
create or replace function public.find_profile_id_by_username(p_username text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.id
  from public.profiles p
  where lower(p.username) = lower(btrim(p_username))
  limit 1;
$$;

revoke all on function public.find_profile_id_by_username(text) from public, anon, authenticated;
grant execute on function public.find_profile_id_by_username(text) to service_role;
