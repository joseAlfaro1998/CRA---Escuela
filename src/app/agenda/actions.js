'use server';

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

// INTENCIÓN: Centralizar la lógica de inserción de uso de espacio (Agenda) en el servidor.
// POR QUÉ: Asegura la correcta inyección del ID del bibliotecario y permite 
// revalidar la caché de la página sin estados intermedios.
export async function registrarUsoEspacioAction(datosAgenda) {
  const supabase = await createClient();

  // Validar sesión y obtener usuario
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData?.user) {
    throw new Error("Usuario no autenticado");
  }

  // Insertar registro en public.uso_espacio con estado inicial 'activo'
  const { error } = await supabase
    .from('uso_espacio')
    .insert([{
      ...datosAgenda,
      perfil_id: authData.user.id,
      estado: 'activo'
    }]);

  if (error) {
    console.error("Error al registrar uso de espacio:", error);
    throw new Error(error.message || "No se pudo registrar la agenda.");
  }

  // Opcional: Registro en bitácora para auditoría
  await supabase.from("bitacora").insert({
    actor_id: authData.user.id,
    accion: "registrar_uso_espacio",
    entidad: "uso_espacio",
    entidad_id: null,
    detalle: datosAgenda
  });

  // Refrescar los datos mostrados en la agenda
  revalidatePath('/agenda');
  return { success: true };
}

// INTENCIÓN: Finalizar una actividad de la agenda actualizando su estado y hora real de término.
// POR QUÉ: Permite mantener un registro histórico exacto de la ocupación de la sala.
export async function finalizarActividadAction(idActividad) {
  const supabase = await createClient();

  // Obtener hora actual en formato Chile HH:MM:SS
  const horaActual = new Date().toLocaleTimeString('es-CL', { hour12: false });

  const { error } = await supabase
    .from('uso_espacio')
    .update({ 
      estado: 'finalizado', 
      hora_fin_real: horaActual 
    })
    .eq('id', idActividad);

  if (error) {
    console.error("Error al finalizar actividad:", error);
    throw new Error("No se pudo finalizar la actividad.");
  }

  revalidatePath('/agenda');
  return { success: true };
}
