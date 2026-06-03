"use server";

import { createClient } from "@/utils/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

async function safeLogBitacora(supabase, payload) {
  try {
    // Guarda un registro en "bitacora" para saber quién hizo qué (auditoría básica).
    // Si la tabla no tiene columnas nuevas (motivo/detalle), hacemos un fallback simple.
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

function getSupabaseAdminClient() {
  // Cliente "admin" para tareas sensibles:
  // - leer usuarios desde Auth
  // - crear usuarios en Auth
  // Se arma con la Service Role Key (solo servidor).
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return { error: "Falta configurar SUPABASE_SERVICE_ROLE_KEY en el entorno (Service Role Key)." };
  }

  const supabaseAdmin = createAdminClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });

  return { supabaseAdmin };
}

async function upsertPerfilBestEffort(supabaseAdmin, perfil) {
  // Inserta/actualiza un perfil en "perfiles".
  // Si en tu BD faltan columnas (ej: email/estado), vamos quitando campos hasta que funcione.
  const candidate = { ...perfil };
  const keys = Object.keys(candidate);

  for (let i = 0; i < keys.length + 1; i++) {
    const { error } = await supabaseAdmin
      .from("perfiles")
      .upsert(candidate, { onConflict: "id" });

    if (!error) return { ok: true };

    const msg = String(error?.message ?? "");
    const match = msg.match(/column "([^"]+)"/i);
    const col = match?.[1];
    if (col && Object.prototype.hasOwnProperty.call(candidate, col)) {
      delete candidate[col];
      continue;
    }

    return { ok: false, error: error.message };
  }

  return { ok: false, error: "No se pudo guardar el perfil." };
}

export async function listUsersForAdmin() {
  // Devuelve la lista de usuarios para el Panel Admin.
  // Mezcla:
  // - email (desde Supabase Auth)
  // - rol/estado (desde tabla perfiles)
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

  const adminClientRes = getSupabaseAdminClient();
  if (adminClientRes.error) {
    return { error: adminClientRes.error };
  }

  const supabaseAdmin = adminClientRes.supabaseAdmin;

  const { data: perfilesData, error: perfilesError } = await supabaseAdmin
    .from("perfiles")
    .select("*");

  if (perfilesError) {
    return { error: perfilesError.message };
  }

  const perfilesById = new Map();
  (perfilesData || []).forEach((p) => {
    const id = String(p?.id ?? "");
    if (id) perfilesById.set(id, p);
  });

  const perPage = 1000;
  const { data: usersData, error: usersError } = await supabaseAdmin.auth.admin.listUsers({
    page: 1,
    perPage,
  });

  if (usersError) {
    return { error: usersError.message };
  }

  const merged = (usersData?.users || []).map((u) => {
    const id = String(u?.id ?? "");
    const perfil = id ? perfilesById.get(id) : null;
    const email = perfil?.email ?? u?.email ?? null;

    return {
      id,
      email,
      nombre_completo: perfil?.nombre_completo || "Sin nombre",
      rol: perfil?.rol || "bibliotecario",
      estado: perfil?.estado || "activo",
    };
  });

  merged.sort((a, b) => {
    const ae = String(a?.email ?? "");
    const be = String(b?.email ?? "");
    if (ae && be) return ae.localeCompare(be);
    if (ae) return -1;
    if (be) return 1;
    return String(a?.id ?? "").localeCompare(String(b?.id ?? ""));
  });

  return { users: merged };
}

export async function createUserWithAuth(formData) {
  // Crea un usuario nuevo:
  // 1) valida datos (email/contraseña/rol/nombre_completo)
  // 2) confirma que el actor sea admin
  // 3) crea el usuario en Auth usando signUp
  // 4) El Trigger en base de datos se encarga de crear el perfil en "perfiles"
  const emailRaw = formData.get("email");
  const passwordRaw = formData.get("password");
  const rolRaw = formData.get("rol");
  const nombreRaw = formData.get("nombre_completo");

  const email = typeof emailRaw === "string" ? emailRaw.trim().toLowerCase() : "";
  const password = typeof passwordRaw === "string" ? passwordRaw : "";
  const rol = typeof rolRaw === "string" ? rolRaw.trim() : "";
  const nombre_completo = typeof nombreRaw === "string" ? nombreRaw.trim() : "";

  if (!email || !password || !rol || !nombre_completo) {
    return { error: "Datos incompletos." };
  }

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!validEmail) {
    return { error: "Email inválido." };
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." };
  }

  const allowedRoles = ["admin", "bibliotecario"];
  if (!allowedRoles.includes(rol)) {
    return { error: "Rol inválido." };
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

  const adminClientRes = getSupabaseAdminClient();
  if (adminClientRes.error) {
    return { error: adminClientRes.error };
  }

  const supabaseAdmin = adminClientRes.supabaseAdmin;

  const { data: created, error: createError } = await supabaseAdmin.auth.signUp({
    email,
    password,
    options: {
      data: {
        nombre: nombre_completo,
        nombre_completo: nombre_completo,
        rol: rol
      }
    }
  });

  if (createError || !created?.user?.id) {
    return { error: createError?.message ?? "No se pudo crear el usuario en Auth." };
  }

  const newUserId = String(created.user.id);

  // NOTA: Eliminado el upsert a "perfiles". El Trigger en DB lo hace.

  await safeLogBitacora(supabase, {
    actor_id: actorData.user.id,
    accion: "crear_usuario",
    entidad: "perfiles",
    entidad_id: newUserId,
    detalle: { email, rol, nombre: nombre_completo },
  });

  return { success: "Usuario creado.", userId: newUserId };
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

export async function updateUserStatus(formData) {
  const userId = formData.get("userId");
  const estado = formData.get("estado");

  if (!userId || !estado) {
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
    .select("estado")
    .eq("id", userId)
    .single();

  const beforeEstado = targetBefore?.estado ?? null;

  const { error } = await supabase.from("perfiles").update({ estado }).eq("id", userId);

  if (error) {
    return { error: error.message };
  }

  await safeLogBitacora(supabase, {
    actor_id: actorData.user.id,
    accion: "cambio_estado",
    entidad: "perfiles",
    entidad_id: userId,
    detalle: { de: beforeEstado, a: estado },
  });

  return { success: "Estado actualizado." };
}

export async function updateUserPassword(formData) {
  const userId = formData.get("userId");
  const passwordRaw = formData.get("password");
  const password = typeof passwordRaw === "string" ? passwordRaw : "";

  if (!userId || !password) {
    return { error: "Datos incompletos." };
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." };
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

  const adminClientRes = getSupabaseAdminClient();
  if (adminClientRes.error) {
    return { error: adminClientRes.error };
  }

  const supabaseAdmin = adminClientRes.supabaseAdmin;

  const { error } = await supabaseAdmin.auth.admin.updateUserById(String(userId), {
    password,
  });

  if (error) {
    return { error: error.message };
  }

  await safeLogBitacora(supabase, {
    actor_id: actorData.user.id,
    accion: "cambio_password",
    entidad: "auth.users",
    entidad_id: String(userId),
  });

  return { success: "Contraseña actualizada." };
}
