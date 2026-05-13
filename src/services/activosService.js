import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'activos'.
// POR QUÉ: Centralizar lógica de inventario de equipos y uso de RPC.

const clientSupabase = createClient();

export const activosService = {
  async obtenerActivos(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("activos")
      .select("*")
      .order("nombre", { ascending: true });

    if (error) {
      console.error("Error obteniendo activos:", error);
      throw new Error(error.message);
    }
    return data;
  },

  async agregarActivo(activo) {
    const { data, error } = await clientSupabase
      .from("activos")
      .insert([activo])
      .select();

    if (error) {
      console.error("Error agregando activo:", error);
      throw new Error(error.message);
    }
    return data;
  },

  async obtenerMetricasDashboard(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    
    // Consultamos directamente la tabla activos para contar estados
    const { data: activos, error } = await supabase
      .from("activos")
      .select("estado");

    if (error) {
      console.error("Error obteniendo métricas de activos:", error);
      return { total_equipos_uso: 0, total_equipos_mantenimiento: 0, total_equipos_activos: 0 };
    }

    const total_equipos_uso = activos.filter(a => a.estado === 'Prestado').length;
    const total_equipos_mantenimiento = activos.filter(a => a.estado === 'En Mantención').length;
    // Excluir dados de baja del conteo de "total de equipos activos" si fuera necesario
    const total_equipos_activos = activos.filter(a => a.estado !== 'De Baja').length;

    return { total_equipos_uso, total_equipos_mantenimiento, total_equipos_activos };
  },

  /**
   * Finaliza la mantención de un activo usando el RPC finalizar_mantencion_activo.
   */
  async finalizarMantencionActivo(activoId) {
    const { error } = await clientSupabase.rpc('finalizar_mantencion_activo', {
      p_activo_id: activoId
    });

    if (error) {
      console.error("Error en RPC finalizar_mantencion_activo:", error);
      throw new Error(error.message || "Error al finalizar la mantención del equipo.");
    }

    return true;
  },

  /**
   * Da de baja un activo de forma definitiva usando el RPC dar_de_baja_activo.
   */
  async darDeBajaActivo(activoId, motivo) {
    const { error } = await clientSupabase.rpc('dar_de_baja_activo', {
      p_activo_id: activoId,
      p_motivo: motivo
    });

    if (error) {
      console.error("Error en RPC dar_de_baja_activo:", error);
      throw new Error(error.message || "Error al dar de baja el equipo.");
    }

    return true;
  }
};
