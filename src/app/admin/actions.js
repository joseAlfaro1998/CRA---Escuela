"use server";

import { createClient } from "@/utils/supabase/server";

export async function updateUserRole(formData) {
  const userId = formData.get("userId");
  const rol = formData.get("rol");

  if (!userId || !rol) {
    return { error: "Datos incompletos." };
  }

  const supabase = await createClient();

  const { data: actorData, error: actorError } = await supabase.auth.getUser();
  if (actorError || !actorData?.user) {
    return { error: "No autorizado." };
  }

  const { data: actorPerfil, error: actorPerfilError } = await supabase
    .from("perfiles")
    .select("rol")
    .eq("id", actorData.user.id)
    .single();

  if (actorPerfilError || actorPerfil?.rol !== "admin") {
    return { error: "No autorizado." };
  }

  const { error } = await supabase.from("perfiles").update({ rol }).eq("id", userId);

  if (error) {
    return { error: error.message };
  }

  return { success: "Rol actualizado." };
}

export async function updateUserName(formData) {
  const userId = formData.get("userId");
  const nombreUsuario = formData.get("nombre_usuario");

  if (!userId) {
    return { error: "Datos incompletos." };
  }

  const nombre = typeof nombreUsuario === "string" ? nombreUsuario.trim() : "";
  if (nombre.length < 2) {
    return { error: "El nombre debe tener al menos 2 caracteres." };
  }
  if (nombre.length > 60) {
    return { error: "El nombre no puede superar 60 caracteres." };
  }

  const supabase = await createClient();

  const { data: actorData, error: actorError } = await supabase.auth.getUser();
  if (actorError || !actorData?.user) {
    return { error: "No autorizado." };
  }

  const { data: actorPerfil, error: actorPerfilError } = await supabase
    .from("perfiles")
    .select("rol")
    .eq("id", actorData.user.id)
    .single();

  if (actorPerfilError) {
    return { error: "No autorizado." };
  }

  const actorRol = actorPerfil?.rol ?? "";

  if (!["admin", "bibliotecario"].includes(actorRol)) {
    return { error: "No autorizado." };
  }

  const { data: targetPerfil, error: targetPerfilError } = await supabase
    .from("perfiles")
    .select("rol")
    .eq("id", userId)
    .single();

  if (targetPerfilError) {
    return { error: "No se encontró el usuario objetivo." };
  }

  const targetRol = targetPerfil?.rol ?? "";

  if (actorRol === "bibliotecario") {
    const isSelf = actorData.user.id === userId;
    const canEditTarget =
      isSelf || targetRol === "profesor" || targetRol === "estudiante";

    if (!canEditTarget) {
      return { error: "No autorizado." };
    }
  }

  const { error } = await supabase
    .from("perfiles")
    .update({ nombre_usuario: nombre })
    .eq("id", userId);

  if (error) {
    return { error: error.message };
  }

  return { success: "Nombre actualizado." };
}
