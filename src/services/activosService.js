import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'activos'.
// POR QUÉ: Centralizar lógica de inventario de equipos y uso de RPC.

const clientSupabase = createClient();

async function safeLogBitacora(payload) {
  try {
    const { data } = await clientSupabase.auth.getUser();
    const actorId = data?.user?.id ?? null;

    const full = {
      actor_id: actorId,
      accion: payload.accion ?? null,
      entidad: payload.entidad ?? null,
      entidad_id: payload.entidad_id ?? null,
      motivo: payload.motivo ?? null,
      detalle: payload.detalle ?? null,
    };

    const { error: fullError } = await clientSupabase.from("bitacora").insert(full);
    if (!fullError) return;

    const msg = String(fullError?.message ?? "");
    const missingMotivo = msg.includes('column "motivo"') || msg.includes("motivo");
    const missingDetalle = msg.includes('column "detalle"') || msg.includes("detalle");

    if (missingMotivo || missingDetalle) {
      const accionConMotivo =
        payload.motivo && String(payload.motivo).trim()
          ? `${String(payload.accion ?? "")} (Motivo: ${String(payload.motivo).trim()})`
          : String(payload.accion ?? "");

      await clientSupabase.from("bitacora").insert({
        actor_id: actorId,
        accion: accionConMotivo,
        entidad: payload.entidad ?? null,
        entidad_id: payload.entidad_id ?? null,
      });
    }
  } catch {
    return;
  }
}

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
    const first = Array.isArray(data) ? data[0] : null;
    await safeLogBitacora({
      accion: "crear_activo",
      entidad: "activos",
      entidad_id: first?.id ?? null,
      detalle: {
        nombre: activo?.nombre ?? null,
        tipo: activo?.tipo ?? null,
        numero_serie: activo?.numero_serie ?? null,
      },
    });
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

    const total_equipos_uso = activos.filter(a => {
      const s = String(a.estado || "").toUpperCase();
      return s === 'PRESTADO' || s === 'EN USO';
    }).length;

    const total_equipos_mantenimiento = activos.filter(a => {
      const s = String(a.estado || "").toUpperCase();
      return s === 'EN MANTENCIÓN' || s === 'MANTENIMIENTO' || s === 'EN MANTENCION';
    }).length;

    const total_equipos_activos = activos.filter(a => {
      const s = String(a.estado || "").toUpperCase();
      return s !== 'DE BAJA' && s !== 'ELIMINADO';
    }).length;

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

    await safeLogBitacora({
      accion: "finalizar_mantencion_activo",
      entidad: "activos",
      entidad_id: activoId,
    });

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

    await safeLogBitacora({
      accion: "baja_activo",
      entidad: "activos",
      entidad_id: activoId,
      motivo,
    });

    return true;
  },

  async editarActivo(activo) {
    const activoId = activo?.id;
    if (!activoId) {
      throw new Error("Datos incompletos.");
    }

    const nombre = String(activo?.nombre ?? "").trim();
    const tipo = String(activo?.tipo ?? "").trim();
    const numeroSerie = String(activo?.numero_serie ?? "").trim();
    const descripcion = String(activo?.descripcion ?? "").trim();

    if (!nombre) {
      throw new Error("El nombre es obligatorio.");
    }
    if (!tipo) {
      throw new Error("El tipo es obligatorio.");
    }

    if (numeroSerie) {
      const { data: existentes, error: serieError } = await clientSupabase
        .from("activos")
        .select("id")
        .eq("numero_serie", numeroSerie)
        .neq("id", activoId)
        .limit(1);

      if (serieError) {
        throw new Error(serieError.message);
      }
      if (Array.isArray(existentes) && existentes.length > 0) {
        throw new Error("Ya existe otro activo con ese número de serie.");
      }
    }

    const { error: rpcError } = await clientSupabase.rpc("editar_activo", {
      p_id: activoId,
      p_nombre: nombre,
      p_tipo: tipo,
      p_numero_serie: numeroSerie,
      p_descripcion: descripcion,
    });

    if (!rpcError) {
      await safeLogBitacora({
        accion: "editar_activo",
        entidad: "activos",
        entidad_id: activoId,
        detalle: {
          nombre,
          tipo,
          numero_serie: numeroSerie || null,
        },
      });
      return true;
    }

    const rpcMsg = String(rpcError?.message ?? "");
    const isMissingFunction =
      rpcMsg.includes("function editar_activo") ||
      rpcMsg.includes("Could not find the function");

    if (!isMissingFunction) {
      throw new Error(rpcMsg);
    }

    const { error: updateError } = await clientSupabase
      .from("activos")
      .update({
        nombre,
        tipo,
        numero_serie: numeroSerie || null,
        descripcion: descripcion || null,
      })
      .eq("id", activoId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    await safeLogBitacora({
      accion: "editar_activo",
      entidad: "activos",
      entidad_id: activoId,
      detalle: {
        nombre,
        tipo,
        numero_serie: numeroSerie || null,
      },
    });

    return true;
  },
};
