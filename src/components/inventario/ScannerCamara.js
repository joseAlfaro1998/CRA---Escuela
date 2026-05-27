"use client";

import { useEffect, useRef, useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export function ScannerCamara({ isOpen, onClose, onScan }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [error, setError] = useState("");
  const [isSecure, setIsSecure] = useState(true);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    // Verificación de contexto seguro requerida por la API de mediaDevices
    if (typeof window !== "undefined") {
      setIsSecure(window.isSecureContext);
    }
  }, []);

  useEffect(() => {
    if (isOpen && isSecure) {
      iniciarCamara();
    } else {
      detenerCamara();
    }

    return () => detenerCamara();
  }, [isOpen, isSecure]);

  const iniciarCamara = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" } // Prioriza la cámara trasera
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        procesarFrames();
      }
    } catch (err) {
      console.error("Error al acceder a la cámara:", err);
      setError("No se pudo acceder a la cámara. Verifique los permisos.");
    }
  };

  const detenerCamara = () => {
    if (streamRef.current) {
      // Detener los tracks estrictamente para no gastar batería
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const procesarFrames = () => {
    // Limitador de FPS para hardware antiguo
    const fps = parseInt(process.env.NEXT_PUBLIC_SCANNER_FPS || "5", 10);
    const intervalMs = 1000 / fps;
    let lastTime = Date.now();

    const scan = async () => {
      const now = Date.now();
      if (now - lastTime >= intervalMs) {
        lastTime = now;
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
          await detectarCodigo();
        }
      }
      if (isOpen) {
        animationFrameRef.current = requestAnimationFrame(scan);
      }
    };
    
    animationFrameRef.current = requestAnimationFrame(scan);
  };

  const detectarCodigo = async () => {
    const video = videoRef.current;
    if (!video) return;

    const useNative = process.env.NEXT_PUBLIC_USE_NATIVE_BARCODE_DETECTOR === "true";
    
    // Soporte para Android (Nativo)
    if (useNative && "BarcodeDetector" in window) {
      try {
        const barcodeDetector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
        const barcodes = await barcodeDetector.detect(video);
        if (barcodes.length > 0) {
          const isbn = barcodes[0].rawValue;
          if (isbn) {
            onScan(isbn);
            detenerCamara();
          }
        }
      } catch (err) {
        console.error("Error en BarcodeDetector nativo:", err);
      }
    } else {
      // Fallback para Safari/iPhone o hardware no compatible
      try {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Andamiaje para integrar una librería externa (ej. zxing-js o html5-qrcode)
        // const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        // const code = ExternalLibrary.decode(imageData);
        // if (code) onScan(code);

      } catch (err) {
        console.error("Error en fallback de canvas:", err);
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Escanear Código de Barras (ISBN)"
      showCloseButton={false}
    >
      <div className="flex flex-col gap-4">
        {!isSecure ? (
          <div className="bg-red-50 p-4 rounded-xl border border-red-200 flex items-center gap-3" role="alert" aria-live="assertive">
            <AlertTriangle className="text-red-500" size={24} aria-hidden="true" />
            <p className="text-red-800 font-bold">
              El escaneo por cámara requiere una conexión segura (HTTPS).
            </p>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-50 p-4 rounded-xl border border-red-200" role="alert" aria-live="assertive">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            )}
            
            <div className="relative bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
                autoPlay
                aria-label="Cámara para escanear código de barras"
              />
              {/* Overlay visual para guiar el escaneo */}
              <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none" aria-hidden="true" />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-32 border-2 border-green-500 rounded-lg pointer-events-none" aria-hidden="true" />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-0.5 bg-green-500/50 pointer-events-none" aria-hidden="true" />
              
              <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
            </div>
            <p className="text-sm text-gray-500 text-center font-medium">
              Ubique el código de barras del libro en el centro del recuadro.
            </p>
          </>
        )}

        <div className="flex justify-end mt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="w-full sm:w-auto font-bold focus:ring-2 focus:ring-emerald-500"
            autoFocus
          >
            <X size={20} className="mr-2" aria-hidden="true" />
            Cerrar Escáner
          </Button>
        </div>
      </div>
    </Modal>
  );
}