"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";

const AuthContext = createContext();

// INTENCIÓN: Proveer estado global de usuario y rol a todos los componentes cliente.
// POR QUÉ: Evitar consultas repetidas a Supabase para verificar si el usuario es 
// 'admin' o si está logueado. Mantiene el UI sincronizado con el estado de sesión.
const supabase = createClient();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  
  useEffect(() => {
    let mounted = true;

    // INTENCIÓN: Recuperar el rol del usuario desde la tabla 'perfiles'.
    const fetchRole = async (userId) => {
      try {
        const { data, error } = await supabase
          .from("perfiles")
          .select("rol")
          .eq("id", userId)
          .single();
          
        if (mounted && !error && data) {
          return data.rol;
        }
      } catch (err) {
        console.error("Error obteniendo rol:", err);
      }
      return null;
    };

    // INTENCIÓN: Sincronizar el estado del usuario y su rol.
    const handleAuthStateChange = async (session) => {
      if (!mounted) return;

      const currentUser = session?.user ?? null;
      
      if (currentUser) {
        setUser(currentUser);
        // Buscamos el rol y una vez obtenido, quitamos el loading
        const userRole = await fetchRole(currentUser.id);
        if (mounted) {
          setRole(userRole);
          setLoading(false);
        }
      } else {
        setUser(null);
        setRole(null);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    // INTENCIÓN: Inicialización proactiva de la sesión.
    // POR QUÉ: Algunos navegadores o condiciones de red pueden retrasar onAuthStateChange.
    // getSession() asegura que tengamos una respuesta inmediata al montar el componente.
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      await handleAuthStateChange(session);
    };

    initializeAuth();

    // Escuchamos cambios futuros (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        handleAuthStateChange(session);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []); // Quitamos pathname de aquí, ya que causaba re-renderizados innecesarios

  // Agregamos un useEffect secundario solo para forzar la re-evaluación del estado
  // cuando cambia la ruta, asegurándonos de que si hay sesión pero no usuario en memoria, se cargue.
  useEffect(() => {
    if (!user && !loading) {
      setLoading(true);
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
          supabase
            .from("perfiles")
            .select("rol")
            .eq("id", session.user.id)
            .single()
            .then(({ data }) => {
              setRole(data?.rol || null);
              setLoading(false);
            });
        } else {
          setLoading(false);
        }
      });
    }
  }, [pathname, user, loading]);

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
