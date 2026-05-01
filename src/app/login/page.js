"use client";

import { useState, useTransition } from "react";
import { login } from "./actions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { LogIn, AlertCircle } from "lucide-react";

// INTENCIÓN: Interfaz de login accesible y clara.
// POR QUÉ: Uso de etiquetas <label> vinculadas, tamaños de input grandes (A11y)
// y Server Actions de Next.js para manejar el envío sin exponer tokens en cliente.
export default function LoginPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    setErrorMsg("");
    startTransition(async () => {
      const response = await login(formData);
      if (response?.error) {
        setErrorMsg(response.error);
      }
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-gray-200 p-6 sm:p-8">
        
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-100 p-4 rounded-full mb-4">
            <LogIn className="text-blue-700" size={40} aria-hidden="true" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 text-center">
            Iniciar Sesión
          </h2>
          <p className="text-gray-600 mt-2 text-center text-lg">
            Acceso al Sistema de Gestión CRA
          </p>
        </div>

        {errorMsg && (
          <div 
            role="alert" 
            className="mb-6 flex items-start gap-3 p-4 bg-red-50 border-l-4 border-red-600 text-red-800 rounded"
          >
            <AlertCircle className="mt-0.5 shrink-0" size={24} aria-hidden="true" />
            <p className="font-medium">{errorMsg}</p>
          </div>
        )}

        <form action={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="font-bold text-gray-800 text-lg">
              Correo Electrónico
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              placeholder="ejemplo@escuela.cl"
              autoComplete="email"
              disabled={isPending}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="font-bold text-gray-800 text-lg">
              Contraseña
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={isPending}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full mt-4 text-xl py-4"
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? "Ingresando..." : "Entrar al Sistema"}
          </Button>
        </form>

      </div>
    </div>
  );
}
