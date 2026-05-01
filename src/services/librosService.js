import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase en una capa de servicio.
// POR QUÉ: Aislar la lógica de datos de los componentes React hace el código más 
// limpio y fácil de testear. Ahora utiliza el cliente compatible con SSR.

const clientSupabase = createClient();

export const librosService = {
  /**
   * Obtiene la sesión actual de forma asíncrona.
   */
  async obtenerSesionActual() {
    return await clientSupabase.auth.getSession();
  },

  /**
   * Obtiene la lista de todos los libros.
   * Permite pasar un cliente de supabase específico (ej: para Server Components).
   */
  async obtenerLibros(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("vista_inventario_detallado")
      .select("*")
      .order("titulo", { ascending: true });

    if (error) {
      console.error("Error obteniendo libros:", error);
      throw new Error(error.message);
    }
    return data;
  },

  /**
   * Agrega un nuevo libro al inventario usando la función RPC agregar_libro.
   */
  async agregarLibro(libro) {
    const { error } = await clientSupabase.rpc('agregar_libro', {
      p_isbn: libro.isbn,
      p_titulo: libro.titulo,
      p_autor: libro.autor,
      p_ubicacion: libro.ubicacion,
      p_stock_total: parseInt(libro.stock_total)
    });

    if (error) {
      console.error("Error agregando libro:", error);
      throw new Error(error.message);
    }
    return true;
  }
};
