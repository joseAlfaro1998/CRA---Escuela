"use client";

import { useState } from "react";
import { 
  Handshake, AlertTriangle, BookOpen, BookCheck, Wrench, 
  BarChart3, Users, CheckCircle2, CalendarX, X, Info, Monitor, Laptop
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

export function DashboardClientWrapper({ 
  resumenInventario, 
  porcentajeDisponibilidad, 
  alertas, 
  librosPopulares, 
  sociosDeudores,
  librosEnMantencion,
  equiposEnMantencion,
  metricasEquipos
}) {
  const router = useRouter();
  const [showTallerList, setShowTallerList] = useState(false);
  const [showEquiposTallerList, setShowEquiposTallerList] = useState(false);
  const [mantencionModal, setMantencionModal] = useState({
    isOpen: false,
    libro: null,
    cantidadALiberar: 1
  });

  const [bajaLibroModal, setBajaLibroModal] = useState({
    isOpen: false,
    libro: null,
    cantidad: 1,
    motivo: ""
  });

  const [restaurarEquipoModal, setRestaurarEquipoModal] = useState({
    isOpen: false,
    equipo: null
  });

  const [bajaEquipoModal, setBajaEquipoModal] = useState({
    isOpen: false,
    equipo: null,
    motivo: ""
  });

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

  const handleFinalizarMantencion = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading("Procesando alta de mantención...");
    try {
      await librosService.finalizarMantencionLibro(
        mantencionModal.libro.id,
        mantencionModal.cantidadALiberar
      );
      
      toast.success("¡Inventario actualizado!", {
        id: loadingToast,
        description: `${mantencionModal.cantidadALiberar} ${mantencionModal.cantidadALiberar === 1 ? 'ejemplar ha' : 'ejemplares han'} vuelto a estantería.`,
      });
      
      setMantencionModal({ isOpen: false, libro: null, cantidadALiberar: 1 });
      setShowTallerList(false);
      router.refresh(); // Recargar datos del server component
    } catch (error) {
      toast.error("Error al procesar", {
        id: loadingToast,
        description: error.message,
      });
    }
  };

  const handleBajaLibro = async (e) => {
    e.preventDefault();
    if (!bajaLibroModal.libro) return;

    // Validación de seguridad en frontend para evitar excepción del backend
    if (bajaLibroModal.cantidad > (bajaLibroModal.libro.stock_en_reparacion || 0)) {
      toast.error("Cantidad no válida", {
        description: `Solo hay ${bajaLibroModal.libro.stock_en_reparacion} ejemplares disponibles en taller para dar de baja.`
      });
      return;
    }

    const loadingToast = toast.loading("Procesando baja del libro...");
    try {
      await darDeBajaLibroAction(
        bajaLibroModal.libro.id,
        bajaLibroModal.cantidad,
        bajaLibroModal.motivo
      );
      
      toast.success("¡Baja procesada correctamente!", {
        id: loadingToast,
        description: `${bajaLibroModal.cantidad} ${bajaLibroModal.cantidad === 1 ? 'ejemplar dado' : 'ejemplares dados'} de baja.`,
      });
      
      // Limpieza de formulario y cierre de modales
      setBajaLibroModal({ isOpen: false, libro: null, cantidad: 1, motivo: "" });
      setShowTallerList(false);
      
    } catch (error) {
      toast.error("Error al procesar baja", {
        id: loadingToast,
        description: error.message,
      });
    }
  };

  const handleRestaurarEquipo = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading("Restaurando equipo...");
    try {
      await activosService.finalizarMantencionActivo(restaurarEquipoModal.equipo.id);
      
      toast.success("¡Equipo restaurado!", {
        id: loadingToast,
        description: "El equipo ahora está disponible para nuevos préstamos.",
      });
      
      setRestaurarEquipoModal({ isOpen: false, equipo: null });
      setShowEquiposTallerList(false);
      router.refresh();
    } catch (error) {
      toast.error("Error al restaurar equipo", {
        id: loadingToast,
        description: error.message,
      });
    }
  };

  const handleBajaEquipo = async (e) => {
    e.preventDefault();
    if (!bajaEquipoModal.equipo) return;

    const loadingToast = toast.loading("Procesando baja del equipo...");
    try {
      await activosService.darDeBajaActivo(bajaEquipoModal.equipo.id, bajaEquipoModal.motivo);
      
      toast.success("Equipo dado de baja correctamente.", { id: loadingToast });
      
      setBajaEquipoModal({ isOpen: false, equipo: null, motivo: "" });
      setShowEquiposTallerList(false);
      router.refresh();
    } catch (error) {
      toast.error("Error al procesar", {
        id: loadingToast,
        description: error.message,
      });
    }
  };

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
        <div className="hidden md:flex flex-wrap gap-4">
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
            onClick={() => resumenInventario.en_taller > 0 && setShowTallerList(true)}
            className={`p-8 rounded-2xl shadow-sm border transition-all flex items-center gap-6 group text-left ${
              resumenInventario.en_taller > 0 
                ? 'bg-white border-orange-100 hover:border-orange-200 hover:shadow-md cursor-pointer' 
                : 'bg-gray-50/50 border-gray-100 opacity-80 cursor-default'
            }`}
          >
            <div className={`p-5 rounded-2xl transition-colors ${
              resumenInventario.en_taller > 0 
                ? 'bg-gradient-to-br from-orange-50 to-orange-100 text-orange-600' 
                : 'bg-gray-100 text-gray-400'
            }`}>
              <Wrench size={36} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-gray-400 font-light uppercase tracking-[0.2em] text-[10px] mb-1">En Mantención</p>
              <div className="flex items-center gap-2">
                <h4 className={`text-4xl font-black leading-none ${
                  resumenInventario.en_taller > 0 ? 'text-orange-700' : 'text-gray-400'
                }`}>
                  {resumenInventario.en_taller}
                </h4>
                {resumenInventario.en_taller > 0 && (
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
            onClick={() => (metricasEquipos?.total_equipos_mantenimiento || 0) > 0 && setShowEquiposTallerList(true)}
            className={`p-8 rounded-2xl shadow-sm border transition-all flex items-center gap-6 group text-left ${
              (metricasEquipos?.total_equipos_mantenimiento || 0) > 0 
                ? 'bg-white border-amber-100 hover:border-amber-200 hover:shadow-md cursor-pointer' 
                : 'bg-gray-50/50 border-gray-100 opacity-80 cursor-default'
            }`}
          >
            <div className={`p-5 rounded-2xl transition-colors ${
              (metricasEquipos?.total_equipos_mantenimiento || 0) > 0 
                ? 'bg-gradient-to-br from-amber-50 to-amber-100 text-amber-600' 
                : 'bg-gray-100 text-gray-400'
            }`}>
              <Wrench size={36} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-gray-400 font-light uppercase tracking-[0.2em] text-[10px] mb-1">Equipos en Mantención</p>
              <div className="flex items-center gap-2">
                <h4 className={`text-4xl font-black leading-none ${
                  (metricasEquipos?.total_equipos_mantenimiento || 0) > 0 ? 'text-amber-700' : 'text-gray-400'
                }`}>
                  {metricasEquipos?.total_equipos_mantenimiento || 0}
                </h4>
                {(metricasEquipos?.total_equipos_mantenimiento || 0) > 0 && (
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

      {/* Popover/Modal de Libros en Mantención (Dashboard) */}
      <Modal
        isOpen={showTallerList}
        onClose={() => setShowTallerList(false)}
        title="Libros en Mantención"
      >
        <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-2">
          {librosEnMantencion.map(libro => (
            <div key={libro.id} className="flex flex-col gap-2 p-4 bg-amber-50 border border-amber-100 rounded-xl">
              <div className="text-left mb-2">
                <p className="font-bold text-gray-900 text-lg leading-tight">{libro.titulo}</p>
                <p className="text-sm text-amber-600 font-medium">
                  En taller: {libro.stock_en_reparacion} {libro.stock_en_reparacion === 1 ? 'unidad' : 'unidades'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 border-amber-200 text-amber-700 font-bold bg-white hover:bg-amber-100 active:scale-95 transition-all"
                  onClick={() => setMantencionModal({ isOpen: true, libro, cantidadALiberar: libro.stock_en_reparacion })}
                >
                  <Wrench size={16} className="mr-2" /> Reparado
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 border-red-200 text-red-700 font-bold bg-white hover:bg-red-50 active:scale-95 transition-all"
                  onClick={() => setBajaLibroModal({ isOpen: true, libro, cantidad: 1, motivo: "" })}
                >
                  <AlertTriangle size={16} className="mr-2" /> Dar de Baja
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Modal para finalizar mantención */}
      <Modal
        isOpen={mantencionModal.isOpen}
        onClose={() => setMantencionModal({ ...mantencionModal, isOpen: false })}
        title="Finalizar Reparación"
        showCloseButton={false}
      >
        {mantencionModal.libro && (
          <form onSubmit={handleFinalizarMantencion} className="flex flex-col gap-5">
            <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
              <h3 className="text-xl font-bold text-blue-900">{mantencionModal.libro.titulo}</h3>
              <p className="text-blue-700 font-medium mt-1">Ejemplares en taller: <span className="font-black">{mantencionModal.libro.stock_en_reparacion}</span></p>
            </div>

            <div className="flex flex-col gap-3">
              <label htmlFor="cantidadALiberar" className="font-bold text-gray-700 text-lg flex items-center gap-2">
                ¿Cuántos ejemplares están listos?
              </label>
              <Input
                id="cantidadALiberar"
                type="number"
                inputMode="numeric"
                min="1"
                max={mantencionModal.libro.stock_en_reparacion}
                value={mantencionModal.cantidadALiberar}
                onChange={(e) => setMantencionModal({ ...mantencionModal, cantidadALiberar: parseInt(e.target.value) || 0 })}
                onFocus={(e) => e.target.select()}
                required
                className="text-2xl h-16 text-center font-black text-blue-700"
              />
              <p className="text-sm text-gray-400 flex items-start gap-2 italic">
                <Info size={14} className="mt-1 flex-shrink-0" />
                Esta cantidad se restará de 'En Mantención' y se sumará inmediatamente al 'Stock Disponible'.
              </p>
            </div>

            <div className="flex gap-4 mt-6">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setMantencionModal({ ...mantencionModal, isOpen: false })}
                className="flex-1 h-14 rounded-xl font-bold"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 h-14 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg shadow-green-100 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={mantencionModal.cantidadALiberar <= 0 || mantencionModal.cantidadALiberar > mantencionModal.libro.stock_en_reparacion}
              >
                Confirmar Alta
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Crítico de Baja de Libro */}
      <Modal
        isOpen={bajaLibroModal.isOpen}
        onClose={() => setBajaLibroModal({ isOpen: false, libro: null, cantidad: 1, motivo: "" })}
        title="Confirmar Baja de Ejemplares"
        showCloseButton={false}
      >
        {bajaLibroModal.libro && (
          <form onSubmit={handleBajaLibro} className="flex flex-col gap-5">
            <div className="bg-red-50 p-5 rounded-2xl border border-red-200 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <AlertTriangle size={32} className="text-red-600" />
                <h3 className="text-xl font-bold text-red-900 leading-tight">Acción Irreversible</h3>
              </div>
              <p className="text-red-800 font-medium">
                Estás a punto de dar de baja ejemplares del libro <span className="font-black">"{bajaLibroModal.libro.titulo}"</span>.
              </p>
              <p className="text-red-700 text-sm">
                Esta acción eliminará permanentemente los ejemplares del inventario total.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="cantidadBajaLibro" className="font-bold text-gray-700 text-lg">
                  ¿Cuántos ejemplares darás de baja?
                </label>
                <Input
                  id="cantidadBajaLibro"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max={bajaLibroModal.libro.stock_en_reparacion}
                  value={bajaLibroModal.cantidad}
                  onChange={(e) => setBajaLibroModal({ ...bajaLibroModal, cantidad: parseInt(e.target.value) || 1 })}
                  onFocus={(e) => e.target.select()}
                  required
                  className="text-2xl h-16 text-center font-black text-red-700"
                />
                <p className="text-xs text-gray-400">Máximo disponible en taller: {bajaLibroModal.libro.stock_en_reparacion}</p>
              </div>

              <div className="flex flex-col gap-2">
                <SelectorHibrido
                  id="motivoBajaLibro"
                  name="motivoBajaLibro"
                  label="Motivo de la baja"
                  options={[
                    "Daño irreversible (Humedad/Rotura)",
                    "Pérdida / No devuelto",
                    "Desactualización pedagógica"
                  ]}
                  defaultValue={bajaLibroModal.motivo}
                  onChange={(val) => setBajaLibroModal({ ...bajaLibroModal, motivo: val })}
                  required
                  placeholder="Seleccione el motivo"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setBajaLibroModal({ isOpen: false, libro: null, cantidad: 1, motivo: "" })}
                className="flex-1 h-14 rounded-xl font-bold"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 h-14 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-100 disabled:opacity-50"
                disabled={!bajaLibroModal.motivo.trim() || bajaLibroModal.cantidad <= 0 || bajaLibroModal.cantidad > bajaLibroModal.libro.stock_en_reparacion}
              >
                Confirmar Baja
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal de Equipos en Mantención (Dashboard) */}
      <Modal
        isOpen={showEquiposTallerList}
        onClose={() => setShowEquiposTallerList(false)}
        title="Equipos en Mantención"
      >
        <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-2">
          {equiposEnMantencion.map(equipo => (
            <div key={equipo.id} className="flex flex-col gap-2 p-4 bg-amber-50 border border-amber-100 rounded-xl">
              <div className="text-left mb-2">
                <p className="font-bold text-gray-900 text-lg">{equipo.nombre}</p>
                <p className="text-sm text-amber-600 font-medium">
                  Serie: {equipo.numero_serie || "N/A"}
                </p>
              </div>
              <div className="flex gap-2 mt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 border-amber-200 text-amber-700 font-bold bg-white hover:bg-amber-100 active:scale-95 transition-all"
                  onClick={() => setRestaurarEquipoModal({ isOpen: true, equipo })}
                >
                  <Wrench size={16} className="mr-2" /> Restaurar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 border-red-200 text-red-700 font-bold bg-white hover:bg-red-50 active:scale-95 transition-all"
                  onClick={() => setBajaEquipoModal({ isOpen: true, equipo, motivo: "" })}
                >
                  <AlertTriangle size={16} className="mr-2" /> Dar de Baja
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Modal para restaurar equipo */}
      <Modal
        isOpen={restaurarEquipoModal.isOpen}
        onClose={() => setRestaurarEquipoModal({ ...restaurarEquipoModal, isOpen: false })}
        title="Restaurar Equipo"
        showCloseButton={false}
      >
        {restaurarEquipoModal.equipo && (
          <form onSubmit={handleRestaurarEquipo} className="flex flex-col gap-5">
            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
              <h3 className="text-xl font-bold text-amber-900">{restaurarEquipoModal.equipo.nombre}</h3>
              <p className="text-amber-700 font-medium mt-1">Serie: <span className="font-black">{restaurarEquipoModal.equipo.numero_serie || "N/A"}</span></p>
            </div>

            <div className="bg-white p-4 rounded-lg border-2 border-gray-100 flex items-start gap-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <Info className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-gray-700 leading-tight">
                  <span className="font-bold text-blue-800">Confirmación:</span><br />
                  Al restaurar este equipo, su estado cambiará a <span className="font-bold">Disponible</span> y podrá ser prestado inmediatamente.
                </p>
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRestaurarEquipoModal({ ...restaurarEquipoModal, isOpen: false })}
                className="flex-1 h-14 rounded-xl font-bold"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 h-14 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg shadow-green-100"
              >
                Restaurar Equipo
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Crítico de Baja de Equipo */}
      <Modal
        isOpen={bajaEquipoModal.isOpen}
        onClose={() => setBajaEquipoModal({ isOpen: false, equipo: null, motivo: "" })}
        title="Confirmar Baja Definitiva"
        showCloseButton={false}
      >
        {bajaEquipoModal.equipo && (
          <form onSubmit={handleBajaEquipo} className="flex flex-col gap-5">
            <div className="bg-red-50 p-5 rounded-2xl border border-red-200 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <AlertTriangle size={32} className="text-red-600" />
                <h3 className="text-xl font-bold text-red-900 leading-tight">Acción Irreversible</h3>
              </div>
              <p className="text-red-800 font-medium">
                Estás a punto de dar de baja el equipo <span className="font-black">"{bajaEquipoModal.equipo.nombre}"</span> (Serie: {bajaEquipoModal.equipo.numero_serie || 'N/A'}).
              </p>
              <p className="text-red-700 text-sm">
                Esta acción eliminará el equipo de la disponibilidad y no podrá ser prestado ni restaurado en el futuro.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="motivoBajaEquipo" className="font-bold text-gray-700 text-lg">
                Motivo de la baja (Obligatorio)
              </label>
              <Input
                id="motivoBajaEquipo"
                value={bajaEquipoModal.motivo}
                onChange={(e) => setBajaEquipoModal({ ...bajaEquipoModal, motivo: e.target.value })}
                required
                placeholder="Ej. Daño irreparable, pérdida, robo, obsolescencia..."
              />
            </div>

            <div className="flex gap-4 mt-6">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setBajaEquipoModal({ isOpen: false, equipo: null, motivo: "" })}
                className="flex-1 h-14 rounded-xl font-bold"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 h-14 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-100 disabled:opacity-50"
                disabled={!bajaEquipoModal.motivo.trim()}
              >
                Confirmar Baja
              </Button>
            </div>
          </form>
        )}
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
    </div>
  );
}
