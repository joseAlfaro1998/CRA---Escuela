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
  },

  /**
   * Obtiene los libros más pedidos desde la vista 'vista_libros_populares'.
   */
  async obtenerLibrosPopulares(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("vista_libros_populares")
      .select("*")
      .limit(5);

    if (error) {
      console.error("Error obteniendo libros populares:", error);
      throw new Error(error.message);
    }
    return data;
  },

  /**
   * Obtiene el resumen del inventario para los KPIs del dashboard.
   */
  async obtenerResumenInventario(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("vista_inventario_detallado")
      .select("stock_total, stock_disponible, stock_en_reparacion");

    if (error) {
      console.error("Error obteniendo resumen de inventario:", error);
      throw new Error(error.message);
    }

    // Calcular totales agregados
    const resumen = data.reduce((acc, curr) => ({
      total_ejemplares: acc.total_ejemplares + (curr.stock_total || 0),
      disponibles_ahora: acc.disponibles_ahora + (curr.stock_disponible || 0),
      en_taller: acc.en_taller + (curr.stock_en_reparacion || 0)
    }), { total_ejemplares: 0, disponibles_ahora: 0, en_taller: 0 });

    return resumen;
  },

  /**
   * Finaliza la mantención de una cantidad de ejemplares de un libro.
   * Llama a la función RPC 'finalizar_mantencion_libro'.
   */
  async finalizarMantencionLibro(libroId, cantidadALiberar) {
    const { error } = await clientSupabase.rpc('finalizar_mantencion_libro', {
      p_libro_id: libroId,
      p_cantidad_a_liberar: parseInt(cantidadALiberar)
    });

    if (error) {
      console.error("Error finalizando mantención:", error);
      throw new Error(error.message || "Error al procesar el alta de mantención");
    }
    return true;
  },

  /**
   * Da de baja una cantidad específica de ejemplares de un libro desde el taller.
   * Llama a la función RPC 'dar_de_baja_libro_daniado'.
   */
  async darDeBajaLibro(libroId, cantidad, motivo) {
    const { error } = await clientSupabase.rpc('dar_de_baja_libro_daniado', {
      p_libro_id: libroId,
      p_cantidad_a_eliminar: parseInt(cantidad),
      p_motivo: motivo
    });

    if (error) {
      console.error("Error dando de baja libro:", error);
      throw new Error(error.message || "Error al procesar la baja del libro.");
    }
    return true;
  }
};
