import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

// INTENCIÓN: Modal accesible y liviano usando el tag <dialog> nativo.
// POR QUÉ: El elemento <dialog> provee manejo de foco nativo y cierre con tecla ESC, 
// ahorrando la necesidad de librerías pesadas como Radix y manteniendo el DOM ligero.
export function Modal({ isOpen, onClose, title, children, showCloseButton = true }) {
  const dialogRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !mounted) return;

    if (isOpen) {
      dialog.showModal();
      
      // Accesibilidad: Mover el foco al primer elemento interactivo del formulario
      // para evitar que el lector de pantalla se quede en el botón de cerrar por defecto.
      setTimeout(() => {
        const firstInput = dialog.querySelector('input, select, textarea, button:not([aria-label="Cerrar modal"])');
        if (firstInput) {
          firstInput.focus();
        }
      }, 50);
    } else {
      dialog.close();
    }
  }, [isOpen, mounted]);

  // POR QUÉ: Evitar errores de hidratación asegurando que el contenido del portal
  // solo se renderice después del montaje inicial en el cliente.
  if (!mounted) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="backdrop:bg-black/50 p-0 rounded-xl shadow-2xl border-0 w-full max-w-lg m-auto open:animate-in open:fade-in-90 open:zoom-in-95"
      aria-labelledby="modal-title"
    >
      <div className="bg-white text-gray-900 w-full flex flex-col">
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
        <div className="p-5 overflow-y-auto">
          {children}
        </div>
      </div>
    </dialog>,
    document.body
  );
}
