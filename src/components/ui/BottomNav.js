"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, BookOpen, Handshake, Users, Menu, X, LogOut, Monitor, Banknote, Calendar } from "lucide-react";
import { logout } from "@/app/login/actions";

const supabase = createClient();

export default function BottomNav() {
  const [usuario, setUsuario] = useState(null);
  const [rol, setRol] = useState(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const fetchRole = async (userId) => {
      const { data } = await supabase
        .from("perfiles")
        .select("rol")
        .eq("id", userId)
        .single();
      setRol(data?.rol || null);
    };

    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user ?? null;
        setUsuario(user);
        if (user) {
          await fetchRole(user.id);
        }
      } catch (error) {
        console.error("Error initial session mobile:", error);
      } finally {
        setLoading(false);
      }
    };
    getInitialSession();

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

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (pathname === "/login") return null;

  if (loading) {
    return (
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 flex justify-around items-center h-[72px] px-2 pb-[env(safe-area-inset-bottom)]">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex flex-col items-center justify-center w-full gap-2">
            <div className="w-8 h-8 bg-gray-100 animate-pulse rounded-full"></div>
            <div className="w-10 h-2 bg-gray-100 animate-pulse rounded"></div>
          </div>
        ))}
      </nav>
    );
  }

  if (!usuario) return null;

  // Solo Admin debe ver el Panel Admin (bibliotecario no lo ve).
  const canSeeAdminPanel = rol === "admin";

  const links = [
    { href: "/dashboard", label: "Inicio", icon: Home },
    { href: "/inventario", label: "Libros", icon: BookOpen },
    { href: "/dashboard/activos", label: "Equipos", icon: Monitor },
    { href: "/prestamos", label: "Préstamos", icon: Handshake },
    { href: "/socios", label: "Socios", icon: Users },
    { href: "/caja", label: "Caja", icon: Banknote },
  ];

  return (
    <>
      {/* Spacer para que el contenido no quede oculto bajo el bottom nav en móviles */}
      <div className="md:hidden h-[72px] w-full shrink-0"></div>

      {/* Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 flex justify-around items-center h-[72px] px-2 pb-[env(safe-area-inset-bottom)]">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center justify-center w-full h-full min-w-[44px] min-h-[44px] transition-colors active:scale-95 ${
                isActive ? "text-blue-700" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <div className={`p-1.5 rounded-full ${isActive ? 'bg-blue-50' : ''}`}>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[10px] font-medium mt-1 ${isActive ? "font-bold" : ""}`}>
                {link.label}
              </span>
            </Link>
          );
        })}
        
        {/* Hamburger Menu Toggle */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex flex-col items-center justify-center w-full h-full min-w-[44px] min-h-[44px] text-gray-500 hover:text-gray-900 transition-colors active:scale-95"
          aria-label="Abrir menú secundario"
        >
          <div className="p-1.5">
            <Menu size={24} />
          </div>
          <span className="text-[10px] font-medium mt-1">Más</span>
        </button>
      </nav>

      {/* Menú secundario (Hamburger Menu) */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity">
          <div className="absolute bottom-[72px] left-0 right-0 bg-white rounded-t-3xl shadow-xl overflow-hidden animate-in slide-in-from-bottom-8 p-6 pb-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Menú Adicional</h3>
              <button 
                onClick={() => setIsMenuOpen(false)}
                className="p-2 min-h-[44px] min-w-[44px] bg-gray-100 rounded-full text-gray-600 active:scale-95"
              >
                <X size={24} />
              </button>
            </div>
            
            <ul className="flex flex-col gap-2">
              <li>
                <Link 
                  href="/agenda" 
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-4 p-4 min-h-[44px] bg-purple-50 text-purple-700 rounded-xl font-bold active:bg-purple-100 transition-colors"
                >
                  <Calendar size={24} />
                  Agenda BiblioCRA
                </Link>
              </li>
              {canSeeAdminPanel && (
                <li>
                  <Link 
                    href="/admin" 
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-4 p-4 min-h-[44px] bg-blue-50 text-blue-700 rounded-xl font-bold active:bg-blue-100 transition-colors"
                  >
                    Panel Admin
                  </Link>
                </li>
              )}
              
              <li>
                <form action={logout} className="w-full">
                  <button
                    type="submit"
                    className="flex items-center gap-4 w-full p-4 min-h-[44px] bg-red-50 text-red-700 rounded-xl font-bold active:bg-red-100 transition-colors"
                  >
                    <LogOut size={24} />
                    Cerrar Sesión
                  </button>
                </form>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
