import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'insumos'.
// POR QUÉ: Centralizar lógica de inventario de insumos prestables y consumibles.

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

export const insumosService = {
  async obtenerInsumos(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("insumos")
      .select("*")
      .order("nombre", { ascending: true });

    if (error) {
      console.error("Error obteniendo insumos:", error);
      throw new Error(error.message);
    }
    return data;
  },

  async agregarInsumo(insumo) {
    const { data, error } = await clientSupabase
      .from("insumos")
      .insert([{
        nombre: insumo.nombre,
        descripcion: insumo.descripcion,
        stock_total: insumo.stock_total,
        stock_disponible: insumo.stock_total, // Al crear, el disponible es igual al total
        precio_venta: insumo.precio_venta || null,
        es_prestable: insumo.es_prestable
      }])
      .select();

    if (error) {
      console.error("Error agregando insumo:", error);
      throw new Error(error.message);
    }
    const first = Array.isArray(data) ? data[0] : null;
    await safeLogBitacora({
      accion: "crear_insumo",
      entidad: "insumos",
      entidad_id: first?.id ?? null,
      detalle: {
        nombre: insumo?.nombre ?? null,
        es_prestable: insumo?.es_prestable ?? false,
      },
    });
    return data;
  },

  async editarInsumo(insumo) {
    const insumoId = insumo?.id;
    if (!insumoId) {
      throw new Error("Datos incompletos.");
    }

    const nombre = String(insumo?.nombre ?? "").trim();
    if (!nombre) {
      throw new Error("El nombre es obligatorio.");
    }

    const { error: updateError } = await clientSupabase
      .from("insumos")
      .update({
        nombre,
        descripcion: insumo.descripcion || null,
        stock_total: insumo.stock_total,
        stock_disponible: insumo.stock_disponible,
        precio_venta: insumo.precio_venta || null,
        es_prestable: insumo.es_prestable
      })
      .eq("id", insumoId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    await safeLogBitacora({
      accion: "editar_insumo",
      entidad: "insumos",
      entidad_id: insumoId,
      detalle: {
        nombre,
      },
    });

    return true;
  },
};