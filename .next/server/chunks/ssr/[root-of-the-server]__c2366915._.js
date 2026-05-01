module.exports = [
"[project]/src/utils/supabase/server.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createClient",
    ()=>createClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/index.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/createServerClient.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/headers.js [app-rsc] (ecmascript)");
;
;
const supabaseUrl = ("TURBOPACK compile-time value", "https://cqdtrwhgyigxmhmgjuqp.supabase.co");
const supabaseKey = ("TURBOPACK compile-time value", "sb_publishable_swc1CnK5Vp7LIr-Nb0qAEQ_0RhfWNfB");
const createClient = async ()=>{
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cookies"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createServerClient"])(supabaseUrl, supabaseKey, {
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
"[project]/src/app/login/actions.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/* __next_internal_action_entry_do_not_use__ [{"00fe2d6fd47c003dd10808d19836f8d3f9d213d427":"logout","40b438e30d1277faae9a9997a8a4aa64b9baf31bd4":"login"},"",""] */ __turbopack_context__.s([
    "login",
    ()=>login,
    "logout",
    ()=>logout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$app$2d$render$2f$encryption$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/app-render/encryption.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/supabase/server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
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
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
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
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])("/dashboard");
}
async function logout() {
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
    await supabase.auth.signOut();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])("/login");
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    login,
    logout
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(login, "40b438e30d1277faae9a9997a8a4aa64b9baf31bd4", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(logout, "00fe2d6fd47c003dd10808d19836f8d3f9d213d427", null);
}),
"[project]/.next-internal/server/app/dashboard/page/actions.js { ACTIONS_MODULE0 => \"[project]/src/app/login/actions.js [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$login$2f$actions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/login/actions.js [app-rsc] (ecmascript)");
;
}),
"[project]/.next-internal/server/app/dashboard/page/actions.js { ACTIONS_MODULE0 => \"[project]/src/app/login/actions.js [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "00fe2d6fd47c003dd10808d19836f8d3f9d213d427",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$login$2f$actions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["logout"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$next$2d$internal$2f$server$2f$app$2f$dashboard$2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$src$2f$app$2f$login$2f$actions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i('[project]/.next-internal/server/app/dashboard/page/actions.js { ACTIONS_MODULE0 => "[project]/src/app/login/actions.js [app-rsc] (ecmascript)" } [app-rsc] (server actions loader, ecmascript) <locals>');
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$login$2f$actions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/login/actions.js [app-rsc] (ecmascript)");
}),
"[project]/src/app/layout.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/layout.js [app-rsc] (ecmascript)"));
}),
"[project]/src/utils/supabase/client.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createClient",
    ()=>createClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/index.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/createBrowserClient.js [app-rsc] (ecmascript)");
;
const supabaseUrl = ("TURBOPACK compile-time value", "https://cqdtrwhgyigxmhmgjuqp.supabase.co");
const supabaseKey = ("TURBOPACK compile-time value", "sb_publishable_swc1CnK5Vp7LIr-Nb0qAEQ_0RhfWNfB");
let client;
const createClient = ()=>{
    if (!client) {
        client = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createBrowserClient"])(supabaseUrl, supabaseKey);
    }
    return client;
};
}),
"[project]/src/services/prestamosService.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "prestamosService",
    ()=>prestamosService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/supabase/client.js [app-rsc] (ecmascript)");
