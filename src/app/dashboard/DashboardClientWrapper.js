"use client";

import { useState } from "react";
import { 
  Handshake, AlertTriangle, BookOpen, BookCheck, Wrench, 
  BarChart3, Users, CheckCircle2, CalendarX, X, Info 
} from "lucide-react";
import Link from "next/link";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { InstallPWA } from "@/components/ui/InstallPWA";
import { toast } from "sonner";
import { librosService } from "@/services/librosService";
import { useRouter } from "next/navigation";

export function DashboardClientWrapper({ 
  resumenInventario, 
  porcentajeDisponibilidad, 
  alertas, 
  librosPopulares, 
  sociosDeudores,
  librosEnMantencion
}) {
  const router = useRouter();
  const [showTallerList, setShowTallerList] = useState(false);
  const [mantencionModal, setMantencionModal] = useState({
    isOpen: false,
    libro: null,
    cantidadALiberar: 1
  });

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

      {/* Tarjetas de Resumen (KPIs) */}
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
              <Link href="/prestamos" className="text-blue-600 font-bold hover:text-blue-800 transition-colors text-sm flex items-center gap-1">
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
                          <p className="text-gray-500 font-medium">{alerta.libros?.titulo}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border ${
                          esAtrasado 
                            ? 'bg-red-50 text-red-700 border-red-100' 
                            : 'bg-orange-50 text-orange-700 border-orange-100'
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
                      <div key={index} className="py-4 flex items-center justify-between group first:pt-0 last:pb-0">
                        <div className="flex flex-col gap-0.5">
                          <span className={`font-bold text-lg leading-tight transition-colors ${esCritico ? 'text-red-600' : 'text-gray-900 group-hover:text-blue-700'}`}>
                            {socio.nombre_completo}
                          </span>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                            {socio.tipo}
                          </span>
                        </div>
                        
                        <div className={`flex flex-col items-center justify-center min-w-[56px] px-2 h-[56px] rounded-xl transition-all shadow-sm ${
                          esCritico ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-orange-50 text-orange-600 border border-orange-100'
                        }`}>
                          <span className="text-2xl font-black leading-none">{socio.libros_atrasados}</span>
                          <span className="text-[9px] font-black uppercase tracking-tighter">
                            {socio.libros_atrasados === 1 ? 'Libro' : 'Libros'}
                          </span>
                        </div>
                      </div>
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
            <button
              key={libro.id}
              onClick={() => setMantencionModal({ isOpen: true, libro, cantidadALiberar: libro.stock_en_reparacion })}
              className="flex items-center justify-between p-4 bg-orange-50 border border-orange-100 rounded-xl hover:bg-orange-100 transition-colors group"
            >
              <div className="text-left">
                <p className="font-bold text-gray-900">{libro.titulo}</p>
                <p className="text-xs text-orange-600 font-medium">
                  En taller: {libro.stock_en_reparacion} {libro.stock_en_reparacion === 1 ? 'unidad' : 'unidades'}
                </p>
              </div>
              <Wrench size={18} className="text-orange-400 group-hover:scale-110 transition-transform" />
            </button>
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
                min="1"
                max={mantencionModal.libro.stock_en_reparacion}
                value={mantencionModal.cantidadALiberar}
                onChange={(e) => setMantencionModal({ ...mantencionModal, cantidadALiberar: parseInt(e.target.value) || 0 })}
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
    </div>
  );
}
