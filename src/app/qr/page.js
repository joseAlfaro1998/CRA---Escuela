"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";

export default function QrPage() {
  // QR DE ACCESO (Estudiantes): esta página genera un QR que redirige al /login.
  // Uso esperado: imprimir/pegar el QR para que los estudiantes escaneen y abran el login rápidamente.
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const url = useMemo(() => {
    if (!origin) return "";
    return `${origin}/login`;
  }, [origin]);

  const qrImageUrl = useMemo(() => {
    if (!url) return "";
    return `https://api.qrserver.com/v1/create-qr-code/?size=320x320&bgcolor=ffffff&color=000000&format=png&data=${encodeURIComponent(
      url
    )}`;
  }, [url]);

  const handleCopy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado.");
    } catch (e) {
      toast.error("No se pudo copiar el enlace.", { description: e?.message });
    }
  };

  const handleDownload = async () => {
    if (!qrImageUrl) return;
    try {
      const res = await fetch(qrImageUrl);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = "qr-cra-escuela.png";
      a.click();

      URL.revokeObjectURL(objectUrl);
    } catch (e) {
      toast.error("No se pudo descargar el PNG.", { description: e?.message });
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-3">
        <h2 className="text-3xl font-bold text-gray-900">Código QR de acceso</h2>
        <p className="text-gray-600 text-lg">
          Escanea este QR desde un celular para abrir el enlace configurado.
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="w-full md:w-auto flex flex-col items-center gap-3">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              {qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt="Código QR"
                  className="w-72 h-72"
                  width={288}
                  height={288}
                />
              ) : (
                <div className="w-72 h-72 bg-gray-100 animate-pulse rounded-lg" />
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleCopy} variant="secondary" size="md">
                Copiar enlace
              </Button>
              <Button onClick={handleDownload} variant="secondary" size="md">
                Descargar PNG
              </Button>
              <Button onClick={() => window.print()} variant="secondary" size="md">
                Imprimir
              </Button>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-sm text-gray-500 mb-1">URL codificada</p>
              <p className="font-mono text-sm break-all text-gray-900">{url || "—"}</p>
            </div>

            <div className="text-sm text-gray-600">
              Si estás en localhost, este QR apuntará a localhost y solo funcionará en el
              mismo computador. Para estudiantes, úsalo cuando la app esté desplegada en un
              dominio accesible (ej: HTTPS).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
