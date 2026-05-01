import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'socios'.
// POR QUÉ: Aislar la lógica de datos hace el código más mantenible y fácil de probar.

const clientSupabase = createClient();

export const sociosService = {
  /**
   * Obtiene la sesión actual de forma asíncrona.
   */
  async obtenerSesionActual() {
    return await clientSupabase.auth.getSession();
  },

  /**
   * Obtiene la lista de todos los socios.
   * Permite pasar un cliente de supabase específico (ej: para Server Components).
   */
  async obtenerSocios(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("socios")
      .select("*")
      .order("nombre_completo", { ascending: true });

    if (error) {
      console.error("Error obteniendo socios:", error);
      throw new Error(error.message);
    }
    return data;
  },

  /**
   * Agrega un nuevo socio al sistema usando la función RPC inscribir_socio.
   */
  async agregarSocio(socio) {
    const { error } = await clientSupabase.rpc('inscribir_socio', {
      p_rut: socio.rut,
      p_nombre_completo: socio.nombre_completo,
      p_tipo: socio.tipo,
      p_curso: socio.curso || null
    });

    if (error) {
      console.error("Error agregando socio:", error);
      throw new Error(error.message);
    }
    return true;
  },

  /**
   * Busca socios por RUT o nombre.
   */
  async buscarSocios(termino) {
    const { data, error } = await clientSupabase
      .from("socios")
      .select("*")
      .or(`rut.ilike.%${termino}%,nombre_completo.ilike.%${termino}%`)
      .order("nombre_completo", { ascending: true });

    if (error) {
      console.error("Error buscando socios:", error);
      throw new Error(error.message);
    }
    return data;
  },

  /**
   * Obtiene la lista de socios deudores desde la vista 'vista_socios_deudores'.
   */
  async obtenerSociosDeudores(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("vista_socios_deudores")
      .select("*")
      .order("libros_atrasados", { ascending: false });

    if (error) {
      console.error("Error obteniendo socios deudores:", error);
      throw new Error(error.message);
    }
    return data;
  }
};
