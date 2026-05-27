import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * INTENCIÓN: Actualizar la sesión del usuario en cada request.
 * POR QUÉ: El middleware de Next.js permite interceptar requests y refrescar
 * el token de autenticación de Supabase si es necesario, manteniendo la sesión activa.
 */
export const updateSession = async (request) => {
  // Creamos una respuesta inicial
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refrescamos la sesión si existe
  const { data: { user } } = await supabase.auth.getUser();

  // Validar si la ruta requiere autenticación
  const isAuthRoute = request.nextUrl.pathname.startsWith("/login");
  
  if (!user && !isAuthRoute) {
    // Si no hay usuario y no estamos en login, redirigir a login
    // Esto protege todas las rutas incluyendo la raíz (Dashboard)
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (user && isAuthRoute) {
    // Si el usuario ya está logueado e intenta ir a login, redirigir al Dashboard explícito
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  // Protección de ruta /admin basada en rol:
  // si alguien intenta entrar por URL, solo Admin puede pasar.
  if (user && request.nextUrl.pathname.startsWith('/admin')) {
    // Consultamos el perfil del usuario para validar el rol
    const { data: perfil } = await supabase
      .from('perfiles')
      .select('rol')
      .eq('id', user.id)
      .single();
      
    if (perfil?.rol !== "admin") {
      // Si no es admin, redirigir al Dashboard
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
};