;
// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'prestamos'.
// POR QUÉ: Permite manejar la lógica transaccional de los préstamos en un solo lugar.
const clientSupabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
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
        const { error } = await clientSupabase.rpc('realizar_prestamo_con_cantidad', {
            p_libro_id: prestamo.libro_id,
            p_socio_id: prestamo.socio_id,
            p_fecha_devolucion: prestamo.fecha_devolucion_estimada,
            p_cantidad: parseInt(prestamo.cantidad)
        });
        if (error) {
            console.error("Error en RPC realizar_prestamo_con_cantidad:", error);
            // Manejo específico del error de stock lanzado por RAISE EXCEPTION en Postgres
            if (error.message.includes("No hay stock")) {
                throw new Error("Lo sentimos, no queda stock suficiente para este libro.");
            }
            throw new Error(error.message || "Error al procesar el préstamo en el servidor");
        }
        return true;
    },
    /**
   * Devuelve un préstamo usando la función RPC procesar_devolucion_con_danos.
   * Permite registrar libros dañados que pasan a mantención.
   */ async devolverPrestamo (prestamoId, libroId, observaciones = "", enviarAReparacion = false, cantidadDanada = 0) {
        const { error } = await clientSupabase.rpc('procesar_devolucion_con_danos', {
            p_prestamo_id: prestamoId,
            p_libro_id: libroId,
            p_observaciones: observaciones,
            p_enviar_a_reparacion: enviarAReparacion,
            p_cantidad_danada: parseInt(cantidadDanada)
        });
        if (error) {
            console.error("Error en RPC procesar_devolucion_con_danos:", error);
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
"[project]/src/services/librosService.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "librosService",
    ()=>librosService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/supabase/client.js [app-rsc] (ecmascript)");
;
// INTENCIÓN: Abstraer las consultas a Supabase en una capa de servicio.
// POR QUÉ: Aislar la lógica de datos de los componentes React hace el código más 
// limpio y fácil de testear. Ahora utiliza el cliente compatible con SSR.
const clientSupabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
const librosService = {
    /**
   * Obtiene la sesión actual de forma asíncrona.
   */ async obtenerSesionActual () {
        return await clientSupabase.auth.getSession();
    },
    /**
   * Obtiene la lista de todos los libros.
   * Permite pasar un cliente de supabase específico (ej: para Server Components).
   */ async obtenerLibros (customSupabase) {
        const supabase = customSupabase || clientSupabase;
        const { data, error } = await supabase.from("vista_inventario_detallado").select("*").order("titulo", {
            ascending: true
        });
        if (error) {
            console.error("Error obteniendo libros:", error);
            throw new Error(error.message);
        }
        return data;
    },
    /**
   * Agrega un nuevo libro al inventario usando la función RPC agregar_libro.
   */ async agregarLibro (libro) {
        const { error } = await clientSupabase.rpc('agregar_libro', {
            p_isbn: libro.isbn,
            p_titulo: libro.titulo,
            p_autor: libro.autor,
            p_ubicacion: libro.ubicacion,
            p_stock_total: parseInt(libro.stock_total)
        });
        if (error) {
            console.error("Error agregando libro:", error);
            throw new Error(error.message);
        }
        return true;
    },
    /**
   * Obtiene los libros más pedidos desde la vista 'vista_libros_populares'.
   */ async obtenerLibrosPopulares (customSupabase) {
        const supabase = customSupabase || clientSupabase;
        const { data, error } = await supabase.from("vista_libros_populares").select("*").limit(5);
        if (error) {
            console.error("Error obteniendo libros populares:", error);
            throw new Error(error.message);
        }
        return data;
    },
    /**
   * Obtiene el resumen del inventario para los KPIs del dashboard.
   */ async obtenerResumenInventario (customSupabase) {
        const supabase = customSupabase || clientSupabase;
        const { data, error } = await supabase.from("vista_inventario_detallado").select("stock_total, stock_disponible, stock_en_reparacion");
        if (error) {
            console.error("Error obteniendo resumen de inventario:", error);
            throw new Error(error.message);
        }
        // Calcular totales agregados
        const resumen = data.reduce((acc, curr)=>({
                total_ejemplares: acc.total_ejemplares + (curr.stock_total || 0),
                disponibles_ahora: acc.disponibles_ahora + (curr.stock_disponible || 0),
                en_taller: acc.en_taller + (curr.stock_en_reparacion || 0)
            }), {
            total_ejemplares: 0,
            disponibles_ahora: 0,
            en_taller: 0
        });
        return resumen;
    },
    /**
   * Finaliza la mantención de una cantidad de ejemplares de un libro.
   * Llama a la función RPC 'finalizar_mantencion_libro'.
   */ async finalizarMantencionLibro (libroId, cantidadALiberar) {
        const { error } = await clientSupabase.rpc('finalizar_mantencion_libro', {
            p_libro_id: libroId,
            p_cantidad_a_liberar: parseInt(cantidadALiberar)
        });
        if (error) {
            console.error("Error finalizando mantención:", error);
            throw new Error(error.message || "Error al procesar el alta de mantención");
        }
        return true;
    }
};
}),
"[project]/src/services/sociosService.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "sociosService",
    ()=>sociosService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/supabase/client.js [app-rsc] (ecmascript)");
