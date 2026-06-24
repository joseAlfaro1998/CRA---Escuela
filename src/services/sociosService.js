import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'socios'.
// POR QUÉ: Aislar la lógica de datos hace el código más mantenible y fácil de probar.

const clientSupabase = createClient();

function filtrarSociosActivos(socios = []) {
  return (socios || []).filter((socio) => {
    if (Object.prototype.hasOwnProperty.call(socio, "estado")) {
      return String(socio.estado ?? "").trim().toLowerCase() !== "inactivo";
    }
    if (Object.prototype.hasOwnProperty.call(socio, "activo")) {
      return Boolean(socio.activo);
    }
    return true;
  });
}

async function safeLogBitacora(payload) {
  try {
    // Guardamos un registro en bitácora para poder revisar cambios (quién, qué y cuándo).
    // Si la tabla no tiene algunas columnas, hacemos un fallback para no romper la app.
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
    return filtrarSociosActivos(data);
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

  async editarSocio(socio) {
    // Edita un socio:
    // - intenta primero con un RPC (si existe en la BD)
    // - si no existe el RPC, hace update directo a la tabla
    // En ambos casos, registra en bitácora.
    const socioId = socio?.id;
    if (!socioId) {
      throw new Error("Datos incompletos.");
    }

    const nombre = String(socio?.nombre_completo ?? "").trim();
    const tipo = String(socio?.tipo ?? "").trim();
    const curso = String(socio?.curso ?? "").trim();

    if (!nombre) {
      throw new Error("El nombre es obligatorio.");
    }

    if (!["Estudiante", "Profesor"].includes(tipo)) {
      throw new Error("Tipo de socio inválido.");
    }

    const { error: rpcError } = await clientSupabase.rpc("editar_socio", {
      p_id: socioId,
      p_nombre_completo: nombre,
      p_tipo: tipo,
      p_curso: curso || null,
    });

    if (!rpcError) {
      await safeLogBitacora({
        accion: "editar_socio",
        entidad: "socios",
        entidad_id: socioId,
        detalle: { nombre_completo: nombre, tipo, curso: curso || null },
      });
      return true;
    }

    const rpcMsg = String(rpcError?.message ?? "");
    const isMissingFunction =
      rpcMsg.includes("function editar_socio") ||
      rpcMsg.includes("Could not find the function");

    if (!isMissingFunction) {
      throw new Error(rpcMsg);
    }

    const { error: updateError } = await clientSupabase
      .from("socios")
      .update({
        nombre_completo: nombre,
        tipo,
        curso: curso || null,
      })
      .eq("id", socioId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    await safeLogBitacora({
      accion: "editar_socio",
      entidad: "socios",
      entidad_id: socioId,
      detalle: { nombre_completo: nombre, tipo, curso: curso || null },
    });

    return true;
  },

  async obtenerResumenEliminacionSocio(socioId) {
    if (!socioId) {
      throw new Error("Falta el ID del socio.");
    }

    const { count: activeCount, error: activeError } = await clientSupabase
      .from("prestamos")
      .select("id", { count: "exact", head: true })
      .eq("socio_id", socioId)
      .in("estado", ["Activo", "Atrasado", "prestado"]);

    if (activeError) {
      throw new Error(activeError.message);
    }

    const { count: totalCount, error: totalError } = await clientSupabase
      .from("prestamos")
      .select("id", { count: "exact", head: true })
      .eq("socio_id", socioId);

    if (totalError) {
      throw new Error(totalError.message);
    }

    return {
      activeCount: activeCount || 0,
      totalCount: totalCount || 0,
      canDelete: (activeCount || 0) === 0,
      shouldSoftDelete: (totalCount || 0) > 0,
    };
  },

  async eliminarSocio(socio) {
    const socioId = socio?.id;
    if (!socioId) {
      throw new Error("Falta el ID del socio.");
    }

    const resumen = await this.obtenerResumenEliminacionSocio(socioId);

    if (resumen.activeCount > 0) {
      throw new Error("Este socio tiene préstamos activos o atrasados. Devuelve o cierra esos movimientos antes de eliminarlo.");
    }

    if (resumen.totalCount > 0) {
      const bajaPayloads = [
        { estado: "inactivo" },
        { activo: false },
      ];

      let bajaAplicada = false;
      let lastError = null;

      for (const payload of bajaPayloads) {
        const { error: updateError } = await clientSupabase
          .from("socios")
          .update(payload)
          .eq("id", socioId);

        if (!updateError) {
          bajaAplicada = true;
          break;
        }

        lastError = updateError;
      }

      if (!bajaAplicada) {
        throw new Error(
          lastError?.message ||
            "No se pudo dar de baja al socio conservando su historial."
        );
      }

      await safeLogBitacora({
        accion: "dar_baja_socio",
        entidad: "socios",
        entidad_id: socioId,
        detalle: {
          rut: socio?.rut ?? null,
          nombre_completo: socio?.nombre_completo ?? null,
          conserva_historial: true,
        },
      });

      return { mode: "soft_delete" };
    }

    const { error } = await clientSupabase.from("socios").delete().eq("id", socioId);

    if (error) {
      const msg = String(error.message ?? "");
      const hasRelationError =
        msg.includes("foreign key") ||
        msg.includes("constraint") ||
        msg.includes("violates");

      if (hasRelationError) {
        throw new Error("No se puede eliminar este socio porque todavía tiene registros relacionados en el sistema.");
      }

      throw new Error(msg || "No se pudo eliminar el socio.");
    }

    await safeLogBitacora({
      accion: "eliminar_socio",
      entidad: "socios",
      entidad_id: socioId,
      detalle: {
        rut: socio?.rut ?? null,
        nombre_completo: socio?.nombre_completo ?? null,
      },
    });

    return { mode: "hard_delete" };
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
