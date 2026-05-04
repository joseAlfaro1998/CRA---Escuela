"use client";

import { useState, useEffect } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";

// INTENCIÓN: Hook y Componente encapsulado para manejar la instalación de la PWA.
// POR QUÉ: Capturamos el evento `beforeinstallprompt` globalmente en el cliente 
// y exponemos un botón solo cuando el navegador determina que la app es instalable.
export function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detectar si ya está instalada (Standalone mode)
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Escuchar el evento de instalación nativo
    const handleBeforeInstallPrompt = (e) => {
      console.log("PWA: beforeinstallprompt capturado");
      // Prevenir que Chrome muestre el prompt automáticamente
      e.preventDefault();
      // Guardar el evento para poder lanzarlo después desde nuestro botón
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Verificar si el Service Worker está registrado
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(registrations => {
        if (registrations.length > 0) {
          console.log("PWA: Service Worker ya está registrado");
        } else {
          console.log("PWA: No se encontró Service Worker registrado");
        }
      });
    }

    // Escuchar cuando la app finalmente se instale con éxito
    const handleAppInstalled = () => {
      setIsInstallable(false);
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Mostrar el prompt de instalación nativo
    deferredPrompt.prompt();

    // Esperar a que el usuario responda al prompt
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('El usuario aceptó instalar la PWA');
    } else {
      console.log('El usuario rechazó instalar la PWA');
    }

    // Limpiar el evento ya que solo se puede usar una vez
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  // Si no es instalable o ya está instalada, no mostramos nada
  if (!isInstallable || isInstalled) return null;

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 shadow-lg shadow-blue-200 text-white flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
      <div className="flex flex-col">
        <h4 className="font-bold text-xl tracking-tight">¡Instala CRA Escuela!</h4>
        <p className="text-blue-100 font-medium text-sm mt-1">
          Añade la app a tu pantalla de inicio para acceso rápido, modo pantalla completa y lector de código de barras.
        </p>
      </div>
      <Button 
        onClick={handleInstallClick}
        className="bg-white text-blue-700 hover:bg-gray-50 shadow-md whitespace-nowrap min-h-[44px] w-full sm:w-auto"
      >
        <Download size={20} className="mr-2" />
        Instalar App
      </Button>
    </div>
  );
}
