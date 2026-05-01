module.exports = [
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/lib/utils.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cn",
    ()=>cn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/clsx/dist/clsx.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/tailwind-merge/dist/bundle-mjs.mjs [app-ssr] (ecmascript)");
;
;
function cn(...inputs) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["twMerge"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clsx"])(inputs));
}
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Button.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Button",
    ()=>Button
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$lib$2f$utils$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/lib/utils.js [app-ssr] (ecmascript)");
;
;
function Button({ className, variant = "primary", size = "lg", ...props }) {
    const baseStyles = "inline-flex items-center justify-center font-semibold rounded-lg transition-colors focus:outline-none focus:ring-4 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
    const variants = {
        primary: "bg-blue-700 text-white hover:bg-blue-800 focus:ring-blue-500",
        secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-400",
        danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
    };
    const sizes = {
        // Tamaño grande por defecto para mejorar el área táctil (accesibilidad motriz)
        lg: "px-6 py-3 text-lg min-h-[48px]",
        md: "px-4 py-2 text-base min-h-[44px]",
        sm: "px-3 py-1.5 text-sm min-h-[38px]"
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$lib$2f$utils$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])(baseStyles, variants[variant], sizes[size], className),
        ...props
    }, void 0, false, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Button.js",
        lineNumber: 23,
        columnNumber: 5
    }, this);
}
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Modal",
    ()=>Modal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/lucide-react/dist/esm/icons/x.js [app-ssr] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$dom$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-dom.js [app-ssr] (ecmascript)");
