'use server';

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function devolverPrestamoAction(prestamoId) {
  const supabase = await createClient();

  // Obtener el ID del usuario actual para la bitácora/procesamiento
  const { data: { user } } = await supabase.auth.getUser();
  const actorId = user?.id || null;

  const { error } = await supabase.rpc('procesar_devolucion', {
    p_prestamo_id: prestamoId,
    p_perfil_id: actorId
  });

  if (error) {
    throw new Error(error.message || "Error al procesar la devolución.");
  }

  revalidatePath('/prestamos');
  revalidatePath('/dashboard');
  revalidatePath('/inventario');
  return { success: true };
}

export async function devolverActivoAction(prestamoId) {
  return await devolverPrestamoAction(prestamoId);
}