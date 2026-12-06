-- Activar tu propia cuenta como administradora inicial.
-- Primero crea una cuenta desde cuenta.html, luego reemplaza el correo de abajo
-- por el mismo correo usado en el registro y ejecuta esta consulta en Supabase > SQL Editor.
-- No compartas este correo ni tu contraseña en el chat.

update public.profiles p
set role = 'admin',
    approved = true,
    suspended = false
from auth.users u
where p.id = u.id
  and lower(u.email) = lower('REEMPLAZA_POR_TU_CORREO');

-- Debe mostrar 1 fila actualizada. Si muestra 0, revisa que la cuenta ya se haya creado
-- y que el correo escrito coincida exactamente con el del registro.
