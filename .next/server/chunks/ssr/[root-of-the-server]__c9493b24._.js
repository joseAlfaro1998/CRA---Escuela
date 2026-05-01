module.exports = [
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/supabase/server.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createClient",
    ()=>createClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/@supabase/ssr/dist/module/index.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/@supabase/ssr/dist/module/createServerClient.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/headers.js [app-rsc] (ecmascript)");
;
;
const supabaseUrl = ("TURBOPACK compile-time value", "https://cqdtrwhgyigxmhmgjuqp.supabase.co");
const supabaseKey = ("TURBOPACK compile-time value", "sb_publishable_swc1CnK5Vp7LIr-Nb0qAEQ_0RhfWNfB");
const createClient = async ()=>{
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cookies"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createServerClient"])(supabaseUrl, supabaseKey, {
        cookies: {
            getAll () {
                return cookieStore.getAll();
            },
            setAll (cookiesToSet) {
                try {
                    cookiesToSet.forEach(({ name, value, options })=>cookieStore.set(name, value, options));
                } catch  {
                // Este catch maneja el caso donde se intenta setear cookies
                // desde un Server Component, lo cual es manejado por el middleware.
                }
            }
        }
    });
};
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/actions.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/* __next_internal_action_entry_do_not_use__ [{"003e628170b17dfc6c1f28c66189c9652ae4a70523":"logout","403651e8917c85f75eff297b6631ce87ce9a01ef8f":"login"},"",""] */ __turbopack_context__.s([
    "login",
    ()=>login,
    "logout",
    ()=>logout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$app$2d$render$2f$encryption$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/app-render/encryption.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/supabase/server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
;
;
;
;
async function login(formData) {
    const email = formData.get("email");
    const password = formData.get("password");
    if (!email || !password) {
        return {
            error: "El correo y la contraseña son obligatorios."
        };
    }
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
    const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
    });
    if (authError) {
        console.error("Error en login:", authError);
        return {
            error: "Credenciales incorrectas o usuario no encontrado."
        };
    }
    // Redirigimos al inicio (Dashboard explícito) tras un login exitoso
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])("/dashboard");
}
async function logout() {
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
    await supabase.auth.signOut();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])("/login");
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    login,
    logout
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(login, "403651e8917c85f75eff297b6631ce87ce9a01ef8f", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(logout, "003e628170b17dfc6c1f28c66189c9652ae4a70523", null);
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/.next-internal/server/app/dashboard/page/actions.js { ACTIONS_MODULE0 => \"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/actions.js [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$app$2f$login$2f$actions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/actions.js [app-rsc] (ecmascript)");
;
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/.next-internal/server/app/dashboard/page/actions.js { ACTIONS_MODULE0 => \"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/actions.js [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "003e628170b17dfc6c1f28c66189c9652ae4a70523",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$app$2f$login$2f$actions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["logout"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f2e$next$2d$internal$2f$server$2f$app$2f$dashboard$2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$app$2f$login$2f$actions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i('[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/.next-internal/server/app/dashboard/page/actions.js { ACTIONS_MODULE0 => "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/actions.js [app-rsc] (ecmascript)" } [app-rsc] (server actions loader, ecmascript) <locals>');
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$app$2f$login$2f$actions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/actions.js [app-rsc] (ecmascript)");
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/layout.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/layout.js [app-rsc] (ecmascript)"));
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/supabase/client.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createClient",
    ()=>createClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/@supabase/ssr/dist/module/index.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/@supabase/ssr/dist/module/createBrowserClient.js [app-rsc] (ecmascript)");
;
const supabaseUrl = ("TURBOPACK compile-time value", "https://cqdtrwhgyigxmhmgjuqp.supabase.co");
const supabaseKey = ("TURBOPACK compile-time value", "sb_publishable_swc1CnK5Vp7LIr-Nb0qAEQ_0RhfWNfB");
let client;
const createClient = ()=>{
    if (!client) {
        client = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createBrowserClient"])(supabaseUrl, supabaseKey);
    }
    return client;
};
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/services/prestamosService.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "prestamosService",
    ()=>prestamosService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/supabase/client.js [app-rsc] (ecmascript)");
;
// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'prestamos'.
// POR QUÉ: Permite manejar la lógica transaccional de los préstamos en un solo lugar.
const clientSupabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
const prestamosService = {
    /**
   * Obtiene la lista de préstamos activos y atrasados con los datos del libro y socio.
   * Permite pasar un cliente de supabase específico (ej: para Server Components).
   */ async obtenerPrestamosActivos (customSupabase) {
        const supabase = customSupabase || clientSupabase;
        const { data, error } = await supabase.from("prestamos").select(`
        *,
        libros (titulo, autor),
        socios (nombre_completo, rut, tipo, curso)
      `).in("estado", [
            "Activo",
            "Atrasado",
            "prestado",
            "Devuelto"
        ]).order("fecha_devolucion_estimada", {
            ascending: true
        });
        if (error) {
            console.error("Error obteniendo préstamos activos:", error);
            throw new Error(error.message);
        }
        return data;
    },
    /**
   * Obtiene la sesión actual de forma asíncrona.
   */ async obtenerSesionActual () {
        return await clientSupabase.auth.getSession();
    },
    /**
   * Registra un nuevo préstamo usando una función RPC en la base de datos.
   * Esto asegura que la operación sea transaccional (valida stock y descuenta en un solo paso).
   */ async registrarPrestamo (prestamo) {
        const { error } = await clientSupabase.rpc('realizar_prestamo', {
            p_libro_id: prestamo.libro_id,
            p_socio_id: prestamo.socio_id,
            p_fecha_devolucion: prestamo.fecha_devolucion_estimada
        });
        if (error) {
            console.error("Error en RPC realizar_prestamo:", error);
            // Manejo específico del error de stock lanzado por RAISE EXCEPTION en Postgres
            if (error.message.includes("No hay stock")) {
                throw new Error("Lo sentimos, no queda stock disponible para este libro en este momento.");
            }
            throw new Error(error.message || "Error al procesar el préstamo en el servidor");
        }
        return true;
    },
    /**
   * Devuelve un préstamo usando la función RPC procesar_devolucion_completa.
   * Permite incluir observaciones opcionales sobre el estado de la devolución.
   */ async devolverPrestamo (prestamoId, libroId, observaciones = "") {
        const { error } = await clientSupabase.rpc('procesar_devolucion_completa', {
            p_prestamo_id: prestamoId,
            p_libro_id: libroId,
            p_observaciones: observaciones
        });
        if (error) {
            console.error("Error en RPC procesar_devolucion_completa:", error);
            throw new Error(error.message || "Error al procesar la devolución en el servidor");
        }
        return true;
    },
    /**
   * Obtiene el historial de devoluciones detallado.
   * Utiliza la vista 'vista_historial_detallado' ordenada por la fecha de devolución más reciente.
   */ async obtenerHistorialDetallado (customSupabase) {
        const supabase = customSupabase || clientSupabase;
        const { data, error } = await supabase.from("vista_historial_detallado").select("*").order("fecha_devolucion_real", {
            ascending: false
        });
        if (error) {
            console.error("Error obteniendo historial detallado:", error);
            throw new Error(error.message);
        }
        return data;
    }
};
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>DashboardPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$services$2f$prestamosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/services/prestamosService.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/supabase/server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$x$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarX$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/lucide-react/dist/esm/icons/calendar-x.js [app-rsc] (ecmascript) <export default as CalendarX>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-rsc] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/lucide-react/dist/esm/icons/book-open.js [app-rsc] (ecmascript) <export default as BookOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/client/app-dir/link.js [app-rsc] (ecmascript)");
;
;
;
;
;
async function DashboardPage() {
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
    let prestamosActivos = [];
    try {
        prestamosActivos = await __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$services$2f$prestamosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prestamosService"].obtenerPrestamosActivos(supabase);
    } catch (error) {
        console.error("Error al cargar prestamos en dashboard:", error);
    }
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); // Normalizar a medianoche para comparaciones precisas
    const alertas = prestamosActivos.map((p)=>{
        if (p.estado === 'Devuelto') return null;
        const fechaVencimiento = new Date(p.fecha_devolucion_estimada);
        fechaVencimiento.setHours(0, 0, 0, 0);
        const diferenciaTiempo = fechaVencimiento.getTime() - hoy.getTime();
        const diferenciaDias = Math.ceil(diferenciaTiempo / (1000 * 3600 * 24));
        let tipoAlerta = "";
        let colorClase = "";
        let iconoColor = "";
        if (p.estado === 'Atrasado' || diferenciaDias < 0) {
            tipoAlerta = "Atrasado";
            colorClase = "bg-red-50 border-red-200 text-red-800";
            iconoColor = "text-red-500";
        } else if (diferenciaDias === 0) {
            tipoAlerta = "Vence Hoy";
            colorClase = "bg-orange-50 border-orange-200 text-orange-800";
            iconoColor = "text-orange-500";
        } else if (diferenciaDias <= 3) {
            tipoAlerta = `Vence en ${diferenciaDias} ${diferenciaDias === 1 ? 'día' : 'días'}`;
            colorClase = "bg-yellow-50 border-yellow-200 text-yellow-800";
            iconoColor = "text-yellow-500";
        }
        return tipoAlerta ? {
            ...p,
            tipoAlerta,
            colorClase,
            iconoColor,
            fechaVencimiento
        } : null;
    }).filter(Boolean);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex flex-col gap-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white p-8 rounded-2xl shadow-sm border border-gray-200",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "text-4xl font-extrabold text-gray-900",
                        children: "Panel de Control CRA"
                    }, void 0, false, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                        lineNumber: 54,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-gray-600 text-xl mt-2 italic",
                        children: "Bienvenido/a. Aquí tienes lo más urgente para hoy."
                    }, void 0, false, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                        lineNumber: 55,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                lineNumber: 53,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 lg:grid-cols-3 gap-8",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-200",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-3 mb-6 border-b pb-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                        className: "text-red-500",
                                        size: 32
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 65,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-2xl font-bold text-gray-900",
                                        children: "Alertas de Devolución"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 66,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                lineNumber: 64,
                                columnNumber: 11
                            }, this),
                            alertas.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-center py-12",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                                        className: "mx-auto text-gray-300 mb-4",
                                        size: 64
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 71,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-gray-500 text-xl font-medium",
                                        children: "No hay libros por vencer pronto. ¡Todo al día!"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 72,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                lineNumber: 70,
                                columnNumber: 13
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-1 gap-4",
                                children: alertas.map((alerta)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: `p-5 rounded-xl border-2 flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center transition-all hover:shadow-md ${alerta.colorClase}`,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-4",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: `p-3 rounded-full bg-white shadow-sm ${alerta.iconoColor}`,
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$x$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarX$3e$__["CalendarX"], {
                                                            size: 28
                                                        }, void 0, false, {
                                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                            lineNumber: 83,
                                                            columnNumber: 23
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                        lineNumber: 82,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "font-black text-xl leading-tight",
                                                                children: alerta.socios?.nombre_completo
                                                            }, void 0, false, {
                                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                                lineNumber: 86,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "text-lg opacity-90",
                                                                children: alerta.libros?.titulo
                                                            }, void 0, false, {
                                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                                lineNumber: 87,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                        lineNumber: 85,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 81,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm self-end sm:self-auto",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `font-bold text-lg ${alerta.iconoColor}`,
                                                    children: alerta.tipoAlerta
                                                }, void 0, false, {
                                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                    lineNumber: 91,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 90,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, alerta.id, true, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 77,
                                        columnNumber: 17
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                lineNumber: 75,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                        lineNumber: 63,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-col gap-6",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "bg-white p-6 rounded-2xl shadow-sm border border-blue-100 border-t-8 border-t-blue-600",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "⚡"
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 105,
                                                columnNumber: 15
                                            }, this),
                                            " Acciones Rápidas"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 104,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col gap-4",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                                href: "/prestamos",
                                                className: "group p-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xl font-bold transition-all shadow-lg hover:shadow-blue-200 flex items-center justify-between",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "📚 Nuevo Préstamo"
                                                    }, void 0, false, {
                                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                        lineNumber: 109,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "group-hover:translate-x-1 transition-transform",
                                                        children: "→"
                                                    }, void 0, false, {
                                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                        lineNumber: 110,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 108,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                                href: "/inventario",
                                                className: "p-5 bg-gray-50 hover:bg-gray-100 border-2 border-gray-100 rounded-xl text-xl font-bold text-gray-800 transition-all flex items-center gap-3",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                                                        size: 24,
                                                        className: "text-blue-600"
                                                    }, void 0, false, {
                                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                        lineNumber: 113,
                                                        columnNumber: 17
                                                    }, this),
                                                    "Ver Inventario"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 112,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                                href: "/socios",
                                                className: "p-5 bg-gray-50 hover:bg-gray-100 border-2 border-gray-100 rounded-xl text-xl font-bold text-gray-800 transition-all flex items-center gap-3",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-blue-600 text-2xl",
                                                        children: "👥"
                                                    }, void 0, false, {
                                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                        lineNumber: 117,
                                                        columnNumber: 17
                                                    }, this),
                                                    "Gestionar Socios"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 116,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 107,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                lineNumber: 103,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "bg-gray-900 p-6 rounded-2xl text-white shadow-xl",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                        className: "font-bold text-lg mb-2 flex items-center gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-yellow-400",
                                                children: "💡"
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 125,
                                                columnNumber: 15
                                            }, this),
                                            " Tip de Accesibilidad"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 124,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-gray-400",
                                        children: [
                                            "Puedes navegar entre botones usando la tecla ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("kbd", {
                                                className: "bg-gray-700 px-2 py-1 rounded",
                                                children: "Tab"
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 128,
                                                columnNumber: 60
                                            }, this),
                                            " y presionar ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("kbd", {
                                                className: "bg-gray-700 px-2 py-1 rounded",
                                                children: "Enter"
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                                lineNumber: 128,
                                                columnNumber: 129
                                            }, this),
                                            " para seleccionar."
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                        lineNumber: 127,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                                lineNumber: 123,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                        lineNumber: 102,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
                lineNumber: 60,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js",
        lineNumber: 52,
        columnNumber: 5
    }, this);
}
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/dashboard/page.js [app-rsc] (ecmascript)"));
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__c9493b24._.js.map