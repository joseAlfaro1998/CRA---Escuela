import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * INTENCIÓN: Crear un cliente de Supabase para Server Components.
 * POR QUÉ: Permite acceder a la base de datos y manejar la sesión del usuario
 * de forma segura en el servidor, utilizando cookies para persistencia.
 */
export const createClient = async () => {
  const cookieStore = await cookies();

  return createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Este catch maneja el caso donde se intenta setear cookies
            // desde un Server Component, lo cual es manejado por el middleware.
          }
        },
      },
    }
  );
};
