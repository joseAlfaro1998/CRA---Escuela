"use client";

import { useEffect, useRef, useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export function ScannerCamara({ isOpen, onClose, onScan }) {
  const videoRef = useRef(null);
  const [error, setError] = useState("");
  const [isDetecting, setIsDetecting] = useState(false);
  const [scannerMode, setScannerMode] = useState("");
  const [hasReader, setHasReader] = useState(false);
  const [isSecure, setIsSecure] = useState(true);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const barcodeDetectorRef = useRef(null);
  const zxingReaderRef = useRef(null);
  const zxingControlsRef = useRef(null);
  const isOpenRef = useRef(false);

  useEffect(() => {
    // Verificación de contexto seguro requerida por la API de mediaDevices
    if (typeof window !== "undefined") {
      setIsSecure(window.isSecureContext);
    }
  }, []);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isSecure) {
      iniciarCamara();
    } else {
      detenerCamara();
    }

    return () => detenerCamara();
  }, [isOpen, isSecure]);

  const normalizeBarcodeValue = (value) => String(value ?? "").replace(/[^0-9Xx]/g, "").toUpperCase();
  const normalizeIsbnFromBarcode = (value) => {
    const raw = normalizeBarcodeValue(value);
    if (!raw) return "";
    if (raw.length === 13) return raw;
    if (raw.length === 12) return `0${raw}`;
    if (raw.length > 13 && (raw.startsWith("978") || raw.startsWith("979"))) return raw.slice(0, 13);
    return raw;
  };

  const iniciarCamara = async () => {
    setError("");
    setIsDetecting(true);
    setScannerMode("");
    setHasReader(false);
    try {
      const stream = await getStreamWithFallback();
      streamRef.current = stream;
      await applyBestEffortVideoConstraints(stream);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const useNative = process.env.NEXT_PUBLIC_USE_NATIVE_BARCODE_DETECTOR === "true";
      const canUseBarcodeDetector = useNative && "BarcodeDetector" in window;

      if (canUseBarcodeDetector) {
        try {
          const supportedFormats =
            typeof window.BarcodeDetector.getSupportedFormats === "function"
              ? await window.BarcodeDetector.getSupportedFormats()
              : ["ean_13", "ean_8", "upc_a", "upc_e"];

          const desired = ["ean_13", "ean_8", "upc_a", "upc_e"];
          const formats = desired.filter((f) => supportedFormats.includes(f));
          if (formats.length > 0) {
            barcodeDetectorRef.current = new window.BarcodeDetector({ formats });
          }
        } catch {
        }
      }

      if (!zxingReaderRef.current) {
        await iniciarZXingReader();
      }

      const hasNative = Boolean(barcodeDetectorRef.current);
      const hasZXing = Boolean(zxingReaderRef.current);
      if (hasNative && hasZXing) setScannerMode("nativo+zxing");
      else if (hasNative) setScannerMode("nativo");
      else if (hasZXing) setScannerMode("zxing");
      else setScannerMode("");
      setHasReader(hasNative || hasZXing);
      if (hasNative || hasZXing) setError("");

      if (zxingReaderRef.current && videoRef.current) {
        await iniciarEscaneoZXing(stream);
      }

      if (barcodeDetectorRef.current) {
        procesarFrames();
      }

      if (!barcodeDetectorRef.current && !zxingReaderRef.current) {
        setError("No se pudo iniciar el lector. Puede ingresar el ISBN manualmente o usar un escáner pistola.");
        setIsDetecting(false);
      }
    } catch (err) {
      console.error("Error al acceder a la cámara:", err);
      setError("No se pudo acceder a la cámara. Verifique los permisos.");
      setIsDetecting(false);
    }
  };

  const getStreamWithFallback = async () => {
    const attempts = [
      {
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30, max: 60 },
        },
      },
      {
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30, max: 60 },
        },
      },
      {
        video: { facingMode: { ideal: "environment" } },
      },
      {
        video: true,
      },
    ];

    let lastErr = null;
    for (const constraints of attempts) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error("No se pudo iniciar la cámara.");
  };

  const applyBestEffortVideoConstraints = async (stream) => {
    try {
      const track = stream?.getVideoTracks?.()?.[0];
      if (!track?.applyConstraints) return;

      const capabilities = track.getCapabilities ? track.getCapabilities() : {};

      const advanced = [];
      if (capabilities.focusMode?.length) advanced.push({ focusMode: "continuous" });
      if (capabilities.exposureMode?.length) advanced.push({ exposureMode: "continuous" });
      if (capabilities.whiteBalanceMode?.length) advanced.push({ whiteBalanceMode: "continuous" });
      if (typeof capabilities.zoom?.max === "number") advanced.push({ zoom: capabilities.zoom.max });

      if (advanced.length > 0) {
        await track.applyConstraints({ advanced });
      }
    } catch {
    }
  };

  const iniciarZXingReader = async () => {
    try {
      let BrowserReader = null;
      try {
        const mod = await import("@zxing/browser");
        BrowserReader = mod.BrowserMultiFormatOneDReader || null;
        if (!BrowserReader) BrowserReader = mod.BrowserMultiFormatReader || null;
      } catch {
        BrowserReader = null;
      }
      const { BarcodeFormat, DecodeHintType } = await import("@zxing/library");
      if (!BrowserReader) {
        zxingReaderRef.current = null;
        return;
      }

      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.EAN_13,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
        BarcodeFormat.EAN_8,
      ]);
      hints.set(DecodeHintType.TRY_HARDER, true);
      hints.set(DecodeHintType.ALSO_INVERTED, true);

      const reader = new BrowserReader(hints, {
        delayBetweenScanAttempts: 50,
        delayBetweenScanSuccess: 500,
        tryPlayVideoTimeout: 10000,
      });
      zxingReaderRef.current = reader;
    } catch (err) {
      console.error("No se pudo iniciar ZXing:", err);
      zxingReaderRef.current = null;
    }
  };

  const iniciarEscaneoZXing = async (stream) => {
    try {
      if (!zxingReaderRef.current || !videoRef.current) {
        return;
      }

      const controls = await zxingReaderRef.current.decodeFromStream(
        stream,
        videoRef.current,
        (result, err) => {
          if (result?.getText) {
            const isbn = normalizeIsbnFromBarcode(result.getText());
            if (isbn) {
              onScan(isbn);
              detenerCamara();
            }
          }

          if (err && err.name && err.name !== "NotFoundException") {
            console.error("Error ZXing:", err);
          }
        }
      );

      zxingControlsRef.current = controls;
    } catch (err) {
      console.error("Error iniciando escaneo ZXing:", err);
    }
  };

  const detenerCamara = () => {
    setIsDetecting(false);
    setScannerMode("");
    setHasReader(false);
    if (zxingControlsRef.current) {
      try {
        zxingControlsRef.current.stop();
      } catch {
      } finally {
        zxingControlsRef.current = null;
      }
    }
    if (streamRef.current) {
      // Detener los tracks estrictamente para no gastar batería
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (zxingReaderRef.current) {
      try {
        zxingReaderRef.current.reset();
      } catch {
      } finally {
        zxingReaderRef.current = null;
      }
    }
    barcodeDetectorRef.current = null;

    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch {
      }
      videoRef.current.srcObject = null;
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
      if (isOpenRef.current) {
        animationFrameRef.current = requestAnimationFrame(scan);
      }
    };
    
    animationFrameRef.current = requestAnimationFrame(scan);
  };

  const detectarCodigo = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (barcodeDetectorRef.current) {
      try {
        const barcodes = await barcodeDetectorRef.current.detect(video);
        if (barcodes.length > 0) {
          const isbn = normalizeIsbnFromBarcode(barcodes[0].rawValue);
          if (isbn) {
            onScan(isbn);
            detenerCamara();
            return;
          }
        }
      } catch (err) {
        console.error("Error en BarcodeDetector nativo:", err);
      }
    }
  };

  const handleClose = () => {
    detenerCamara();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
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
            </div>
            {isDetecting && hasReader ? (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl px-4 py-3 text-sm font-semibold text-center" aria-live="polite">
                Detectando código{scannerMode ? ` (${scannerMode})` : ""}…
              </div>
            ) : null}
            {!hasReader && isSecure ? (
              <div className="bg-amber-50 border border-amber-100 text-amber-900 rounded-xl px-4 py-3 text-sm font-semibold text-center" aria-live="polite">
                Cámara activa, pero no se pudo iniciar el lector.
              </div>
            ) : null}
            <p className="text-sm text-gray-500 text-center font-medium">
              Ubique el código de barras del libro en el centro del recuadro.
            </p>
          </>
        )}

        <div className="flex justify-end mt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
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