;
;
;
;
function Modal({ isOpen, onClose, title, children, showCloseButton = true }) {
    const dialogRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [mounted, setMounted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setMounted(true);
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const dialog = dialogRef.current;
        if (!dialog || !mounted) return;
        if (isOpen) {
            dialog.showModal();
            // Accesibilidad: Mover el foco al primer elemento interactivo del formulario
            // para evitar que el lector de pantalla se quede en el botón de cerrar por defecto.
            setTimeout(()=>{
                const firstInput = dialog.querySelector('input, select, textarea, button:not([aria-label="Cerrar modal"])');
                if (firstInput) {
                    firstInput.focus();
                }
            }, 50);
        } else {
            dialog.close();
        }
    }, [
        isOpen,
        mounted
    ]);
    // POR QUÉ: Evitar errores de hidratación asegurando que el contenido del portal
    // solo se renderice después del montaje inicial en el cliente.
    if (!mounted) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$dom$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createPortal"])(/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
        ref: dialogRef,
        onClose: onClose,
        className: "backdrop:bg-black/50 p-0 rounded-xl shadow-2xl border-0 w-full max-w-lg m-auto open:animate-in open:fade-in-90 open:zoom-in-95",
        "aria-labelledby": "modal-title",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "bg-white text-gray-900 w-full flex flex-col",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                    className: "flex justify-between items-center p-5 border-b border-gray-200",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: "modal-title",
                            className: "text-xl font-bold",
                            children: title
                        }, void 0, false, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js",
                            lineNumber: 49,
                            columnNumber: 11
                        }, this),
                        showCloseButton && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: onClose,
                            className: "p-2 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-blue-500 transition-colors",
                            "aria-label": "Cerrar modal",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                size: 28,
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js",
                                lineNumber: 58,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js",
                            lineNumber: 53,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js",
                    lineNumber: 48,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "p-5 overflow-y-auto",
                    children: children
                }, void 0, false, {
                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js",
                    lineNumber: 62,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js",
            lineNumber: 47,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js",
        lineNumber: 41,
        columnNumber: 5
    }, this), document.body);
}
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Input.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Input",
    ()=>Input
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$lib$2f$utils$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/lib/utils.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
;
;
;
const Input = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"])(({ className, type, ...props }, ref)=>{
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
        type: type,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$lib$2f$utils$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("flex h-12 w-full rounded-md border-2 border-gray-300 bg-white px-4 py-2 text-lg ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600 focus-visible:border-blue-600 disabled:cursor-not-allowed disabled:opacity-50 transition-all", className),
        ref: ref,
        ...props
    }, void 0, false, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Input.js",
        lineNumber: 9,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
});
Input.displayName = "Input";
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "TableSkeleton",
    ()=>TableSkeleton
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
;
;
const TableSkeleton = ({ rows = 5 })=>{
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-pulse",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "overflow-x-auto",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                className: "w-full text-left border-collapse",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                            className: "bg-gray-100 border-b border-gray-200",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    className: "px-6 py-4",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-4 bg-gray-300 rounded w-24"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 12,
                                        columnNumber: 41
                                    }, ("TURBOPACK compile-time value", void 0))
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                    lineNumber: 12,
                                    columnNumber: 15
                                }, ("TURBOPACK compile-time value", void 0)),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    className: "px-6 py-4",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-4 bg-gray-300 rounded w-32"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 13,
                                        columnNumber: 41
                                    }, ("TURBOPACK compile-time value", void 0))
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                    lineNumber: 13,
                                    columnNumber: 15
                                }, ("TURBOPACK compile-time value", void 0)),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    className: "px-6 py-4",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-4 bg-gray-300 rounded w-20"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 14,
                                        columnNumber: 41
                                    }, ("TURBOPACK compile-time value", void 0))
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                    lineNumber: 14,
                                    columnNumber: 15
                                }, ("TURBOPACK compile-time value", void 0)),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    className: "px-6 py-4",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-4 bg-gray-300 rounded w-16"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 15,
                                        columnNumber: 41
                                    }, ("TURBOPACK compile-time value", void 0))
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                    lineNumber: 15,
                                    columnNumber: 15
                                }, ("TURBOPACK compile-time value", void 0)),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    className: "px-6 py-4",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-4 bg-gray-300 rounded w-28"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 16,
                                        columnNumber: 41
                                    }, ("TURBOPACK compile-time value", void 0))
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                    lineNumber: 16,
                                    columnNumber: 15
                                }, ("TURBOPACK compile-time value", void 0))
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                            lineNumber: 11,
                            columnNumber: 13
                        }, ("TURBOPACK compile-time value", void 0))
                    }, void 0, false, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                        lineNumber: 10,
                        columnNumber: 11
                    }, ("TURBOPACK compile-time value", void 0)),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                        className: "divide-y divide-gray-100",
                        children: Array.from({
                            length: rows
                        }).map((_, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "px-6 py-4",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "h-4 bg-gray-200 rounded w-3/4"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                            lineNumber: 22,
                                            columnNumber: 43
                                        }, ("TURBOPACK compile-time value", void 0))
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 22,
                                        columnNumber: 17
                                    }, ("TURBOPACK compile-time value", void 0)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "px-6 py-4",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "h-4 bg-gray-200 rounded w-1/2"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                            lineNumber: 23,
                                            columnNumber: 43
                                        }, ("TURBOPACK compile-time value", void 0))
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 23,
                                        columnNumber: 17
                                    }, ("TURBOPACK compile-time value", void 0)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "px-6 py-4",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "h-4 bg-gray-200 rounded w-5/6"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                            lineNumber: 24,
                                            columnNumber: 43
                                        }, ("TURBOPACK compile-time value", void 0))
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 24,
                                        columnNumber: 17
                                    }, ("TURBOPACK compile-time value", void 0)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "px-6 py-4",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "h-6 bg-gray-200 rounded-full w-20"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                            lineNumber: 25,
                                            columnNumber: 43
                                        }, ("TURBOPACK compile-time value", void 0))
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 25,
                                        columnNumber: 17
                                    }, ("TURBOPACK compile-time value", void 0)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "px-6 py-4 text-center",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "h-10 bg-gray-200 rounded w-32 mx-auto"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                            lineNumber: 26,
                                            columnNumber: 55
                                        }, ("TURBOPACK compile-time value", void 0))
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                        lineNumber: 26,
                                        columnNumber: 17
                                    }, ("TURBOPACK compile-time value", void 0))
                                ]
                            }, i, true, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                                lineNumber: 21,
                                columnNumber: 15
                            }, ("TURBOPACK compile-time value", void 0)))
                    }, void 0, false, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                        lineNumber: 19,
                        columnNumber: 11
                    }, ("TURBOPACK compile-time value", void 0))
                ]
            }, void 0, true, {
                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
                lineNumber: 9,
                columnNumber: 9
            }, ("TURBOPACK compile-time value", void 0))
        }, void 0, false, {
            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
            lineNumber: 8,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js",
        lineNumber: 7,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/services/sociosService.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "sociosService",
    ()=>sociosService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/supabase/client.js [app-ssr] (ecmascript)");
;
// INTENCIÓN: Abstraer las consultas a Supabase para la tabla 'socios'.
// POR QUÉ: Aislar la lógica de datos hace el código más mantenible y fácil de probar.
const clientSupabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$supabase$2f$client$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createClient"])();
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
    }
};
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/helpers.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Formatea un RUT chileno en tiempo real (XX.XXX.XXX-X).
 * Limita a 12 caracteres y permite solo números y 'K'.
 */ __turbopack_context__.s([
    "capitalizeFirstLetter",
    ()=>capitalizeFirstLetter,
    "formatRut",
    ()=>formatRut,
    "normalizeString",
    ()=>normalizeString,
    "validarRut",
    ()=>validarRut
]);
const formatRut = (value)=>{
    // 1. Limpiar el valor de todo lo que no sea número o K
    let cleanValue = value.replace(/[^0-9kK]/g, "").toUpperCase();
    // 2. Limitar a un máximo de 9 caracteres de RUT (8 números + 1 DV)
    cleanValue = cleanValue.slice(0, 9);
    if (cleanValue.length <= 1) return cleanValue;
    // 3. Extraer DV y Cuerpo
    const dv = cleanValue.slice(-1);
    const body = cleanValue.slice(0, -1);
    // 4. Formatear cuerpo con puntos
    let bodyFormated = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    // 5. Unir con guion
    return `${bodyFormated}-${dv}`;
};
const validarRut = (rut)=>{
    if (!rut || typeof rut !== 'string') return false;
    const cleanRut = rut.replace(/[^0-9kK]/g, '').toUpperCase();
    if (cleanRut.length < 2) return false;
    const body = cleanRut.slice(0, -1);
    const dv = cleanRut.slice(-1);
    let sum = 0;
    let multiplier = 2;
    for(let i = body.length - 1; i >= 0; i--){
        sum += parseInt(body[i], 10) * multiplier;
        multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }
    const expectedDv = 11 - sum % 11;
    let calculatedDv = expectedDv === 11 ? '0' : expectedDv === 10 ? 'K' : expectedDv.toString();
    return dv === calculatedDv;
};
const normalizeString = (str)=>{
    if (!str) return '';
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
};
const capitalizeFirstLetter = (str)=>{
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};
}),
"[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>SociosPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__UserPlus$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/lucide-react/dist/esm/icons/user-plus.js [app-ssr] (ecmascript) <export default as UserPlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/lucide-react/dist/esm/icons/users.js [app-ssr] (ecmascript) <export default as Users>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/lucide-react/dist/esm/icons/search.js [app-ssr] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Button$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Button.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Modal$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Modal.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Input$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/Input.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$TableSkeleton$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/components/ui/TableSkeleton.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$context$2f$AuthContext$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/context/AuthContext.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$services$2f$sociosService$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/services/sociosService.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/utils/helpers.js [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
;
;
;
function SociosPage() {
    const { user, loading: authLoading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$context$2f$AuthContext$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [socios, setSocios] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [sociosFiltrados, setSociosFiltrados] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [isModalOpen, setIsModalOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [searchTerm, setSearchTerm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    // Estado para el formulario adaptado al esquema SQL
    const [formData, setFormData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        rut: "",
        nombre_completo: "",
        tipo: "Estudiante",
        curso: ""
    });
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!authLoading && user) {
            cargarSocios();
        }
    }, [
        authLoading,
        user
    ]);
    const cargarSocios = async ()=>{
        setIsLoading(true);
        try {
            const data = await __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$services$2f$sociosService$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sociosService"].obtenerSocios();
            setSocios(data || []);
            setSociosFiltrados(data || []);
        } catch (error) {
            console.error("Error al cargar:", error);
            // Fallback de demostración
            const fallback = [
                {
                    id: 1,
                    rut: "12.345.678-9",
                    nombre_completo: "Juan Pérez",
                    tipo: "Estudiante",
                    curso: "7mo Básico"
                },
                {
                    id: 2,
                    rut: "23.456.789-0",
                    nombre_completo: "María González",
                    tipo: "Profesor",
                    curso: "Lenguaje"
                }
            ];
            setSocios(fallback);
            setSociosFiltrados(fallback);
        } finally{
            setIsLoading(false);
        }
    };
    const handleSearch = (e)=>{
        const rawValue = e.target.value;
        // Lógica: Si parece un RUT (empieza con número), aplicamos máscara.
        // Si contiene letras (más allá de la K), lo tratamos como nombre y no aplicamos máscara.
        const looksLikeRut = /^[0-9.]/.test(rawValue);
        const hasNameLetters = /[a-jl-zA-JL-Z]/.test(rawValue);
        const value = looksLikeRut && !hasNameLetters ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatRut"])(rawValue) : rawValue;
        setSearchTerm(value);
        if (value.trim() === "") {
            setSociosFiltrados(socios);
            return;
        }
        const normalizedTerm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeString"])(value);
        const filtrados = socios.filter((socio)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeString"])(socio.nombre_completo).includes(normalizedTerm) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeString"])(socio.rut).includes(normalizedTerm) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeString"])(socio.curso || "").includes(normalizedTerm));
        setSociosFiltrados(filtrados);
    };
    const handleSubmit = async (e)=>{
        e.preventDefault();
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validarRut"])(formData.rut)) {
            __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("RUT Inválido", {
                description: "Por favor, verifica que el RUT y su dígito verificador sean correctos."
            });
            return;
        }
        if (![
            'Estudiante',
            'Profesor'
        ].includes(formData.tipo)) {
            __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("Tipo de Socio inválido", {
                description: "Por favor, selecciona entre Estudiante o Profesor."
            });
            return;
        }
        const loadingToast = __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].loading("Registrando socio...");
        try {
            // Normalización antes de enviar a DB para coincidir con CHECK constraints
            const socioNormalizado = {
                ...formData,
                tipo: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["capitalizeFirstLetter"])(formData.tipo)
            };
            await __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$services$2f$sociosService$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sociosService"].agregarSocio(socioNormalizado);
            __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("¡Socio registrado con éxito!", {
                id: loadingToast
            });
            await cargarSocios();
            setIsModalOpen(false);
            setFormData({
                rut: "",
                nombre_completo: "",
                tipo: "Estudiante",
                curso: ""
            });
        } catch (error) {
            __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("Error al registrar", {
                id: loadingToast,
                description: error.message || "No se pudo guardar el registro."
            });
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex flex-col gap-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "text-3xl font-bold text-gray-900 flex items-center gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"], {
                                        className: "text-blue-700",
                                        size: 32,
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                        lineNumber: 133,
                                        columnNumber: 13
                                    }, this),
                                    "Gestión de Socios"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                lineNumber: 132,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-gray-600 text-lg mt-1",
                                children: "Administra alumnos y profesores de la escuela."
                            }, void 0, false, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                lineNumber: 136,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                        lineNumber: 131,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-col sm:flex-row w-full md:w-auto gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative w-full sm:w-64",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"], {
                                            className: "h-5 w-5 text-gray-400",
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 144,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                        lineNumber: 143,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Input$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
                                        type: "text",
                                        placeholder: "Buscar por RUT o Nombre...",
                                        className: "pl-10 w-full",
                                        value: searchTerm,
                                        onChange: handleSearch,
                                        "aria-label": "Buscar socios"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                        lineNumber: 146,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                lineNumber: 142,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Button$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                onClick: ()=>setIsModalOpen(true),
                                className: "w-full sm:w-auto shadow-md",
                                "aria-haspopup": "dialog",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__UserPlus$3e$__["UserPlus"], {
                                        className: "mr-2",
                                        size: 24,
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                        lineNumber: 161,
                                        columnNumber: 13
                                    }, this),
                                    "Inscribir Socio"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                lineNumber: 156,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                        lineNumber: 141,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                lineNumber: 130,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "overflow-x-auto",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                        className: "w-full text-left text-lg",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                className: "bg-gray-100 text-gray-700 border-b-2 border-gray-300",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                            scope: "col",
                                            className: "px-6 py-4 font-bold",
                                            children: "RUT"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 173,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                            scope: "col",
                                            className: "px-6 py-4 font-bold",
                                            children: "Nombre Completo"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 174,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                            scope: "col",
                                            className: "px-6 py-4 font-bold",
                                            children: "Tipo"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 175,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                            scope: "col",
                                            className: "px-6 py-4 font-bold",
                                            children: "Curso/Depto"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 176,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 172,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                lineNumber: 171,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                className: "divide-y divide-gray-200",
                                children: isLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        colSpan: "4",
                                        className: "p-0",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$TableSkeleton$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TableSkeleton"], {
                                            rows: 5
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 183,
                                            columnNumber: 21
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                        lineNumber: 182,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 181,
                                    columnNumber: 17
                                }, this) : sociosFiltrados.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        colSpan: "4",
                                        className: "px-6 py-8 text-center text-gray-500",
                                        children: "No se encontraron socios registrados."
                                    }, void 0, false, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                        lineNumber: 188,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 187,
                                    columnNumber: 17
                                }, this) : sociosFiltrados.map((socio)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        className: "hover:bg-blue-50 transition-colors",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                className: "px-6 py-4 font-mono text-gray-700",
                                                children: socio.rut
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                                lineNumber: 195,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                className: "px-6 py-4 font-medium text-gray-900",
                                                children: socio.nombre_completo
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                                lineNumber: 196,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                className: "px-6 py-4",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `py-1 px-3 rounded-full text-sm font-bold inline-block ${socio.tipo === 'Estudiante' ? 'bg-green-100 text-green-800' : socio.tipo === 'Profesor' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`,
                                                    children: socio.tipo
                                                }, void 0, false, {
                                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                                    lineNumber: 198,
                                                    columnNumber: 23
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                                lineNumber: 197,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                className: "px-6 py-4 text-gray-700",
                                                children: socio.curso || "-"
                                            }, void 0, false, {
                                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                                lineNumber: 206,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, socio.id, true, {
                                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                        lineNumber: 194,
                                        columnNumber: 19
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                lineNumber: 179,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                        lineNumber: 170,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                    lineNumber: 169,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                lineNumber: 168,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Modal$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Modal"], {
                isOpen: isModalOpen,
                onClose: ()=>setIsModalOpen(false),
                title: "Inscribir Nuevo Socio",
                showCloseButton: false,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                    onSubmit: handleSubmit,
                    className: "flex flex-col gap-5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-col gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    htmlFor: "rut",
                                    className: "font-bold text-gray-700 text-lg",
                                    children: "RUT"
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 224,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Input$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
                                    id: "rut",
                                    value: formData.rut,
                                    onChange: (e)=>setFormData({
                                            ...formData,
                                            rut: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$utils$2f$helpers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatRut"])(e.target.value)
                                        }),
                                    required: true,
                                    placeholder: "Ej. 12.345.678-9",
                                    maxLength: 12
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 227,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                            lineNumber: 223,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-col gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    htmlFor: "nombre_completo",
                                    className: "font-bold text-gray-700 text-lg",
                                    children: "Nombre Completo"
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 238,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Input$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
                                    id: "nombre_completo",
                                    value: formData.nombre_completo,
                                    onChange: (e)=>setFormData({
                                            ...formData,
                                            nombre_completo: e.target.value
                                        }),
                                    required: true,
                                    placeholder: "Ej. Juan Pérez"
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 241,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                            lineNumber: 237,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-1 sm:grid-cols-2 gap-5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-col gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "tipo",
                                            className: "font-bold text-gray-700 text-lg",
                                            children: "Tipo de Socio"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 252,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                            id: "tipo",
                                            className: "flex h-12 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            value: formData.tipo,
                                            onChange: (e)=>setFormData({
                                                    ...formData,
                                                    tipo: e.target.value
                                                }),
                                            required: true,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "Estudiante",
                                                    children: "Estudiante"
                                                }, void 0, false, {
                                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                                    lineNumber: 262,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "Profesor",
                                                    children: "Profesor"
                                                }, void 0, false, {
                                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                                    lineNumber: 263,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 255,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 251,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-col gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "curso",
                                            className: "font-bold text-gray-700 text-lg",
                                            children: "Curso / Departamento"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 268,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Input$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
                                            id: "curso",
                                            value: formData.curso,
                                            onChange: (e)=>setFormData({
                                                    ...formData,
                                                    curso: e.target.value
                                                }),
                                            placeholder: "Ej. 7mo Básico o Depto. Ciencias"
                                        }, void 0, false, {
                                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                            lineNumber: 271,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 267,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                            lineNumber: 250,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex gap-4 mt-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Button$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "button",
                                    variant: "secondary",
                                    onClick: ()=>setIsModalOpen(false),
                                    className: "flex-1",
                                    children: "Cancelar"
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 281,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Proyecto_Titulo$2f$CRA_Escuela$2f$CRA$2d2d2d$Escuela$2f$src$2f$components$2f$ui$2f$Button$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "submit",
                                    className: "flex-1",
                                    children: "Guardar Socio"
                                }, void 0, false, {
                                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                                    lineNumber: 289,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                            lineNumber: 280,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                    lineNumber: 222,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
                lineNumber: 216,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Proyecto_Titulo/CRA_Escuela/CRA---Escuela/src/app/socios/page.js",
        lineNumber: 128,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=Proyecto_Titulo_CRA_Escuela_CRA---Escuela_src_25fd0bee._.js.map