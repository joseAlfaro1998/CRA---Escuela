"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

// INTENCIÓN: Manejar la autenticación de forma segura en el servidor (Server Actions).
// POR QUÉ: Las credenciales y cookies se gestionan sin exponer lógica en el cliente.
// Se consulta la tabla 'perfiles' inmediatamente después del login para obtener el rol.

export async function login(formData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (!email || !password) {
    return { error: "El correo y la contraseña son obligatorios." };
  }

  const supabase = await createClient();

  const { error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    console.error("Error en login:", authError);
    return { error: "Credenciales incorrectas o usuario no encontrado." };
  }

  // Redirigimos al inicio (Dashboard explícito) tras un login exitoso
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
