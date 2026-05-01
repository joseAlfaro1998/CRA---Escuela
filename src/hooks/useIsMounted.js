import { useState, useEffect } from 'react';

// INTENCIÓN: Hook genérico para detectar si estamos en el cliente.
// POR QUÉ: Ayuda a evitar errores de hidratación en Next.js cuando se usan 
// APIs del navegador (como window o localStorage) antes del montaje.
export function useIsMounted() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted;
}
