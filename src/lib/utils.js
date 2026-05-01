import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// INTENCIÓN: Combinar clases de Tailwind de forma segura y sin conflictos.
// POR QUÉ: Permite crear componentes UI reutilizables donde podemos sobrescribir 
// clases (ej. colores, padding) sin que Tailwind se confunda con el orden de CSS.
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
