"use client";

import { useState } from "react";
import { toast } from "sonner";
import { registrarTransaccionAction } from "./actions";
import { Banknote, Printer, Copy, FileText, CheckCircle2, Loader2, FileSpreadsheet, FileDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/utils/supabase/client";
import { parseCajaDetalle } from "@/utils/caja";
import * as XLSX from "xlsx";

// INTENCIÓN: Componente cliente ligero (Mobile-First) para la Caja CRA.
// POR QUÉ: Minimizar carga en dispositivos antiguos, usando inputs estándar y Tailwind.
// Se enfoca en usabilidad rápida (botones grandes, campos numéricos con inputMode).
export default function CajaClientWrapper({ resumenDiario }) {
  const FILAS_PLANTILLA = 30;
  const COLUMNAS_PLANTILLA = [
    { key: "fecha", label: "FECHA", width: 26 },
    { key: "nombre", label: "NOMBRE Y APELLIDO", width: 56 },
    { key: "curso", label: "CURSO", width: 28 },
    { key: "insumo", label: "INSUMO", width: 36 },
    { key: "cantidad", label: "CANTIDAD", width: 26 },
  ];

  const authContext = useAuth();
  const user = authContext?.user;

  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [printingTemplate, setPrintingTemplate] = useState(false);
  const [formData, setFormData] = useState({
    concepto: "Venta Insumo",
    nombre: "",
    curso: "",
    monto: "",
    cantidad: 1,
    detalle: ""
  });

  const construirFilasPlantilla = (transacciones = []) => {
    const filasConDatos = transacciones.slice(0, FILAS_PLANTILLA).map((t) => ({
      fecha: t.fecha || "",
      nombre: t.nombre || "",
      curso: t.curso || "",
      insumo: t.insumo || "",
      cantidad: t.cantidad || "",
    }));

    while (filasConDatos.length < FILAS_PLANTILLA) {
      filasConDatos.push({
        fecha: "",
        nombre: "",
        curso: "",
        insumo: "",
        cantidad: "",
      });
    }

    return filasConDatos;
  };

  const getFechaPlantilla = () => {
    const ahora = new Date();
    return ahora.toLocaleDateString("es-CL");
  };

  const getNombreArchivoPlantilla = () => {
    const fecha = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Santiago",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return `Plantilla_Caja_CRA_${fecha}.pdf`;
  };

  const getPlantillaHtml = (transacciones = []) => {
    const filas = construirFilasPlantilla(transacciones);
    const encabezados = COLUMNAS_PLANTILLA.map(
      (col) => `
        <th style="width:${col.width}mm;">
          ${col.label}
        </th>
      `
    ).join("");
    const bodyRows = filas
      .map(
        (fila) => `
          <tr>
            <td>${fila.fecha || ""}</td>
            <td>${fila.nombre || ""}</td>
            <td>${fila.curso || ""}</td>
            <td>${fila.insumo || ""}</td>
            <td>${fila.cantidad || ""}</td>
          </tr>
        `
      )
      .join("");

    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <title>Registro Caja CRA</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          * {
            box-sizing: border-box;
          }
          body {
            margin: 0;
            font-family: Arial, Helvetica, sans-serif;
            color: #334155;
            background: #ffffff;
          }
          .sheet {
            width: 100%;
            min-height: calc(297mm - 20mm);
          }
          .header {
            display: flex;
            align-items: flex-start;
            gap: 4mm;
            margin-bottom: 4mm;
          }
          .logo {
            width: 9mm;
            height: 9mm;
            border: 1px solid #94a3b8;
            border-radius: 50%;
            flex-shrink: 0;
          }
          .header-text {
            flex: 1;
          }
          .title {
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.02em;
            margin-bottom: 2mm;
            text-decoration: underline;
          }
          .top-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 11px;
            color: #475569;
          }
          .date-line {
            min-width: 48mm;
            border-bottom: 1px solid #94a3b8;
            padding-bottom: 2mm;
            text-align: right;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
          }
          th, td {
            border: 1px solid #cbd5e1;
          }
          th {
            height: 9mm;
            font-size: 10px;
            font-weight: 700;
            color: #475569;
            text-align: center;
            vertical-align: middle;
            padding: 1mm 2mm;
            white-space: nowrap;
          }
          td {
            height: 7.6mm;
            font-size: 10px;
            padding: 1.5mm 2mm;
            vertical-align: middle;
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="header">
            <div class="logo" aria-hidden="true"></div>
            <div class="header-text">
              <div class="title">REGISTRO DE VENTAS DE CARTULINAS Y OTROS INSUMOS CRA</div>
            <div class="top-meta">
                <span></span>
                <span class="date-line">Fecha: ${getFechaPlantilla()}</span>
            </div>
            </div>
          </div>
            <table aria-label="Registro de ventas de cartulinas y otros insumos CRA">
              <thead>
                <tr>${encabezados}</tr>
              </thead>
              <tbody>
                ${bodyRows}
              </tbody>
            </table>
        </div>
      </body>
      </html>
    `;
  };

  const obtenerTransaccionesDelDia = async () => {
    const supabase = createClient();

    const ahora = new Date();
    const opcionesTZ = { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit" };
    const fechaChileStr = ahora.toLocaleDateString("en-CA", opcionesTZ);
    const inicioDiaChile = new Date(`${fechaChileStr}T00:00:00-04:00`);
    const finDiaChile = new Date(`${fechaChileStr}T23:59:59-04:00`);

    const { data: transacciones, error } = await supabase
      .from("transacciones_caja")
      .select("created_at, concepto, detalle, cantidad, monto")
      .gte("created_at", inicioDiaChile.toISOString())
      .lte("created_at", finDiaChile.toISOString())
      .order("created_at", { ascending: true });

    if (error) throw error;

    return {
      fechaChileStr,
      transacciones: (transacciones || []).map((t) => {
        const meta = parseCajaDetalle(t.detalle);
        return {
          ...t,
          nombre: meta.nombre || "",
          curso: meta.curso || "",
          detalleLimpio: meta.detalle || "",
          fechaHora: new Date(t.created_at).toLocaleString("es-CL"),
          fecha: new Date(t.created_at).toLocaleDateString("es-CL"),
          insumo: meta.detalle || t.concepto || "",
        };
      }),
    };
  };

  const exportarCierreDia = async () => {
    setExporting(true);
    const loadingToast = toast.loading("Generando reporte de cierre diario...");
    
    try {
      const { fechaChileStr, transacciones } = await obtenerTransaccionesDelDia();

      if (!transacciones || transacciones.length === 0) {
        toast.info("No hay transacciones registradas hoy para exportar.", { id: loadingToast });
        return;
      }

      // Preparar datos para Excel
      const cabeceras = ["Fecha/Hora", "Nombre", "Curso", "Categoría", "Descripción", "Unidades", "Monto ($)"];
      const ws_data = transacciones.map(t => [
        t.fechaHora,
        t.nombre || "—",
        t.curso || "—",
        t.concepto || "",
        t.detalleLimpio || "—",
        t.cantidad || 0,
        t.monto || 0
      ]);

      const final_data = [cabeceras, ...ws_data];
      const ws = XLSX.utils.aoa_to_sheet(final_data);
      
      // Estilo básico (ancho de columnas)
      ws['!cols'] = [
        { wch: 20 }, // Fecha
        { wch: 28 }, // Nombre
        { wch: 14 }, // Curso
        { wch: 15 }, // Categoría
        { wch: 30 }, // Descripción
        { wch: 10 }, // Unidades
        { wch: 12 }  // Monto
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Cierre Diario");

      const nombreArchivo = `Cierre_Caja_${fechaChileStr}.xlsx`;
      XLSX.writeFile(wb, nombreArchivo);
      
      toast.success("Cierre diario exportado con éxito", { id: loadingToast });
    } catch (error) {
      console.error("Error al exportar cierre diario:", error);
      toast.error("No se pudo generar el reporte.", { id: loadingToast });
    } finally {
      setExporting(false);
    }
  };

  const exportarPlantillaPdf = async () => {
    setExportingPdf(true);
    const loadingToast = toast.loading("Generando plantilla PDF...");

    try {
      const { transacciones } = await obtenerTransaccionesDelDia();
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginX = 10;
      const marginY = 10;
      const headerBlockHeight = 14;
      const tableX = marginX;
      const tableY = marginY + headerBlockHeight;
      const tableWidth = pageWidth - marginX * 2;
      const tableHeight = pageHeight - tableY - marginY;
      const headerHeight = 9;
      const rowHeight = (tableHeight - headerHeight) / FILAS_PLANTILLA;
      const filas = construirFilasPlantilla(transacciones);

      doc.setTextColor(51, 65, 85);
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.2);

      doc.circle(marginX + 4.5, marginY + 4.5, 3.8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("REGISTRO DE VENTAS DE CARTULINAS Y OTROS INSUMOS CRA", marginX + 10, marginY + 5);
      doc.line(marginX + 10, marginY + 5.8, pageWidth - marginX, marginY + 5.8);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Fecha: ${getFechaPlantilla()}`, pageWidth - marginX, marginY + 5, { align: "right" });

      doc.rect(tableX, tableY, tableWidth, tableHeight);

      let cursorX = tableX;
      COLUMNAS_PLANTILLA.forEach((col, index) => {
        if (index > 0) {
          doc.line(cursorX, tableY, cursorX, tableY + tableHeight);
        }

        const centerX = cursorX + col.width / 2;
        const centerY = tableY + headerHeight / 2;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text(col.label, centerX, centerY + 1, { align: "center" });

        cursorX += col.width;
      });

      doc.line(tableX, tableY + headerHeight, tableX + tableWidth, tableY + headerHeight);
      for (let i = 1; i < FILAS_PLANTILLA; i += 1) {
        const y = tableY + headerHeight + rowHeight * i;
        doc.line(tableX, y, tableX + tableWidth, y);
      }

      filas.forEach((fila, index) => {
        const y = tableY + headerHeight + rowHeight * index + rowHeight / 2 + 1;
        let textX = tableX + 1.8;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(String(fila.fecha || ""), textX, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[0].width;
        doc.text(String(fila.nombre || ""), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[1].width;
        doc.text(String(fila.curso || ""), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[2].width;
        doc.text(String(fila.insumo || ""), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[3].width;
        doc.text(String(fila.cantidad || ""), textX + COLUMNAS_PLANTILLA[4].width / 2, y, {
          baseline: "middle",
          align: "center",
        });
      });

      doc.save(getNombreArchivoPlantilla());
      toast.success("Plantilla PDF generada con éxito.", { id: loadingToast });
    } catch (error) {
      console.error("Error al generar plantilla PDF:", error);
      toast.error("No se pudo generar la plantilla PDF.", { id: loadingToast });
    } finally {
      setExportingPdf(false);
    }
  };

  const imprimirPlantilla = () => {
    setPrintingTemplate(true);
    const loadingToast = toast.loading("Preparando impresión...");

    obtenerTransaccionesDelDia()
      .then(({ transacciones }) => {
        const iframe = document.createElement("iframe");
        iframe.style.position = "fixed";
        iframe.style.right = "0";
        iframe.style.bottom = "0";
        iframe.style.width = "0";
        iframe.style.height = "0";
        iframe.style.border = "0";
        iframe.setAttribute("aria-hidden", "true");
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document;
        if (!doc || !iframe.contentWindow) {
          throw new Error("No se pudo preparar la impresión.");
        }

        doc.open();
        doc.write(getPlantillaHtml(transacciones));
        doc.close();

        const cleanup = () => {
          iframe.remove();
          setPrintingTemplate(false);
        };

        setTimeout(() => {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
          toast.success("Se abrió el dialogo de impresión.", { id: loadingToast });
          setTimeout(cleanup, 1500);
        }, 300);
      })
      .catch((error) => {
        console.error("Error al imprimir plantilla:", error);
        toast.error("No se pudo preparar la impresión.", { id: loadingToast });
        setPrintingTemplate(false);
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!String(formData.nombre || "").trim()) {
      toast.error("Ingrese el nombre del socio");
      return;
    }
    if (!formData.monto || formData.monto <= 0) {
      toast.error("Ingrese un monto válido");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading("Registrando transacción...");
    
    try {
      await registrarTransaccionAction({
        concepto: formData.concepto,
        nombre: formData.nombre,
        curso: formData.curso,
        monto: parseInt(formData.monto, 10),
        cantidad: parseInt(formData.cantidad, 10),
        detalle: formData.detalle
      });

      toast.success("Transacción registrada con éxito", { id: loadingToast });
      
      // Forzar refresco de datos en el Server Component
      window.location.reload();
      
      // Reiniciar formulario manteniendo el concepto
      setFormData(prev => ({ ...prev, nombre: "", curso: "", monto: "", cantidad: 1, detalle: "" }));
    } catch (error) {
      toast.error(error.message || "Error al registrar", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Mapear iconos para el resumen
  const getIcon = (concepto) => {
    if (concepto.includes("Impresiones")) return <Printer className="text-blue-500" size={24} />;
    if (concepto.includes("Fotocopias")) return <Copy className="text-blue-500" size={24} />;
    return <FileText className="text-blue-500" size={24} />;
  };

  // Asegurar que siempre se muestren los 3 conceptos, aunque la RPC no retorne alguno por ser 0
  const conceptosBase = ["Venta Insumo", "Impresiones", "Fotocopias"];
  
  // INTENCIÓN: Construir el resumen completo asegurando que todos los conceptos base existan.
  // POR QUÉ: Evita que la UI muestre espacios vacíos si un concepto no tiene ventas hoy.
  // Se normaliza la búsqueda (trim y minúsculas) para evitar fallos por discrepancias menores.
  const resumenCompleto = conceptosBase.map(base => {
    const dataEncontrada = resumenDiario?.find(item => 
      item.concepto?.trim().toLowerCase() === base.trim().toLowerCase()
    );
    return {
      concepto: base,
      total_monto: dataEncontrada ? Number(dataEncontrada.total_monto) : 0
    };
  });

  return (
    <div className="flex flex-col md:grid md:grid-cols-3 gap-6">
      {/* Sección Izquierda: Formulario (2 columnas en desktop) */}
      <div className="md:col-span-2">
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-4 sm:p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Banknote className="text-blue-600" />
            Nueva Transacción
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="concepto" className="block text-sm font-medium text-slate-700 mb-1">
                Concepto
              </label>
              <select
                id="concepto"
                name="concepto"
                value={formData.concepto}
                onChange={handleChange}
                className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                disabled={loading}
              >
                <option value="Venta Insumo">Venta Insumo</option>
                <option value="Impresiones">Impresiones</option>
                <option value="Fotocopias">Fotocopias</option>
              </select>
            </div>

            <div>
              <label htmlFor="nombre" className="block text-sm font-medium text-slate-700 mb-1">
                Nombre
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder='Ej: "Juan Perez"'
                className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="curso" className="block text-sm font-medium text-slate-700 mb-1">
                Curso
              </label>
              <input
                type="text"
                id="curso"
                name="curso"
                value={formData.curso}
                onChange={handleChange}
                placeholder='Ej: "4to B"'
                className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="monto" className="block text-sm font-medium text-slate-700 mb-1">
                  Monto Total ($)
                </label>
                <input
                  type="number"
                  id="monto"
                  name="monto"
                  value={formData.monto}
                  onChange={handleChange}
                  inputMode="numeric"
                  placeholder="Ej: 500"
                  className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  required
                  min="1"
                  disabled={loading}
                />
              </div>
              
              <div>
                <label htmlFor="cantidad" className="block text-sm font-medium text-slate-700 mb-1">
                  Cantidad
                </label>
                <input
                  type="number"
                  id="cantidad"
                  name="cantidad"
                  value={formData.cantidad}
                  onChange={handleChange}
                  inputMode="numeric"
                  className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  required
                  min="1"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="detalle" className="block text-sm font-medium text-slate-700 mb-1">
                Detalle (Opcional)
              </label>
              <input
                type="text"
                id="detalle"
                name="detalle"
                value={formData.detalle}
                onChange={handleChange}
                placeholder='Ej: "3 Cartulinas"'
                className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !user}
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium py-3 px-4 rounded-lg transition-colors flex justify-center items-center gap-2 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Procesando...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={20} />
                  Registrar Ingreso
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Sección Derecha: Resumen Diario (1 columna en desktop, apilado en mobile) */}
      <div className="md:col-span-1 space-y-4">
        <div className="flex items-center justify-between px-1 mb-2">
          <h3 className="text-lg font-bold text-slate-800">Resumen de Hoy</h3>
          <button
            onClick={exportarCierreDia}
            disabled={exporting || loading}
            className="min-h-[40px] text-sm font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm hover:bg-emerald-100 transition-colors disabled:opacity-50"
          >
            {exporting ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />}
            Exportar Cierre
          </button>
        </div>
        
        {resumenCompleto.map((item, index) => (
          <div 
            key={index}
            className="bg-white shadow-sm border border-slate-200 rounded-xl p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 p-2 rounded-lg">
                {getIcon(item.concepto)}
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium">Total {item.concepto}</p>
                <p className="text-slate-900 text-xl font-bold">
                  ${item.total_monto.toLocaleString("es-CL")}
                </p>
              </div>
            </div>
          </div>
        ))}
        
        {/* Total General */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mt-4">
          <p className="text-sm text-blue-700 font-medium mb-1">Balance Total Diario</p>
          <p className="text-blue-900 text-3xl font-black">
            ${resumenCompleto.reduce((acc, curr) => acc + curr.total_monto, 0).toLocaleString("es-CL")}
          </p>
        </div>

        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-4">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">PDF / Imprimir</h3>
              <p className="text-sm text-slate-500 mt-1">
                Descarga o imprime la plantilla del registro fisico que usa actualmente la bibliotecaria.
              </p>
            </div>
            <div className="bg-amber-50 text-amber-700 rounded-lg px-3 py-1 text-xs font-bold border border-amber-200">
              Plantilla
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={exportarPlantillaPdf}
              disabled={exportingPdf || printingTemplate || loading}
              className="min-h-[44px] text-sm font-bold bg-red-50 text-red-700 border border-red-200 px-4 py-3 rounded-lg flex items-center justify-center gap-2 shadow-sm hover:bg-red-100 transition-colors disabled:opacity-50"
            >
              {exportingPdf ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
              Descargar PDF
            </button>

            <button
              type="button"
              onClick={imprimirPlantilla}
              disabled={printingTemplate || exportingPdf || loading}
              className="min-h-[44px] text-sm font-bold bg-slate-50 text-slate-700 border border-slate-200 px-4 py-3 rounded-lg flex items-center justify-center gap-2 shadow-sm hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              {printingTemplate ? <Loader2 size={16} className="animate-spin" /> : <Printer size={16} />}
              Imprimir Plantilla
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
