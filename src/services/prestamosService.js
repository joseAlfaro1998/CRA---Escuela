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
        libros (titulo, autor),
        socios (nombre_completo, rut, tipo, curso),
        activos (nombre, tipo, numero_serie, estado)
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
   * Registra un nuevo préstamo usando una función RPC en la base de datos.
   * Esto asegura que la operación sea transaccional (valida stock y descuenta en un solo paso).
   */
  async registrarPrestamo(prestamo) {
    const { error } = await clientSupabase.rpc('realizar_prestamo_con_cantidad', {
      p_libro_id: prestamo.libro_id,
      p_socio_id: prestamo.socio_id,
      p_fecha_devolucion: prestamo.fecha_devolucion_estimada,
      p_cantidad: parseInt(prestamo.cantidad)
    });

    if (error) {
      console.error("Error en RPC realizar_prestamo_con_cantidad:", error);
      
      // Manejo específico del error de stock lanzado por RAISE EXCEPTION en Postgres
      if (error.message.includes("No hay stock")) {
        throw new Error("Lo sentimos, no queda stock suficiente para este libro.");
      }
      
      throw new Error(error.message || "Error al procesar el préstamo en el servidor");
    }

    return true;
  },

  /**
   * Devuelve un préstamo usando la función RPC procesar_devolucion_con_danos.
   * Permite registrar libros dañados que pasan a mantención.
   */
  async devolverPrestamo(prestamoId, libroId, observaciones = "", enviarAReparacion = false, cantidadDanada = 0) {
    const { error } = await clientSupabase.rpc('procesar_devolucion_con_danos', {
      p_prestamo_id: prestamoId,
      p_libro_id: libroId,
      p_observaciones: observaciones,
      p_enviar_a_reparacion: enviarAReparacion,
      p_cantidad_danada: parseInt(cantidadDanada)
    });

    if (error) {
      console.error("Error en RPC procesar_devolucion_con_danos:", error);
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
   * Registra un préstamo de activo (equipo) usando la función RPC prestar_activo.
   */
  async prestarActivo(activoId, socioId, fechaDevolucion, observaciones = "") {
    const { error } = await clientSupabase.rpc('prestar_activo', {
      p_activo_id: activoId,
      p_socio_id: socioId,
      p_fecha_devolucion: fechaDevolucion,
      p_observaciones: observaciones
    });

    if (error) {
      console.error("Error en RPC prestar_activo:", error);
      throw new Error(error.message || "Error al procesar el préstamo de equipo en el servidor");
    }

    return true;
  },

  /**
   * Devuelve un activo (equipo) usando la función RPC devolver_activo.
   */
  async devolverActivo(prestamoId, activoId, estadoFinalEquipo) {
    const { error } = await clientSupabase.rpc('devolver_activo', {
      p_prestamo_id: prestamoId,
      p_activo_id: activoId,
      p_estado_final_equipo: estadoFinalEquipo
    });

    if (error) {
      console.error("Error en RPC devolver_activo:", error);
      throw new Error(error.message || "Error al procesar la devolución de equipo en el servidor");
    }

    return true;
  }
};
