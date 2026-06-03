"use client";

import { useState } from "react";
import { toast } from "sonner";
import { registrarTransaccionAction } from "./actions";
import { Banknote, Printer, Copy, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// INTENCIÓN: Componente cliente ligero (Mobile-First) para la Caja CRA.
// POR QUÉ: Minimizar carga en dispositivos antiguos, usando inputs estándar y Tailwind.
// Se enfoca en usabilidad rápida (botones grandes, campos numéricos con inputMode).
export default function CajaClientWrapper({ resumenDiario }) {
  const authContext = useAuth();
  const user = authContext?.user;

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    concepto: "Venta Insumo",
    monto: "",
    cantidad: 1,
    detalle: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.monto || formData.monto <= 0) {
      toast.error("Ingrese un monto válido");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading("Registrando transacción...");
    
    try {
      await registrarTransaccionAction({
        concepto: formData.concepto,
        monto: parseInt(formData.monto, 10),
        cantidad: parseInt(formData.cantidad, 10),
        detalle: formData.detalle
      });

      toast.success("Transacción registrada con éxito", { id: loadingToast });
      
      // Forzar refresco de datos en el Server Component
      window.location.reload();
      
      // Reiniciar formulario manteniendo el concepto
      setFormData(prev => ({ ...prev, monto: "", cantidad: 1, detalle: "" }));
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
        <h3 className="text-lg font-bold text-slate-800 mb-2 px-1">Resumen de Hoy</h3>
        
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
      </div>
    </div>
  );
}
