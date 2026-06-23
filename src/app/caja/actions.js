'use server';

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { serializeCajaDetalle } from "@/utils/caja";

// INTENCIÓN: Centralizar las operaciones de la Caja CRA en acciones de servidor.
// POR QUÉ: Evita exponer lógica directa a componentes de cliente, mejora la 
// seguridad y permite la revalidación de caché (Next.js) de forma nativa.
export async function registrarTransaccionAction(transaccion) {
  const supabase = await createClient();

  // Verificamos usuario autenticado y extraemos su perfil_id
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData?.user) {
    throw new Error("Usuario no autenticado");
  }

  const nombre = String(transaccion?.nombre ?? "").trim();
  const curso = String(transaccion?.curso ?? "").trim();
  const detalle = String(transaccion?.detalle ?? "").trim();
  const detallePersistido = serializeCajaDetalle({ nombre, curso, detalle });

  const { error } = await supabase
    .from('transacciones_caja')
    .insert([{
      concepto: transaccion.concepto,
      monto: transaccion.monto,
      cantidad: transaccion.cantidad,
      detalle: detallePersistido,
      perfil_id: authData.user.id
    }]);

  if (error) {
    console.error("Error al registrar transacción:", error);
    throw new Error(error.message || "Error al registrar la transacción en la caja.");
  }

  // Log en bitácora
  await supabase.from("bitacora").insert({
    actor_id: authData.user.id,
    accion: "registrar_transaccion",
    entidad: "transacciones_caja",
    entidad_id: null,
    detalle: {
      ...transaccion,
      nombre,
      curso,
      detalle,
    }
  });

  // Revalidar para actualizar el resumen
  revalidatePath('/caja');
  return { success: true };
}
