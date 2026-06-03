"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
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

  // INTENCIÓN: Evitar parpadeos de estructura durante la hidratación.
  if (!mounted) {
    return (
      <header className="bg-blue-800 text-white p-4 shadow-md sticky top-0 z-50 min-h-[72px] flex items-center">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-wide">Gestión CRA</h1>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-blue-800 text-white p-4 shadow-md sticky top-0 z-50 min-h-[72px] flex items-center">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold tracking-wide hover:opacity-90 transition-opacity">
          Gestión CRA
        </Link>
        
        {!isLoginPage && <Navbar />}
      </div>
    </header>
  );
}
