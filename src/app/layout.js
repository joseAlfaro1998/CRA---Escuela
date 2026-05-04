import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import HeaderClient from "@/components/ui/HeaderClient";
import BottomNav from "@/components/ui/BottomNav";
import { Toaster } from "sonner";

// INTENCIÓN: Usar una fuente altamente legible (Inter) y asegurar un contraste 
// adecuado desde la raíz del documento. Esto es crucial para la accesibilidad,
// especialmente para usuarios con problemas de visión o en pantallas antiguas.
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1d4ed8",
};

export const metadata = {
  title: "Sistema de Gestión CRA",
  description: "Sistema de inventario y gestión para la biblioteca escolar CRA.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CRA Escuela",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="antialiased bg-gray-50 text-gray-900 min-h-screen flex flex-col">
        <Toaster position="top-right" richColors closeButton />
        {/* Proveedor de estado global de Autenticación */}
        <AuthProvider>
          {/* Cabecera de navegación gestionada en el cliente para evitar parpadeos */}
          <HeaderClient />

          {/* Contenido principal de la aplicación */}
          <main className="flex-1 container mx-auto p-4 sm:p-6 lg:p-8" id="main-content">
            {children}
          </main>

          {/* Navegación inferior para dispositivos móviles */}
          <BottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}
