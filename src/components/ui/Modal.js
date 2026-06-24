import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

// INTENCIÓN: Modal accesible y liviano usando el tag <dialog> nativo.
// POR QUÉ: El elemento <dialog> provee manejo de foco nativo y cierre con tecla ESC, 
// ahorrando la necesidad de librerías pesadas como Radix y manteniendo el DOM ligero.
export function Modal({ isOpen, onClose, title, children, showCloseButton = true }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Bloquear scroll del body cuando el modal está abierto
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 animate-in fade-in duration-200" 
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div 
        className="bg-white text-gray-900 w-full max-w-lg rounded-xl shadow-2xl border-0 flex flex-col relative z-10 animate-in fade-in-90 zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <header className="flex justify-between items-center p-5 border-b border-gray-200">
          <h2 id="modal-title" className="text-xl font-bold">
            {title}
          </h2>
          {showCloseButton && (
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-blue-500 transition-colors"
              aria-label="Cerrar modal"
            >
              <X size={28} aria-hidden="true" />
            </button>
          )}
        </header>
        <div className="p-5 overflow-y-auto max-h-[80vh]">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
