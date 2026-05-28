'use server';

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function devolverPrestamoAction(prestamoId, libroId, observaciones, presentaDanos, cantidadDanada) {
  const supabase = await createClient();

  // Obtener el ID del usuario actual para la bitácora
  const { data: { user } } = await supabase.auth.getUser();
  const actorId = user?.id || null;

  const { error } = await supabase.rpc('procesar_devolucion', {
    p_prestamo_id: prestamoId,
    p_libro_id: libroId,
    p_observaciones: observaciones,
    p_presenta_danos: presentaDanos,
    p_cantidad_danada: parseInt(cantidadDanada) || 0,
    p_actor_id: actorId
  });

  if (error) {
    throw new Error(error.message || "Error al procesar la devolución.");
  }

  revalidatePath('/prestamos');
  revalidatePath('/dashboard');
  revalidatePath('/inventario');
  return { success: true };
}

export async function devolverActivoAction(prestamoId, activoId, estadoFinal) {
  const supabase = await createClient();

  const { error } = await supabase.rpc('procesar_devolucion_activo', {
    p_prestamo_id: prestamoId,
    p_activo_id: activoId,
    p_estado_final: estadoFinal
  });

  if (error) {
    throw new Error(error.message || "Error al procesar la devolución del equipo.");
  }

  revalidatePath('/prestamos');
  revalidatePath('/dashboard');
  return { success: true };
}