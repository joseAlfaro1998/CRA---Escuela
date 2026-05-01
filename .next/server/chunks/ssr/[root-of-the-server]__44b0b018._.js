module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/supabase/client.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createClient",
    ()=>createClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/@supabase/ssr/dist/module/index.js [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/@supabase/ssr/dist/module/createBrowserClient.js [app-ssr] (ecmascript)");
;
const supabaseUrl = ("TURBOPACK compile-time value", "https://cqdtrwhgyigxmhmgjuqp.supabase.co");
const supabaseKey = ("TURBOPACK compile-time value", "sb_publishable_swc1CnK5Vp7LIr-Nb0qAEQ_0RhfWNfB");
let client;
const createClient = ()=>{
    if (!client) {
        client = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createBrowserClient"])(supabaseUrl, supabaseKey);
    }
    return client;
};
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/context/AuthContext.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/supabase/client.js [app-ssr] (ecmascript)");
"use client";
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])();
// INTENCIÓN: Proveer estado global de usuario y rol a todos los componentes cliente.
// POR QUÉ: Evitar consultas repetidas a Supabase para verificar si el usuario es 
// 'admin' o si está logueado. Mantiene el UI sincronizado con el estado de sesión.
const supabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createClient"])();
const AuthProvider = ({ children })=>{
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [role, setRole] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let mounted = true;
        const fetchRole = async (userId)=>{
            try {
                const { data, error } = await supabase.from("perfiles").select("rol").eq("id", userId).single();
                if (mounted && !error && data) {
                    return data.rol;
                }
            } catch (err) {
                console.error("Error obteniendo rol:", err);
            }
            return null;
        };
        const handleAuthStateChange = async (session)=>{
            if (!mounted) return;
            const currentUser = session?.user ?? null;
            if (currentUser) {
                // Primero seteamos el usuario y quitamos el estado de carga
                // para que la interfaz sea responsiva de inmediato.
                setUser(currentUser);
                setLoading(false);
                // Luego buscamos el rol en segundo plano.
                fetchRole(currentUser.id).then((userRole)=>{
                    if (mounted) {
                        setRole(userRole);
                    }
                });
            } else {
                setUser(null);
                setRole(null);
                if (mounted) {
                    setLoading(false);
                }
            }
        };
        // INTENCIÓN: Escuchar cambios de sesión y sincronizar estado.
        // POR QUÉ: onAuthStateChange dispara un evento inicial con la sesión actual,
        // lo que simplifica la lógica y evita llamadas duplicadas.
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session)=>{
            handleAuthStateChange(session);
        });
        // Fallback de seguridad: si después de 2 segundos sigue cargando, forzar revisión.
        const timeout = setTimeout(async ()=>{
            if (mounted && loading) {
                const { data: { session } } = await supabase.auth.getSession();
                handleAuthStateChange(session);
            }
        }, 2000);
        return ()=>{
            mounted = false;
            subscription.unsubscribe();
            clearTimeout(timeout);
        };
    }, []); // El array de dependencias debe estar vacío para evitar suscripciones infinitas
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            role,
            loading
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/context/AuthContext.js",
        lineNumber: 89,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
const useAuth = ()=>{
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
};
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/data:c3bb9c [app-ssr] (ecmascript) <text/javascript>", ((__turbopack_context__) => {
"use strict";

