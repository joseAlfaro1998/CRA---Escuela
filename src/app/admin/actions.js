"use server";

import { createClient } from "@/utils/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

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

function getSupabaseAdminClient() {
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

  if (actorPerfilError || !["admin", "bibliotecario"].includes(actorPerfil?.rol ?? "")) {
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
      ...(perfil || {}),
      id,
      email,
      rol: perfil?.rol ?? "estudiante",
      estado: perfil?.estado ?? "activo",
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
  const emailRaw = formData.get("email");
  const passwordRaw = formData.get("password");
  const rolRaw = formData.get("rol");

  const email = typeof emailRaw === "string" ? emailRaw.trim().toLowerCase() : "";
  const password = typeof passwordRaw === "string" ? passwordRaw : "";
  const rol = typeof rolRaw === "string" ? rolRaw.trim() : "";

  if (!email || !password || !rol) {
    return { error: "Datos incompletos." };
  }

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!validEmail) {
    return { error: "Email inválido." };
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." };
  }

  const allowedRoles = ["admin", "bibliotecario", "profesor", "estudiante"];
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

  const { data: created, error: createError } =
    await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

  if (createError || !created?.user?.id) {
    return { error: createError?.message ?? "No se pudo crear el usuario en Auth." };
  }

  const newUserId = String(created.user.id);

  const perfilToUpsert = {
    id: newUserId,
    email,
    rol,
    estado: "activo",
  };

  const perfilRes = await upsertPerfilBestEffort(supabaseAdmin, perfilToUpsert);
  if (!perfilRes.ok) {
    return { error: perfilRes.error };
  }

  await safeLogBitacora(supabase, {
    actor_id: actorData.user.id,
    accion: "crear_usuario",
    entidad: "perfiles",
    entidad_id: newUserId,
    detalle: { email, rol },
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
