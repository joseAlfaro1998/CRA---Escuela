import { updateSession } from "@/utils/supabase/middleware";

/**
 * INTENCIÓN: Middleware global de Next.js.
 * POR QUÉ: Asegura que la sesión de Supabase esté siempre actualizada antes 
 * de renderizar cualquier ruta protegida o realizar una consulta.
 */
export async function middleware(request) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
