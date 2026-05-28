'use server';

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function darDeBajaLibroAction(libroId, cantidad, motivo) {
  const supabase = await createClient();

  const { error } = await supabase.rpc('dar_de_baja_libro_daniado', {
    p_libro_id: libroId,
    p_cantidad_a_eliminar: parseInt(cantidad),
    p_motivo: motivo
  });

  if (error) {
    throw new Error(error.message || "Error al procesar la baja del libro.");
  }

  // Log bitacora
  const { data: userData } = await supabase.auth.getUser();
  const actorId = userData?.user?.id ?? null;
  
  if (actorId) {
    await supabase.from("bitacora").insert({
      actor_id: actorId,
      accion: "baja_libro",
      entidad: "libros",
      entidad_id: libroId,
      motivo,
      detalle: { cantidad: parseInt(cantidad) }
    });
  }

  revalidatePath('/dashboard');
  revalidatePath('/inventario');
  return { success: true };
}