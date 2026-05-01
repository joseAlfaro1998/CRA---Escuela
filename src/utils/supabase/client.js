import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client;

/**
 * INTENCIÓN: Crear un cliente de Supabase para Client Components (Singleton).
 * POR QUÉ: Al usar una única instancia en todo el cliente, aseguramos que la 
 * sesión se sincronice perfectamente entre todos los servicios y componentes.
 */
export const createClient = () => {
  if (!client) {
    client = createBrowserClient(
      supabaseUrl,
      supabaseKey
    );
  }
  return client;
};
