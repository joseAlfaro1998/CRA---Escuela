"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { logout } from "@/app/login/actions";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const supabase = createClient();

export default function Navbar() {
  const [usuario, setUsuario] = useState(null);
  const [rol, setRol] = useState(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    const fetchRole = async (userId) => {
      const { data } = await supabase
        .from("perfiles")
        .select("rol")
        .eq("id", userId)
        .single();
      setRol(data?.rol || null);
    };

    // 1. Obtener la sesión inicial de forma segura
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user ?? null;
        setUsuario(user);
        if (user) {
          await fetchRole(user.id);
        }
      } catch (error) {
        console.error("Error initial session:", error);
      } finally {
        setLoading(false);
      }
    };
    getInitialSession();

    // 2. Escuchar cambios en tiempo real (Login / Logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const user = session?.user ?? null;
      
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        setUsuario(user);
        if (user) {
          await fetchRole(user.id);
        }
      } else if (event === 'SIGNED_OUT') {
        setUsuario(null);
        setRol(null);
      }
      
      // Aseguramos que el estado de carga termine después de procesar el evento
      setLoading(false);
    });

    // 3. Limpieza de la suscripción al desmontar el componente
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // INTENCIÓN: No mostrar nada en la página de login.
  if (pathname === "/login") return null;
  
  if (loading) {
    return (
      <nav aria-label="Cargando navegación" className="hidden md:flex items-center gap-4">
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 w-20 bg-blue-700/40 animate-pulse rounded-md"></div>
          ))}
        </div>
        <div className="ml-2 border-l border-blue-600 pl-4">
          <div className="h-10 w-16 bg-blue-700/40 animate-pulse rounded-md"></div>
        </div>
      </nav>
    );
  }

  // Si no hay usuario logueado, no renderizamos menú
  if (!usuario) return null;

  // Solo Admin debe ver el Panel Admin (bibliotecario no lo ve).
  const canSeeAdminPanel = rol === "admin";

  const links = [
    { href: "/dashboard", label: "Inicio" },
    { href: "/prestamos", label: "Préstamos" },
    { href: "/inventario", label: "Libros" },
    { href: "/dashboard/activos", label: "Equipos" },
    { href: "/socios", label: "Socios" },
    { href: "/caja", label: "Caja" },
    { href: "/agenda", label: "Agenda" },
  ];

  return (
    <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-4">
      <ul className="flex gap-2 text-lg">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <li key={link.href}>
              <Link 
                href={link.href} 
                className={`px-3 py-1 rounded transition-all outline-none focus:ring-2 focus:ring-white ${
                  isActive 
                    ? "bg-blue-900 font-bold shadow-inner" 
                    : "hover:bg-blue-700"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
        
        {/* Visible para administradores y bibliotecaria/o */}
        {canSeeAdminPanel && (
          <li>
            <Link 
              href="/admin" 
              className={`px-3 py-1 rounded transition-all outline-none focus:ring-2 focus:ring-white font-bold text-yellow-300 ${
                pathname === "/admin" ? "bg-blue-900 shadow-inner" : "hover:bg-blue-700"
              }`}
            >
              Panel Admin
            </Link>
          </li>
        )}
      </ul>
      
      {/* Botón de cierre de sesión accesible */}
      <form action={logout} className="ml-2 border-l border-blue-600 pl-2">
        <button
          type="submit"
          className="flex items-center gap-2 hover:bg-blue-700 px-3 py-2 rounded transition-colors focus:ring-2 focus:ring-white outline-none"
          aria-label="Cerrar sesión"
        >
          <LogOut size={20} aria-hidden="true" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </form>
    </nav>
  );
}
