"use client";

import { useState } from "react";
import { 
  Handshake, AlertTriangle, BookOpen, BookCheck, Wrench, 
  BarChart3, Users, CheckCircle2, CalendarX, X, Info, Monitor, Laptop, Banknote, Calendar
} from "lucide-react";
import Link from "next/link";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SelectorHibrido } from "@/components/ui/SelectorHibrido";
import { InstallPWA } from "@/components/ui/InstallPWA";
import { toast } from "sonner";
import { librosService } from "@/services/librosService";
import { activosService } from "@/services/activosService";
import { sociosService } from "@/services/sociosService";
import { useRouter } from "next/navigation";
import { darDeBajaLibroAction } from "./actions";

import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/context/AuthContext";

export function DashboardClientWrapper({ 
  resumenInventario, 
  porcentajeDisponibilidad, 
  alertas, 
  librosPopulares, 
  sociosDeudores,
  registrosTaller,
  metricasEquipos
}) {
  const router = useRouter();
  const { user } = useAuth();
  const supabase = createClient();

  const [tallerModal, setTallerModal] = useState({
    isOpen: false,
    activeTab: "todos"
  });
  const [confirmBajaModal, setConfirmBajaModal] = useState({
    isOpen: false,
    itemId: null,
    nombre: "",
    motivo: "",
    detalles: ""
  });
  const [showInfoTaller, setShowInfoTaller] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [socioModal, setSocioModal] = useState({
    isOpen: false,
    socio: null,
    loading: false
  });

  const handleSocioClick = async (socioDeudor) => {
    setSocioModal({ isOpen: true, socio: null, loading: true });
    try {
      const result = await sociosService.buscarSocios(socioDeudor.rut);
      if (result && result.length > 0) {
        // Combinar datos del socio con los datos de deudor (libros atrasados)
        setSocioModal({ isOpen: true, socio: { ...socioDeudor, ...result[0] }, loading: false });
      } else {
        setSocioModal({ isOpen: true, socio: socioDeudor, loading: false });
      }
    } catch (err) {
      setSocioModal({ isOpen: true, socio: socioDeudor, loading: false });
    }
  };

  // INTENCIÓN: Gestionar el reintegro de un recurso al stock (Reparado).
  // POR QUÉ: Invoca la RPC centralizada para asegurar que el stock se sume al disponible y se reste del taller.
  const handleReparar = async (idTaller) => {
    if (!user?.id) {
      toast.error("Error de sesión", { description: "Inicie sesión nuevamente." });
      return;
    }

    const loadingToast = toast.loading("Procesando reingreso al inventario...");
    setIsSubmitting(true);

    try {
      const { error } = await supabase.rpc('procesar_reparacion_exitosa', {
        p_taller_id: idTaller,
        p_procesado_por: user.id
      });

      if (error) throw error;

      toast.success("¡Recurso reparado y reintegrado al stock!", { id: loadingToast });
      setTallerModal(prev => ({ ...prev, isOpen: false }));
      router.refresh(); 
    } catch (err) {
      console.error("Error reparar:", err);
      toast.error("Error al procesar reparación", { 
        id: loadingToast, 
        description: err.message || "Ocurrió un error inesperado." 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // INTENCIÓN: Ejecutar la baja definitiva de un recurso (Merma).
  // POR QUÉ: Invoca la RPC transaccional que reduce stock total, stock taller y registra la auditoría.
  const handleConfirmarBaja = async () => {
    if (!user?.id) {
      toast.error("Error de sesión", { description: "Inicie sesión nuevamente." });
      return;
    }

    if (!confirmBajaModal.motivo) {
      toast.error("Campo obligatorio", { description: "Debe seleccionar un motivo para la baja." });
      return;
    }

    const loadingToast = toast.loading("Procesando baja definitiva...");
    setIsSubmitting(true);

    try {
      const { error } = await supabase.rpc('procesar_baja_taller', {
        p_taller_id: confirmBajaModal.itemId,
        p_procesado_por: user.id,
        p_motivo: confirmBajaModal.motivo,
        p_detalles: confirmBajaModal.detalles
      });

      if (error) throw error;

      toast.success("¡Recurso dado de baja y registrado en auditoría!", { id: loadingToast });
      setConfirmBajaModal({ isOpen: false, itemId: null, nombre: "", motivo: "", detalles: "" });
      setTallerModal(prev => ({ ...prev, isOpen: false }));
      router.refresh(); 
    } catch (err) {
      console.error("Error baja:", err);
      toast.error("Error al procesar baja", { 
        id: loadingToast, 
        description: err.message || "Ocurrió un error inesperado." 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

   // Calcular total de items en mantención unificado por tipo (Deduciendo por ID)
    const cantLibrosTaller = registrosTaller
      .filter(r => !!r.libro_id)
      .reduce((acc, curr) => acc + (curr.cantidad || 1), 0);
      
    const cantEquiposTaller = registrosTaller
      .filter(r => !!r.activo_id)
      .reduce((acc, curr) => acc + (curr.cantidad || 1), 0);
 
    return (
    <div className="flex flex-col gap-10 max-w-[1600px] mx-auto p-4 md:p-0">
      {/* Cabecera Minimalista */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h2 className="text-3xl font-light text-gray-900 tracking-tight">
            Panel de <span className="font-black text-blue-700">Control CRA</span>
          </h2>
          <p className="text-gray-500 text-lg font-medium mt-1">
            Bienvenido/a. Aquí tienes el estado general de la biblioteca.
          </p>
        </div>
        
        {/* Accesos rápidos ocultos en móvil para priorizar el BottomNav. */}
        <div className="hidden md:flex flex-wrap gap-4 items-center">
          <Link href="/agenda" className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-purple-100 group">
            <Calendar size={20} className="group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Agenda PIE</span>
          </Link>
          <Link href="/caja" className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-emerald-100 group">
            <Banknote size={20} className="group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Caja CRA</span>
          </Link>
          <Link href="/prestamos" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-100 group">
            <Handshake size={20} className="group-hover:scale-110 transition-transform" />
            <span>Registrar Préstamo</span>
          </Link>
          <Link href="/inventario" className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-bold transition-all border border-gray-200 shadow-sm group">
            <BookOpen size={20} className="text-blue-600 group-hover:rotate-12 transition-transform" />
            <span>Ver Inventario</span>
          </Link>
        </div>
      </div>

      {/* Componente PWA Install (Aparecerá dinámicamente si el navegador lo permite) */}
      <InstallPWA />

      {/* Tarjetas de Resumen (KPIs) - Libros */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-bold text-gray-800 ml-2">Resumen de Libros</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6 group hover:border-blue-200 transition-colors">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-2xl text-blue-600">
              <BookOpen size={36} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-gray-400 font-light uppercase tracking-[0.2em] text-[10px] mb-1">Total Ejemplares</p>
              <h4 className="text-4xl font-black text-gray-900 leading-none">{resumenInventario.total_ejemplares}</h4>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6 group hover:border-green-200 transition-colors">
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-5 rounded-2xl text-green-600">
              <BookCheck size={36} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-gray-400 font-light uppercase tracking-[0.2em] text-[10px] mb-1">Disponibilidad</p>
              <div className="flex items-baseline gap-2">
                <h4 className="text-4xl font-black text-gray-900 leading-none">{porcentajeDisponibilidad}%</h4>
                <div className={`w-2 h-2 rounded-full ${porcentajeDisponibilidad > 50 ? 'bg-green-500' : 'bg-orange-500'} animate-pulse`}></div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => cantLibrosTaller > 0 && setTallerModal({ isOpen: true, activeTab: "libros" })}
            className={`p-8 rounded-2xl shadow-sm border transition-all flex items-center gap-6 group text-left relative ${
              cantLibrosTaller > 0 
                ? 'bg-white border-orange-100 hover:border-orange-200 hover:shadow-md cursor-pointer' 
                : 'bg-gray-50/50 border-gray-100 opacity-80 cursor-default'
            }`}
          >
            {cantLibrosTaller > 0 && (
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowInfoTaller(true);
                }}
                className="absolute top-4 right-4 p-1 text-orange-400 hover:text-orange-600 transition-colors"
                title="¿Cómo funciona el taller?"
              >
                <Info size={18} />
              </div>
            )}
            <div className={`p-5 rounded-2xl transition-colors ${
              cantLibrosTaller > 0 
                ? 'bg-gradient-to-br from-orange-50 to-orange-100 text-orange-600' 
                : 'bg-gray-100 text-gray-400'
            }`}>
              <Wrench size={36} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-gray-400 font-light uppercase tracking-[0.2em] text-[10px] mb-1">En Mantención</p>
              <div className="flex items-center gap-2">
                <h4 className={`text-4xl font-black leading-none ${
                  cantLibrosTaller > 0 ? 'text-orange-700' : 'text-gray-400'
                }`}>
                  {cantLibrosTaller}
                </h4>
                {cantLibrosTaller > 0 && (
                  <span className="text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-bold animate-bounce">VER</span>
                )}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Tarjetas de Resumen (KPIs) - Equipos */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-bold text-gray-800 ml-2 flex items-center gap-2">
          <Monitor size={20} className="text-blue-600"/> Resumen de Equipos Tecnológicos
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6 group hover:border-blue-200 transition-colors">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-2xl text-blue-600 flex gap-2">
              <Monitor size={36} strokeWidth={1.5} />
              <Laptop size={36} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-gray-400 font-light uppercase tracking-[0.2em] text-[10px] mb-1">Equipos en Uso (Prestados)</p>
              <h4 className="text-4xl font-black text-gray-900 leading-none">{metricasEquipos?.total_equipos_uso || 0}</h4>
            </div>
          </div>

          <button 
            onClick={() => cantEquiposTaller > 0 && setTallerModal({ isOpen: true, activeTab: "equipos" })}
            className={`p-8 rounded-2xl shadow-sm border transition-all flex items-center gap-6 group text-left relative ${
              cantEquiposTaller > 0 
                ? 'bg-white border-amber-100 hover:border-amber-200 hover:shadow-md cursor-pointer' 
                : 'bg-gray-50/50 border-gray-100 opacity-80 cursor-default'
            }`}
          >
            {cantEquiposTaller > 0 && (
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowInfoTaller(true);
                }}
                className="absolute top-4 right-4 p-1 text-amber-400 hover:text-amber-600 transition-colors"
                title="¿Cómo funciona el taller?"
              >
                <Info size={18} />
              </div>
            )}
            <div className={`p-5 rounded-2xl transition-colors ${
              cantEquiposTaller > 0 
                ? 'bg-gradient-to-br from-amber-50 to-amber-100 text-amber-600' 
                : 'bg-gray-100 text-gray-400'
            }`}>
              <Wrench size={36} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-gray-400 font-light uppercase tracking-[0.2em] text-[10px] mb-1">Equipos en Mantención</p>
              <div className="flex items-center gap-2">
                <h4 className={`text-4xl font-black leading-none ${
                  cantEquiposTaller > 0 ? 'text-amber-700' : 'text-gray-400'
                }`}>
                  {cantEquiposTaller}
                </h4>
                {cantEquiposTaller > 0 && (
                  <span className="text-[10px] bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full font-bold animate-bounce">VER</span>
                )}
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="bg-blue-50 p-2 rounded-lg">
                  <Handshake className="text-blue-600" size={24} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Estado de Préstamos</h3>
              </div>
              <Link href="/prestamos" className="hidden md:flex text-blue-600 font-bold hover:text-blue-800 transition-colors text-sm items-center gap-1">
                Ver todos los registros <span>→</span>
              </Link>
            </div>
            
            {alertas.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <BookCheck className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1} />
                <p className="text-gray-400 text-lg">No hay préstamos con alertas pendientes.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {alertas.slice(0, 6).map(alerta => {
                  const esAtrasado = alerta.tipoAlerta === "Atrasado";
                  return (
                    <div 
                      key={alerta.id} 
                      className={`group p-5 bg-white rounded-xl border border-gray-100 border-l-4 transition-all hover:shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                        esAtrasado ? 'border-l-red-500 hover:border-red-100' : 'border-l-orange-500 hover:border-orange-100'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl transition-colors ${
                          esAtrasado ? 'bg-red-50 text-red-500 group-hover:bg-red-100' : 'bg-orange-50 text-orange-500 group-hover:bg-orange-100'
                        }`}>
                          <CalendarX size={24} />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-lg leading-tight">{alerta.socios?.nombre_completo}</p>
                          <p className="text-gray-500 font-medium">{alerta.recursoNombre}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border shadow-sm ${
                          esAtrasado 
                            ? 'bg-red-50 text-red-700 border-red-200' 
                            : 'bg-orange-50 text-orange-700 border-orange-200'
                        }`}>
                          {alerta.tipoAlerta}
                        </span>
                        <div className="text-right hidden sm:block">
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Vencimiento</p>
                          <p className="text-sm font-bold text-gray-700">{alerta.fechaVencimiento.toLocaleDateString('es-CL')}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-10">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-8 border-b border-gray-50 pb-4">
              <BarChart3 className="text-blue-600" size={24} />
              <h3 className="text-xl font-bold text-gray-900 tracking-tight">Top Popularidad</h3>
            </div>
            
            <div className="flex flex-col gap-6">
              {librosPopulares.length === 0 ? (
                <p className="text-center text-gray-400 py-4 italic">Sin datos acumulados.</p>
              ) : (
                librosPopulares.map((libro, index) => {
                  const maxPrestamos = librosPopulares[0].total_prestamos || 1;
                  const widthPct = Math.max((libro.total_prestamos / maxPrestamos) * 100, 5);
                  
                  return (
                    <div key={index} className="flex flex-col gap-2 group">
                      <div className="flex justify-between items-end gap-2">
                        <span className="font-bold text-gray-600 truncate text-sm group-hover:text-blue-700 transition-colors">{libro.titulo}</span>
                        <span className="text-xs font-black text-blue-600 whitespace-nowrap">
                          {libro.total_prestamos}
                        </span>
                      </div>
                      <div className="w-full bg-gray-50 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full transition-all duration-1000 ease-out group-hover:bg-blue-600"
                          style={{ width: `${widthPct}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
            <div className="flex items-center gap-4 mb-8 border-b border-gray-50 pb-4">
              <div className="bg-red-50 p-2 rounded-lg">
                <Users className="text-red-600" size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 tracking-tight">Socios Críticos</h3>
            </div>
            
            <div className="flex flex-col gap-6">
              {sociosDeudores.length === 0 ? (
                <div className="text-center py-8 bg-green-50/50 rounded-2xl border border-green-100">
                  <CheckCircle2 className="mx-auto text-green-500 mb-2" size={32} />
                  <p className="text-green-800 font-bold">¡Sin deudas!</p>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-gray-50">
                  {sociosDeudores.map((socio, index) => {
                    const esCritico = socio.libros_atrasados > 3;
                    return (
                      <button 
                        key={index} 
                        onClick={() => handleSocioClick(socio)}
                        className="py-4 flex items-center justify-between group first:pt-0 last:pb-0 text-left hover:bg-gray-50/50 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className={`font-bold text-lg leading-tight transition-colors ${esCritico ? 'text-red-600' : 'text-gray-900 group-hover:text-blue-700'}`}>
                            {socio.nombre_completo}
                          </span>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                            {socio.tipo}
                          </span>
                        </div>
                        
                        <div className={`flex flex-col items-center justify-center min-w-[56px] px-2 h-[56px] rounded-xl transition-all shadow-sm ${
                          esCritico ? 'bg-red-50 text-red-600 border border-red-100 group-hover:bg-red-100' : 'bg-orange-50 text-orange-600 border border-orange-100 group-hover:bg-orange-100'
                        }`}>
                          <span className="text-2xl font-black leading-none">{socio.libros_atrasados}</span>
                          <span className="text-[9px] font-black uppercase tracking-tighter">
                            {socio.libros_atrasados === 1 ? 'Libro' : 'Libros'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
              
              {/* INTENCIÓN: Ocultar gestión de socios en móvil para limpiar el Dashboard. */}
              <Link href="/socios" className="mt-2 hidden md:block">
                <button className="w-full py-4 bg-gray-900 hover:bg-black text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 group">
                  <span>Gestionar Socios</span>
                  <Users size={16} className="text-gray-400 group-hover:text-white transition-colors" />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Popover/Modal de Taller de Reparación (Unificado con Pestañas) */}
      <Modal
        isOpen={tallerModal.isOpen}
        onClose={() => setTallerModal(prev => ({ ...prev, isOpen: false }))}
        title="Gestión de Taller / Mantención"
      >
        <div className="flex flex-col gap-6">
          {/* Sistema de Navegación por Pestañas (Minimalista) */}
          <div className="flex bg-gray-100 p-1 rounded-xl w-full">
            {[
              { id: "todos", label: "Todos", count: registrosTaller.length },
              { id: "libros", label: "Libros", count: registrosTaller.filter(r => !!r.libro_id).length },
              { id: "equipos", label: "Equipos", count: registrosTaller.filter(r => !!r.activo_id).length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTallerModal(prev => ({ ...prev, activeTab: tab.id }))}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-all ${
                  tallerModal.activeTab === tab.id 
                    ? "bg-white text-blue-700 shadow-sm" 
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                    tallerModal.activeTab === tab.id ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-500"
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-2">
            {registrosTaller.filter(item => {
              if (tallerModal.activeTab === "libros") return !!item.libro_id;
              if (tallerModal.activeTab === "equipos") return !!item.activo_id;
              return true;
            }).length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <Wrench className="mx-auto text-gray-300 mb-3" size={40} strokeWidth={1} />
                <p className="text-gray-500 italic">No hay recursos pendientes en esta categoría.</p>
              </div>
            ) : (
              registrosTaller
                .filter(item => {
                  if (tallerModal.activeTab === "libros") return !!item.libro_id;
                  if (tallerModal.activeTab === "equipos") return !!item.activo_id;
                  return true;
                })
                .map(item => {
                  const nombre = item.libros?.titulo || item.activos?.nombre || "Recurso";
                  const esLibro = !!item.libro_id;
                  const etiquetaTipo = esLibro ? 'LIBRO' : 'EQUIPO';
                  
                  return (
                    <div key={item.id} className="flex flex-col gap-3 p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:border-blue-200 transition-colors group">
                      <div className="flex justify-between items-start">
                        <div className="text-left">
                          <p className="font-bold text-gray-900 text-lg leading-tight group-hover:text-blue-700 transition-colors">{nombre}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              esLibro ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                            }`}>
                              {etiquetaTipo}
                            </span>
                            <p className="text-xs text-gray-400">Ingreso: {new Date(item.fecha_ingreso).toLocaleDateString('es-CL')}</p>
                          </div>
                        </div>
                        {item.cantidad > 1 && (
                          <span className="bg-orange-100 text-orange-700 text-xs font-black px-3 py-1 rounded-full">
                            x{item.cantidad}
                          </span>
                        )}
                      </div>

                      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Estado / Observación</p>
                        <p className="text-sm text-gray-600 italic">"{item.detalle_dano || 'Sin observaciones'}"</p>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button
                          variant="outline"
                          size="md"
                          className="flex-1 border-emerald-200 text-emerald-700 font-bold bg-emerald-50 hover:bg-emerald-100 active:scale-95 transition-all h-12 rounded-xl"
                          onClick={() => handleReparar(item.id)}
                          disabled={isSubmitting}
                        >
                          <CheckCircle2 size={18} className="mr-2" /> Reparado
                        </Button>
                        <Button
                          variant="outline"
                          size="md"
                          className="flex-1 border-red-200 text-red-700 font-bold bg-red-50 hover:bg-red-100 active:scale-95 transition-all h-12 rounded-xl"
                          onClick={() => setConfirmBajaModal({ 
                            isOpen: true, 
                            itemId: item.id, 
                            nombre: nombre,
                            motivo: "",
                            detalles: ""
                          })}
                          disabled={isSubmitting}
                        >
                          <AlertTriangle size={18} className="mr-2" /> Dar de Baja
                        </Button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </Modal>

      {/* Modal de Información del Taller (Educativo) */}
      <Modal
        isOpen={showInfoTaller}
        onClose={() => setShowInfoTaller(false)}
        title="¿Cómo funciona el Taller?"
      >
        <div className="flex flex-col gap-6">
          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg">
              <Wrench size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-blue-900 leading-tight">Módulo de Mantención</h3>
              <p className="text-blue-700 font-medium">Gestión inteligente de recursos dañados.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
              <div className="bg-orange-100 p-2 rounded-lg text-orange-600 mt-1">
                <Handshake size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Origen de los datos</h4>
                <p className="text-sm text-gray-600">Los libros llegan aquí cuando marcas "Unidades dañadas" durante una devolución o préstamo.</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
              <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600 mt-1">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Botón Reparado</h4>
                <p className="text-sm text-gray-600">Al presionar "Reparado", el stock se reintegra automáticamente al inventario disponible para nuevos préstamos.</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
              <div className="bg-red-100 p-2 rounded-lg text-red-600 mt-1">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Dar de Baja</h4>
                <p className="text-sm text-gray-600">Si el daño es irreparable, esta opción elimina permanentemente el ejemplar del inventario total (acción irreversible).</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 text-center font-medium">
              💡 Tip: Mantén el taller al día para que las métricas de disponibilidad sean 100% precisas.
            </p>
          </div>

          <Button 
            className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-100"
            onClick={() => setShowInfoTaller(false)}
          >
            Entendido
          </Button>
        </div>
      </Modal>

      {/* Modal de Información del Socio Crítico */}
      <Modal
        isOpen={socioModal.isOpen}
        onClose={() => setSocioModal({ isOpen: false, socio: null, loading: false })}
        title="Información del Socio"
      >
        {socioModal.loading ? (
          <div className="py-10 flex justify-center items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : socioModal.socio ? (
          <div className="flex flex-col gap-6">
            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 flex flex-col gap-2 text-center items-center">
              <div className="bg-blue-100 p-4 rounded-full mb-2">
                <Users size={32} className="text-blue-600" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 leading-tight">
                {socioModal.socio.nombre_completo}
              </h3>
              <p className="text-gray-500 font-mono font-medium">{socioModal.socio.rut || "RUT no disponible"}</p>
              
              <div className="flex items-center gap-2 mt-2">
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm ${
                  socioModal.socio.tipo === 'Estudiante' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                  socioModal.socio.tipo === 'Profesor' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                  'bg-gray-50 text-gray-700 border-gray-200'
                }`}>
                  {socioModal.socio.tipo || 'Desconocido'}
                </span>
                {(socioModal.socio.curso) && (
                  <span className="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200 shadow-sm">
                    {socioModal.socio.curso}
                  </span>
                )}
              </div>
            </div>

            <div className="bg-red-50 p-5 rounded-xl border border-red-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle size={24} className="text-red-500" />
                <span className="font-bold text-red-900">Libros Atrasados</span>
              </div>
              <span className="text-3xl font-black text-red-600">{socioModal.socio.libros_atrasados || 0}</span>
            </div>

            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" onClick={() => setSocioModal({ isOpen: false, socio: null, loading: false })}>
                Cerrar
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">
            No se pudo cargar la información del socio.
          </div>
        )}
      </Modal>

      {/* Modal de Confirmación de Baja (Con Formulario de Merma) */}
      <Modal
        isOpen={confirmBajaModal.isOpen}
        onClose={() => setConfirmBajaModal({ isOpen: false, itemId: null, nombre: "", motivo: "", detalles: "" })}
        title="Confirmar Baja de Recurso"
      >
        <div className="flex flex-col gap-6">
          <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex items-center gap-4 text-red-700">
            <div className="bg-red-600 p-3 rounded-2xl text-white shadow-lg shrink-0">
              <AlertTriangle size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold leading-tight">¿Estás seguro de dar de baja este recurso?</h3>
              <p className="text-sm font-medium opacity-90 mt-1">Esta acción es irreversible, reduce el stock total y genera un registro de auditoría.</p>
            </div>
          </div>

          <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Recurso seleccionado</p>
            <p className="text-lg font-black text-gray-900 break-words">{confirmBajaModal.nombre}</p>
          </div>

          <div className="flex flex-col gap-4">
            <SelectorHibrido
              id="motivo-baja"
              label="Motivo de la baja"
              required={true}
              options={[
                'Deterioro Completo (Irreparable)', 
                'Pérdida / Extravío', 
                'Obsolescencia Técnica', 
                'Robo / Hurto'
              ]}
              value={confirmBajaModal.motivo}
              onChange={(val) => setConfirmBajaModal(prev => ({ ...prev, motivo: val }))}
              placeholder="Seleccione la razón de la merma..."
            />

            <div className="flex flex-col gap-2">
              <label htmlFor="detalles-baja" className="font-bold text-gray-700 text-lg">
                Detalles / Observaciones <span className="text-red-500">*</span>
              </label>
              <textarea
                id="detalles-baja"
                className="flex min-h-[100px] w-full rounded-md border-2 border-gray-300 bg-white px-4 py-2 text-lg placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-600 focus-visible:border-red-600 disabled:cursor-not-allowed disabled:opacity-50 transition-all resize-none"
                placeholder="Describa el estado actual del daño o justificación..."
                value={confirmBajaModal.detalles}
                onChange={(e) => setConfirmBajaModal(prev => ({ ...prev, detalles: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button 
              variant="secondary" 
              className="flex-1 h-14 font-bold rounded-xl"
              onClick={() => setConfirmBajaModal({ isOpen: false, itemId: null, nombre: "", motivo: "", detalles: "" })}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button 
              className="flex-1 h-14 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-100 disabled:opacity-50"
              onClick={handleConfirmarBaja}
              disabled={isSubmitting || !confirmBajaModal.motivo || !confirmBajaModal.detalles.trim()}
            >
              {isSubmitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                "Confirmar Baja"
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
