import type { AuthError } from "@supabase/supabase-js";

export function getAuthErrorMessage(error: AuthError): string {
  switch (error.code) {
    case 'invalid_credentials':
      return 'Credenciales de inicio de sesión inválidas. Por favor, verifica tu correo electrónico y contraseña.';
    case 'email_not_confirmed':
      return 'Tu correo electrónico no ha sido confirmado. Por favor, verifica tu correo electrónico.';
    default:
      return 'Ocurrió un error. Por favor, inténtalo de nuevo.';
  }
}