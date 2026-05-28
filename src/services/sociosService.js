import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'socios'.
// POR QUÉ: Aislar la lógica de datos hace el código más mantenible y fácil de probar.

const clientSupabase = createClient();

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
