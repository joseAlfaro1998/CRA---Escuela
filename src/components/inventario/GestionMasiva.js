"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import * as XLSX from "xlsx";
import { useAuth } from "@/context/AuthContext";
import { AlertTriangle, Book, Hash, MessageSquare } from "lucide-react";

// INTENCIÓN: Componente para la gestión masiva de inventario (carga y descarga).
// POR QUÉ: Permite a los bibliotecarios y administradores actualizar el stock rápidamente
// mediante archivos Excel/CSV, optimizando el tiempo de ingreso de datos.
export default function GestionMasiva() {
  const [isUploading, setIsUploading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [reporte, setReporte] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("");
  const { user } = useAuth();
  const supabase = createClient();

  // INTENCIÓN: Exportar el inventario real de libros con las cabeceras exactas de la encargada.
  // PORQUÉ: Permite tener un respaldo actualizado y una plantilla viva con datos reales.
  // Genera un nombre de archivo dinámico basado en la fecha actual (DD-MM-YYYY).
  const exportarInventario = async () => {
    setIsExporting(true);
    const loadingToast = toast.loading("Consultando base de datos y generando archivo...");

    try {
      // 1. Consulta de Datos en Tiempo Real
      const { data: libros, error } = await supabase
        .from('libros')
        .select('titulo, isbn, stock_total, autor, editorial, materia')
        .order('titulo', { ascending: true });

      if (error) throw error;

      // 2. Mapeo Bidireccional Exacto a las Cabeceras de la Encargada
      let ws_data = [];
      const cabeceras = ["Titulo", "ISBN:", "N° copias", "Autor", "Editorial", "Materia"];

      if (libros && libros.length > 0) {
        ws_data = libros.map(libro => [
          libro.titulo || "",
          libro.isbn || "",
          libro.stock_total || 0,
          libro.autor || "",
          libro.editorial || "",
          libro.materia || ""
        ]);
      } else {
        // 4. Comportamiento si la Base de Datos está Vacía (Fila de ejemplo)
        ws_data = [
          ["El Lugar sin Límites", "9789563252934", 3, "José Donoso", "Contemporánea", "Novela"]
        ];
      }

      // Unir cabeceras con datos
      const final_data = [cabeceras, ...ws_data];

      const ws = XLSX.utils.aoa_to_sheet(final_data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Inventario");

      // 3. Nombre de Archivo Dinámico con Fecha Actual
      const fechaActual = new Date().toLocaleDateString('es-CL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).replace(/\//g, '-');

      const nombreArchivo = `Inventario_biblioteca_${fechaActual}.xlsx`;

      XLSX.writeFile(wb, nombreArchivo);
      toast.success("Archivo generado exitosamente", { id: loadingToast });
    } catch (err) {
      console.error("Error al exportar:", err);
      toast.error("Error al exportar el inventario", { 
        id: loadingToast, 
        description: err.message 
      });
    } finally {
      setIsExporting(false);
    }
  };

  // INTENCIÓN: Leer el archivo cargado y delegar el procesamiento masivo a la RPC de Supabase.
  // POR QUÉ: Alivia la carga del cliente y asegura una sincronización atómica y rápida en el servidor.
  const procesarArchivo = async (file) => {
    if (!file || isUploading) return;
    setSelectedFileName(String(file?.name ?? ""));
    setIsUploading(true);
    setReporte(null);
    const loadingToast = toast.loading("Enviando datos al servidor para sincronización...");

    try {
      const name = String(file.name || "").toLowerCase();
      const isCsv = name.endsWith(".csv") || file.type === "text/csv";
      const wb = isCsv
        ? XLSX.read(await file.text(), { type: "string" })
        : XLSX.read(await file.arrayBuffer(), { type: "array" });

      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws, { defval: "" });

      if (!data || data.length === 0) {
        throw new Error("El archivo está vacío o no tiene el formato correcto.");
      }

      let perfilId = user?.id;
      if (!perfilId) {
        const { data: auth } = await supabase.auth.getSession();
        perfilId = auth?.session?.user?.id;
      }

      const { data: rpcData, error: rpcError } = await supabase.rpc("importar_libros_masivo", {
        p_libros_json: data,
        p_perfil_id: perfilId,
      });

      if (rpcError) throw rpcError;

      setReporte(rpcData);
      toast.success("Sincronización masiva finalizada exitosamente", { id: loadingToast });
    } catch (err) {
      console.error("Error en procesamiento masivo:", err);
      toast.error("Error al procesar el archivo.", {
        id: loadingToast,
        description: err?.message || "No se pudo procesar el archivo.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await procesarArchivo(file);
    e.target.value = null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Exportar Inventario Actual</h3>
          <p className="text-sm text-slate-500 mt-1">Descarga el inventario real de la base de datos en formato Excel.</p>
        </div>
        <button
          type="button"
          onClick={exportarInventario}
          disabled={isExporting}
          className={`bg-slate-900 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-slate-800 transition-colors shadow-sm whitespace-nowrap flex items-center gap-2 ${isExporting ? 'opacity-70 cursor-not-allowed' : ''}`}
        >
          {isExporting ? (
            <>
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Generando archivo...
            </>
          ) : (
            'Descargar Plantilla Inventario'
          )}
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Cargar Archivo</h3>
        
        <label
          className={`block border-dashed border-2 rounded-xl p-6 text-center cursor-pointer transition-colors ${
            isUploading
              ? "bg-slate-50 opacity-70 cursor-not-allowed border-slate-300"
              : dragActive
              ? "bg-slate-50 border-slate-500"
              : "border-slate-300 hover:bg-slate-50 hover:border-slate-400"
          }`}
          onDragEnter={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isUploading) setDragActive(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isUploading) setDragActive(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDragActive(false);
          }}
          onDrop={async (e) => {
            e.preventDefault();
            e.stopPropagation();
            setDragActive(false);
            const file = e.dataTransfer?.files?.[0];
            if (file) await procesarArchivo(file);
          }}
        >
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <span className="text-sm font-medium text-slate-700">
              {isUploading
                ? "Guardando registros en la base de datos..."
                : selectedFileName
                ? `Archivo seleccionado: ${selectedFileName}`
                : "Haz clic para seleccionar o arrastra un archivo CSV/Excel"}
            </span>
            <span className="text-xs text-slate-500">Solo archivos .csv o .xlsx</span>
          </div>
          <input
            type="file"
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            className="hidden"
            onChange={handleFileUpload}
            disabled={isUploading}
          />
        </label>
      </div>

      {reporte && (
        <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Resumen de Carga Masiva
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border border-emerald-100 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-emerald-600">{reporte.insertados || 0}</span>
              <span className="text-sm font-medium text-slate-600 mt-1">Nuevos Insertados</span>
            </div>
            <div className="bg-white p-4 rounded-lg border border-emerald-100 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-blue-600">{reporte.actualizados || 0}</span>
              <span className="text-sm font-medium text-slate-600 mt-1">Stock Actualizado</span>
            </div>
            <div className="bg-white p-4 rounded-lg border border-emerald-100 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-amber-600">{reporte.omitidos || 0}</span>
              <span className="text-sm font-medium text-slate-600 mt-1">Omitidos/Con Alerta</span>
            </div>
          </div>

          {/* Sección de Alertas de Consistencia */}
          {reporte.alertas && reporte.alertas.length > 0 && (
            <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="bg-amber-100 px-4 py-3 flex items-center gap-2 border-b border-amber-200">
                <AlertTriangle size={20} className="text-amber-700" />
                <h4 className="font-bold text-amber-900">Alertas de Consistencia de Inventario</h4>
              </div>
              <div className="p-0 overflow-x-auto">
                <table className="min-w-full divide-y divide-amber-200">
                  <thead className="bg-amber-50/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-[10px] font-black text-amber-800 uppercase tracking-widest">
                        <div className="flex items-center gap-1.5">
                          <Book size={12} /> Libro
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-[10px] font-black text-amber-800 uppercase tracking-widest">
                        <div className="flex items-center gap-1.5">
                          <Hash size={12} /> ISBN
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-[10px] font-black text-amber-800 uppercase tracking-widest">
                        <div className="flex items-center gap-1.5">
                          <MessageSquare size={12} /> Motivo de Omisión
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white/50 divide-y divide-amber-100">
                    {reporte.alertas.map((alerta, idx) => (
                      <tr key={idx} className="hover:bg-amber-50/80 transition-colors">
                        <td className="px-4 py-3 text-sm font-bold text-slate-800">{alerta.libro}</td>
                        <td className="px-4 py-3 text-sm font-mono text-slate-500">{alerta.isbn}</td>
                        <td className="px-4 py-3 text-sm text-amber-700 italic font-medium">
                          {alerta.error}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="bg-amber-100/50 px-4 py-2 text-[10px] text-amber-800 font-bold border-t border-amber-200">
                ⚠️ Estos registros no fueron procesados para proteger la integridad de los préstamos vigentes.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