;
// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'socios'.
// POR QUÉ: Aislar la lógica de datos hace el código más mantenible y fácil de probar.
const clientSupabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
const sociosService = {
    /**
   * Obtiene la sesión actual de forma asíncrona.
   */ async obtenerSesionActual () {
        return await clientSupabase.auth.getSession();
    },
    /**
   * Obtiene la lista de todos los socios.
   * Permite pasar un cliente de supabase específico (ej: para Server Components).
   */ async obtenerSocios (customSupabase) {
        const supabase = customSupabase || clientSupabase;
        const { data, error } = await supabase.from("socios").select("*").order("nombre_completo", {
            ascending: true
        });
        if (error) {
            console.error("Error obteniendo socios:", error);
            throw new Error(error.message);
        }
        return data;
    },
    /**
   * Agrega un nuevo socio al sistema usando la función RPC inscribir_socio.
   */ async agregarSocio (socio) {
        const { error } = await clientSupabase.rpc('inscribir_socio', {
            p_rut: socio.rut,
            p_nombre_completo: socio.nombre_completo,
            p_tipo: socio.tipo,
            p_curso: socio.curso || null
        });
        if (error) {
            console.error("Error agregando socio:", error);
            throw new Error(error.message);
        }
        return true;
    },
    /**
   * Busca socios por RUT o nombre.
   */ async buscarSocios (termino) {
        const { data, error } = await clientSupabase.from("socios").select("*").or(`rut.ilike.%${termino}%,nombre_completo.ilike.%${termino}%`).order("nombre_completo", {
            ascending: true
        });
        if (error) {
            console.error("Error buscando socios:", error);
            throw new Error(error.message);
        }
        return data;
    },
    /**
   * Obtiene la lista de socios deudores desde la vista 'vista_socios_deudores'.
   */ async obtenerSociosDeudores (customSupabase) {
        const supabase = customSupabase || clientSupabase;
        const { data, error } = await supabase.from("vista_socios_deudores").select("*").order("libros_atrasados", {
            ascending: false
        });
        if (error) {
            console.error("Error obteniendo socios deudores:", error);
            throw new Error(error.message);
        }
        return data;
    }
};
}),
"[project]/src/app/dashboard/DashboardClientWrapper.js [app-rsc] (client reference proxy) <module evaluation>", ((__turbopack_context__) => {
"use strict";

// This file is generated by next-core EcmascriptClientReferenceModule.
__turbopack_context__.s([
    "DashboardClientWrapper",
    ()=>DashboardClientWrapper
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const DashboardClientWrapper = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call DashboardClientWrapper() from the server but DashboardClientWrapper is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/src/app/dashboard/DashboardClientWrapper.js <module evaluation>", "DashboardClientWrapper");
}),
"[project]/src/app/dashboard/DashboardClientWrapper.js [app-rsc] (client reference proxy)", ((__turbopack_context__) => {
"use strict";

// This file is generated by next-core EcmascriptClientReferenceModule.
__turbopack_context__.s([
    "DashboardClientWrapper",
    ()=>DashboardClientWrapper
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const DashboardClientWrapper = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call DashboardClientWrapper() from the server but DashboardClientWrapper is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/src/app/dashboard/DashboardClientWrapper.js", "DashboardClientWrapper");
}),
"[project]/src/app/dashboard/DashboardClientWrapper.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$dashboard$2f$DashboardClientWrapper$2e$js__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/src/app/dashboard/DashboardClientWrapper.js [app-rsc] (client reference proxy) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$dashboard$2f$DashboardClientWrapper$2e$js__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/src/app/dashboard/DashboardClientWrapper.js [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$dashboard$2f$DashboardClientWrapper$2e$js__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),
"[project]/src/app/dashboard/page.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>DashboardPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$prestamosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/prestamosService.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$librosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/librosService.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$sociosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/sociosService.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/supabase/server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$dashboard$2f$DashboardClientWrapper$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/dashboard/DashboardClientWrapper.js [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
async function DashboardPage() {
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$supabase$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
    let prestamosActivos = [];
    let resumenInventario = {
        total_ejemplares: 0,
        disponibles_ahora: 0,
        en_taller: 0
    };
    let librosPopulares = [];
    let sociosDeudores = [];
    let librosEnMantencion = [];
    try {
        const [prestamos, resumen, populares, deudores, inventarioCompleto] = await Promise.all([
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$prestamosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prestamosService"].obtenerPrestamosActivos(supabase),
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$librosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["librosService"].obtenerResumenInventario(supabase),
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$librosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["librosService"].obtenerLibrosPopulares(supabase),
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$sociosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sociosService"].obtenerSociosDeudores(supabase),
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$librosService$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["librosService"].obtenerLibros(supabase)
        ]);
        prestamosActivos = prestamos || [];
        resumenInventario = resumen;
        librosPopulares = populares || [];
        sociosDeudores = deudores || [];
        librosEnMantencion = (inventarioCompleto || []).filter((l)=>l.stock_en_reparacion > 0);
    } catch (error) {
        console.error("Error al cargar datos en dashboard:", error);
    }
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    // Calcular alertas rápidas para el panel de la izquierda
    const alertas = prestamosActivos.map((p)=>{
        if (!p || p.estado === 'Devuelto') return null;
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
    // Calcular porcentaje de disponibilidad (Protección contra división por cero)
    const total = resumenInventario?.total_ejemplares || 0;
    const disponibles = resumenInventario?.disponibles_ahora || 0;
    const porcentajeDisponibilidad = total > 0 ? Math.round(disponibles / total * 100) : 0;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$dashboard$2f$DashboardClientWrapper$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DashboardClientWrapper"], {
        resumenInventario: resumenInventario,
        porcentajeDisponibilidad: porcentajeDisponibilidad,
        alertas: alertas,
        librosPopulares: librosPopulares,
        sociosDeudores: sociosDeudores,
        librosEnMantencion: librosEnMantencion
    }, void 0, false, {
        fileName: "[project]/src/app/dashboard/page.js",
        lineNumber: 80,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/app/dashboard/page.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/dashboard/page.js [app-rsc] (ecmascript)"));
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__c2366915._.js.map