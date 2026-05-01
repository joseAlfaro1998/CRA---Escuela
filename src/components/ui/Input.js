import { cn } from "@/lib/utils";
import { forwardRef } from "react";

// INTENCIÓN: Input de texto estandarizado y accesible.
// POR QUÉ: Los inputs deben tener un tamaño adecuado, bordes claros (contraste) 
// y estados de 'focus' muy visibles para que el usuario siempre sepa dónde está escribiendo.
export const Input = forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-12 w-full rounded-md border-2 border-gray-300 bg-white px-4 py-2 text-lg ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600 focus-visible:border-blue-600 disabled:cursor-not-allowed disabled:opacity-50 transition-all",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});

Input.displayName = "Input";
