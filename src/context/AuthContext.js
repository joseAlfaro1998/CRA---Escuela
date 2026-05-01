"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

const AuthContext = createContext();

// INTENCIÓN: Proveer estado global de usuario y rol a todos los componentes cliente.
// POR QUÉ: Evitar consultas repetidas a Supabase para verificar si el usuario es 
// 'admin' o si está logueado. Mantiene el UI sincronizado con el estado de sesión.
const supabase = createClient();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    let mounted = true;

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

    const handleAuthStateChange = async (session) => {
      if (!mounted) return;

      const currentUser = session?.user ?? null;
      
      if (currentUser) {
        // Primero seteamos el usuario y quitamos el estado de carga
        // para que la interfaz sea responsiva de inmediato.
        setUser(currentUser);
        setLoading(false);

        // Luego buscamos el rol en segundo plano.
        fetchRole(currentUser.id).then(userRole => {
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
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        handleAuthStateChange(session);
      }
    );

    // Fallback de seguridad: si después de 2 segundos sigue cargando, forzar revisión.
    const timeout = setTimeout(async () => {
      if (mounted && loading) {
        const { data: { session } } = await supabase.auth.getSession();
        handleAuthStateChange(session);
      }
    }, 2000);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []); // El array de dependencias debe estar vacío para evitar suscripciones infinitas

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
