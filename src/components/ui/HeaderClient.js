"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

// INTENCIÓN: Envolver el Header en un componente cliente con validación de montado.
// POR QUÉ: Al asegurar que el Navbar solo se intente renderizar después de que 
// el cliente esté listo, eliminamos el 90% de los errores de hidratación y 
// parpadeos bruscos en el Layout raíz.
export default function HeaderClient() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLoginPage = pathname === "/login";

  return (
    <header className="bg-blue-800 text-white p-4 shadow-md sticky top-0 z-50 min-h-[72px] flex items-center">
      <div className="container mx-auto flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-wide">Gestión CRA</h1>
        
        {/* Si es la página de login, no mostramos nada (ni skeleton) */}
        {!isLoginPage && (
          <>
            {!mounted ? (
              <nav aria-label="Cargando navegación" className="flex items-center gap-4">
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-9 w-20 bg-blue-700/30 animate-pulse rounded-md hidden sm:block"></div>
                  ))}
                </div>
                <div className="ml-2 border-l border-blue-600 pl-4">
                  <div className="h-9 w-16 bg-blue-700/30 animate-pulse rounded-md"></div>
                </div>
              </nav>
            ) : (
              <Navbar />
            )}
          </>
        )}
      </div>
    </header>
  );
}
