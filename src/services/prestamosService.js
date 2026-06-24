import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'prestamos'.
// POR QUÉ: Permite manejar la lógica transaccional de los préstamos en un solo lugar.

const clientSupabase = createClient();

export const prestamosService = {
  /**
   * Obtiene la lista de préstamos activos y atrasados con los datos del libro y socio.
   * Permite pasar un cliente de supabase específico (ej: para Server Components).
   */
  async obtenerPrestamosActivos(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("prestamos")
      .select(`
        *,
        libro_id,
        activo_id,
        insumo_id,
        libros (titulo, autor),
        socios (nombre_completo, rut, tipo, curso),
        activos (nombre, tipo, numero_serie, estado),
        insumos (nombre)
      `)
      .in("estado", ["Activo", "Atrasado", "prestado", "Devuelto"])
      .order("fecha_devolucion_estimada", { ascending: true });

    if (error) {
      console.error("Error obteniendo préstamos activos:", error);
      throw new Error(error.message);
    }
    return data;
  },

  /**
   * Obtiene la sesión actual de forma asíncrona.
   */
  async obtenerSesionActual() {
    return await clientSupabase.auth.getSession();
  },

  /**
   * Registra un nuevo préstamo usando la función RPC procesar_prestamo.
   * Esta función es el punto de entrada unificado para libros y equipos.
   */
  async registrarPrestamo(prestamo) {
    const sesion = await this.obtenerSesionActual();
    const actorId = sesion?.data?.session?.user?.id || null;

    const { error } = await clientSupabase.rpc('procesar_prestamo', {
      p_socio_id: prestamo.socio_id,
      p_perfil_id: actorId,
      p_libro_id: prestamo.libro_id || null,
      p_activo_id: prestamo.activo_id || null,
      p_insumo_id: prestamo.insumo_id || null,
      p_fecha_devolucion: prestamo.fecha_devolucion_estimada,
      p_cantidad: parseInt(prestamo.cantidad) || 1,
      p_observaciones: prestamo.observaciones || ""
    });

    if (error) {
      console.error("Error en RPC procesar_prestamo:", error);
      throw new Error(error.message || "Error al procesar el préstamo en el servidor");
    }

    return true;
  },

  /**
   * Registra un préstamo de activo (equipo). 
   * Ahora redirige a registrarPrestamo para usar el RPC unificado.
   */
  async prestarActivo(activoId, socioId, fechaDevolucion, observaciones = "") {
    return await this.registrarPrestamo({
      activo_id: activoId,
      socio_id: socioId,
      fecha_devolucion_estimada: fechaDevolucion,
      observaciones // Nota: Si el nuevo RPC no recibe observaciones, esto se ignorará
    });
  },

  /**
   * Devuelve un préstamo usando la función RPC procesar_devolucion.
   */
  async devolverPrestamo(prestamoId) {
    const sesion = await this.obtenerSesionActual();
    const actorId = sesion?.data?.session?.user?.id || null;

    const { error } = await clientSupabase.rpc('procesar_devolucion', {
      p_prestamo_id: prestamoId,
      p_perfil_id: actorId
    });

    if (error) {
      console.error("Error en RPC procesar_devolucion:", error);
      throw new Error(error.message || "Error al procesar la devolución en el servidor");
    }

    return true;
  },

  /**
   * Obtiene el historial detallado de préstamos desde la vista vista_historial_detallado.
   */
  async obtenerHistorialDetallado(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from('vista_historial_detallado')
      .select('*')
      .order('fecha_devolucion_real', { ascending: false });

    if (error) {
      console.error("Error obteniendo historial detallado:", error);
      throw new Error(error.message);
    }

    return data.map(item => ({
      ...item,
      id: item.id,
      titulo_libro: item.item_nombre,
      libro: item.item_nombre,
      libro_isbn: item.identificador,
      nombre_socio: item.socio,
      socio: item.socio,
      socio_rut: item.rut_socio || item.socio_rut || item.rut,
      socio_tipo: item.tipo_socio || item.socio_tipo || item.tipo,
      socio_curso: item.curso_socio || item.socio_curso || item.curso,
      tipo_item: item.tipo_item, // Aseguramos que tipo_item pase al frontend
      // Aseguramos que dias_atraso sea numérico
      dias_atraso: parseInt(item.dias_atraso) || 0
    }));
  },

  /**
   * Devuelve un activo (equipo) usando la función RPC procesar_devolucion.
   */
  async devolverActivo(prestamoId) {
    return await this.devolverPrestamo(prestamoId);
  }
};