/* __next_internal_action_entry_do_not_use__ [{"003e628170b17dfc6c1f28c66189c9652ae4a70523":"logout"},"Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/actions.js",""] */ __turbopack_context__.s([
    "logout",
    ()=>logout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$client$2d$wrapper$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-client-wrapper.js [app-ssr] (ecmascript)");
"use turbopack no side effects";
;
var logout = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$client$2d$wrapper$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createServerReference"])("003e628170b17dfc6c1f28c66189c9652ae4a70523", __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$client$2d$wrapper$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["callServer"], void 0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$client$2d$wrapper$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["findSourceMapURL"], "logout"); //# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4vYWN0aW9ucy5qcyJdLCJzb3VyY2VzQ29udGVudCI6WyJcInVzZSBzZXJ2ZXJcIjtcblxuaW1wb3J0IHsgY3JlYXRlQ2xpZW50IH0gZnJvbSBcIkAvdXRpbHMvc3VwYWJhc2Uvc2VydmVyXCI7XG5pbXBvcnQgeyByZWRpcmVjdCB9IGZyb20gXCJuZXh0L25hdmlnYXRpb25cIjtcblxuLy8gSU5URU5DScOTTjogTWFuZWphciBsYSBhdXRlbnRpY2FjacOzbiBkZSBmb3JtYSBzZWd1cmEgZW4gZWwgc2Vydmlkb3IgKFNlcnZlciBBY3Rpb25zKS5cbi8vIFBPUiBRVcOJOiBMYXMgY3JlZGVuY2lhbGVzIHkgY29va2llcyBzZSBnZXN0aW9uYW4gc2luIGV4cG9uZXIgbMOzZ2ljYSBlbiBlbCBjbGllbnRlLlxuLy8gU2UgY29uc3VsdGEgbGEgdGFibGEgJ3BlcmZpbGVzJyBpbm1lZGlhdGFtZW50ZSBkZXNwdcOpcyBkZWwgbG9naW4gcGFyYSBvYnRlbmVyIGVsIHJvbC5cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvZ2luKGZvcm1EYXRhKSB7XG4gIGNvbnN0IGVtYWlsID0gZm9ybURhdGEuZ2V0KFwiZW1haWxcIik7XG4gIGNvbnN0IHBhc3N3b3JkID0gZm9ybURhdGEuZ2V0KFwicGFzc3dvcmRcIik7XG5cbiAgaWYgKCFlbWFpbCB8fCAhcGFzc3dvcmQpIHtcbiAgICByZXR1cm4geyBlcnJvcjogXCJFbCBjb3JyZW8geSBsYSBjb250cmFzZcOxYSBzb24gb2JsaWdhdG9yaW9zLlwiIH07XG4gIH1cblxuICBjb25zdCBzdXBhYmFzZSA9IGF3YWl0IGNyZWF0ZUNsaWVudCgpO1xuXG4gIGNvbnN0IHsgZXJyb3I6IGF1dGhFcnJvciB9ID0gYXdhaXQgc3VwYWJhc2UuYXV0aC5zaWduSW5XaXRoUGFzc3dvcmQoe1xuICAgIGVtYWlsLFxuICAgIHBhc3N3b3JkLFxuICB9KTtcblxuICBpZiAoYXV0aEVycm9yKSB7XG4gICAgY29uc29sZS5lcnJvcihcIkVycm9yIGVuIGxvZ2luOlwiLCBhdXRoRXJyb3IpO1xuICAgIHJldHVybiB7IGVycm9yOiBcIkNyZWRlbmNpYWxlcyBpbmNvcnJlY3RhcyBvIHVzdWFyaW8gbm8gZW5jb250cmFkby5cIiB9O1xuICB9XG5cbiAgLy8gUmVkaXJpZ2ltb3MgYWwgaW5pY2lvIChEYXNoYm9hcmQgZXhwbMOtY2l0bykgdHJhcyB1biBsb2dpbiBleGl0b3NvXG4gIHJlZGlyZWN0KFwiL2Rhc2hib2FyZFwiKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvZ291dCgpIHtcbiAgY29uc3Qgc3VwYWJhc2UgPSBhd2FpdCBjcmVhdGVDbGllbnQoKTtcbiAgYXdhaXQgc3VwYWJhc2UuYXV0aC5zaWduT3V0KCk7XG4gIHJlZGlyZWN0KFwiL2xvZ2luXCIpO1xufVxuIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJrVUFpQ3NCIn0=
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Navbar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$context$2f$AuthContext$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/context/AuthContext.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$app$2f$login$2f$data$3a$c3bb9c__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$text$2f$javascript$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/login/data:c3bb9c [app-ssr] (ecmascript) <text/javascript>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/lucide-react/dist/esm/icons/log-out.js [app-ssr] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/navigation.js [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
function Navbar() {
    const { user, role, loading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$context$2f$AuthContext$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    // INTENCIÓN: No mostrar nada en la página de login.
    if (pathname === "/login") return null;
    if (loading) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
            "aria-label": "Cargando navegación",
            className: "flex items-center gap-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex gap-2",
                    children: [
                        1,
                        2,
                        3,
                        4
                    ].map((i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "h-9 w-20 bg-blue-700/50 animate-pulse rounded-md"
                        }, i, false, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                            lineNumber: 25,
                            columnNumber: 13
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                    lineNumber: 23,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "ml-2 border-l border-blue-600 pl-4",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "h-9 w-16 bg-blue-700/50 animate-pulse rounded-md"
                    }, void 0, false, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                        lineNumber: 29,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                    lineNumber: 28,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
            lineNumber: 22,
            columnNumber: 7
        }, this);
    }
    // Si no hay usuario logueado, no renderizamos menú
    if (!user) return null;
    const links = [
        {
            href: "/dashboard",
            label: "Inicio"
        },
        {
            href: "/prestamos",
            label: "Préstamos"
        },
        {
            href: "/inventario",
            label: "Inventario"
        },
        {
            href: "/socios",
            label: "Socios"
        }
    ];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
        "aria-label": "Navegación principal",
        className: "flex items-center gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "flex gap-2 text-lg",
                children: [
                    links.map((link)=>{
                        const isActive = pathname === link.href;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: link.href,
                                className: `px-3 py-1 rounded transition-all outline-none focus:ring-2 focus:ring-white ${isActive ? "bg-blue-900 font-bold shadow-inner" : "hover:bg-blue-700"}`,
                                "aria-current": isActive ? "page" : undefined,
                                children: link.label
                            }, void 0, false, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                                lineNumber: 52,
                                columnNumber: 15
                            }, this)
                        }, link.href, false, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                            lineNumber: 51,
                            columnNumber: 13
                        }, this);
                    }),
                    role === "admin" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                            href: "/admin",
                            className: `px-3 py-1 rounded transition-all outline-none focus:ring-2 focus:ring-white font-bold text-yellow-300 ${pathname === "/admin" ? "bg-blue-900 shadow-inner" : "hover:bg-blue-700"}`,
                            children: "Panel Admin"
                        }, void 0, false, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                            lineNumber: 70,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                        lineNumber: 69,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                lineNumber: 47,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                action: __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$app$2f$login$2f$data$3a$c3bb9c__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$text$2f$javascript$3e$__["logout"],
                className: "ml-2 border-l border-blue-600 pl-2",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "submit",
                    className: "flex items-center gap-2 hover:bg-blue-700 px-3 py-2 rounded transition-colors focus:ring-2 focus:ring-white outline-none",
                    "aria-label": "Cerrar sesión",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                            size: 20,
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                            lineNumber: 89,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "hidden sm:inline",
                            children: "Salir"
                        }, void 0, false, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                            lineNumber: 90,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                    lineNumber: 84,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
                lineNumber: 83,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js",
        lineNumber: 46,
        columnNumber: 5
    }, this);
}
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>HeaderClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Navbar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Navbar.js [app-ssr] (ecmascript)");
"use client";
;
;
;
;
function HeaderClient() {
    const [mounted, setMounted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setMounted(true);
    }, []);
    const isLoginPage = pathname === "/login";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: "bg-blue-800 text-white p-4 shadow-md sticky top-0 z-50 min-h-[72px] flex items-center",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "container mx-auto flex items-center justify-between",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                    className: "text-2xl font-bold tracking-wide",
                    children: "Gestión CRA"
                }, void 0, false, {
                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
                    lineNumber: 24,
                    columnNumber: 9
                }, this),
                !isLoginPage && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: !mounted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        "aria-label": "Cargando navegación",
                        className: "flex items-center gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex gap-2",
                                children: [
                                    1,
                                    2,
                                    3,
                                    4
                                ].map((i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-9 w-20 bg-blue-700/30 animate-pulse rounded-md hidden sm:block"
                                    }, i, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
                                        lineNumber: 33,
                                        columnNumber: 21
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
                                lineNumber: 31,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "ml-2 border-l border-blue-600 pl-4",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "h-9 w-16 bg-blue-700/30 animate-pulse rounded-md"
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
                                    lineNumber: 37,
                                    columnNumber: 19
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
                                lineNumber: 36,
                                columnNumber: 17
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
                        lineNumber: 30,
                        columnNumber: 15
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Navbar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
                        lineNumber: 41,
                        columnNumber: 15
                    }, this)
                }, void 0, false)
            ]
        }, void 0, true, {
            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
            lineNumber: 23,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/HeaderClient.js",
        lineNumber: 22,
        columnNumber: 5
    }, this);
}
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__44b0b018._.js.map