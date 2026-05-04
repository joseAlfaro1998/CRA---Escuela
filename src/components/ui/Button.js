import { cn } from "@/lib/utils";

// INTENCIÓN: Proveer un botón estandarizado, grande y fácil de presionar.
// POR QUÉ: La encargada tiene movilidad reducida. Botones más grandes (min-h-[48px]) 
// y con buen contraste previenen clics accidentales y reducen la fatiga motriz.
export function Button({ className, variant = "primary", size = "lg", ...props }) {
  const baseStyles = "inline-flex items-center justify-center font-semibold rounded-lg transition-all active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  
  const variants = {
    primary: "bg-blue-700 text-white hover:bg-blue-800 focus:ring-blue-500",
    secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-400",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
  };

  const sizes = {
    // Tamaño grande por defecto para mejorar el área táctil (accesibilidad motriz)
    lg: "px-6 py-3 text-lg min-h-[48px]", 
    md: "px-4 py-2 text-base min-h-[44px]",
    sm: "px-3 py-1.5 text-sm min-h-[38px]",
  };

  return (
    <button 
      className={cn(baseStyles, variants[variant], sizes[size], className)} 
      {...props} 
    />
  );
}
