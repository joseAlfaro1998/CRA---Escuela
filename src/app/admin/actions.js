"use server";

import { createClient } from "@/utils/supabase/server";

async function safeLogBitacora(supabase, payload) {
  try {
    const full = {
      actor_id: payload.actor_id ?? null,
      accion: payload.accion ?? null,
      entidad: payload.entidad ?? null,
      entidad_id: payload.entidad_id ?? null,
      motivo: payload.motivo ?? null,
      detalle: payload.detalle ?? null,
    };

    const { error: fullError } = await supabase.from("bitacora").insert(full);
    if (!fullError) return;

    const msg = String(fullError?.message ?? "");
    const missingMotivo = msg.includes('column "motivo"') || msg.includes("motivo");
    const missingDetalle = msg.includes('column "detalle"') || msg.includes("detalle");

    if (missingMotivo || missingDetalle) {
      const accionConMotivo =
        payload.motivo && String(payload.motivo).trim()
          ? `${String(payload.accion ?? "")} (Motivo: ${String(payload.motivo).trim()})`
          : String(payload.accion ?? "");

      await supabase.from("bitacora").insert({
        actor_id: payload.actor_id ?? null,
        accion: accionConMotivo,
        entidad: payload.entidad ?? null,
        entidad_id: payload.entidad_id ?? null,
      });
    }
  } catch {
    return;
  }
}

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

  const { data: targetBefore } = await supabase
    .from("perfiles")
    .select("rol")
    .eq("id", userId)
    .single();

  const beforeRol = targetBefore?.rol ?? null;

  const { error } = await supabase.from("perfiles").update({ rol }).eq("id", userId);

  if (error) {
    return { error: error.message };
  }

  await safeLogBitacora(supabase, {
    actor_id: actorData.user.id,
    accion: "cambio_rol",
    entidad: "perfiles",
    entidad_id: userId,
    detalle: { de: beforeRol, a: rol },
  });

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

  const { data: targetNameBefore } = await supabase
    .from("perfiles")
    .select("nombre_usuario")
    .eq("id", userId)
    .single();

  const beforeNombre = targetNameBefore?.nombre_usuario ?? null;

  const { error } = await supabase
    .from("perfiles")
    .update({ nombre_usuario: nombre })
    .eq("id", userId);

  if (error) {
    return { error: error.message };
  }

  await safeLogBitacora(supabase, {
    actor_id: actorData.user.id,
    accion: "cambio_nombre_usuario",
    entidad: "perfiles",
    entidad_id: userId,
    detalle: { de: beforeNombre, a: nombre },
  });

  return { success: "Nombre actualizado." };
}
