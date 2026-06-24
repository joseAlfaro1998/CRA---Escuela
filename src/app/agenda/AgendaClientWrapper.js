"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { registrarUsoEspacioAction, finalizarActividadAction } from "./actions";
import { Calendar, Clock, User, CheckCircle2, BookOpen, Users, Sparkles, Loader2, LogOut, Search, Check, SlidersHorizontal, FileSpreadsheet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { sociosService } from "@/services/sociosService";
import { normalizeString } from "@/utils/helpers";
import { CURSOS_MARTA_BRUNET } from "@/utils/constants";
import { createClient } from "@/utils/supabase/client";
import * as XLSX from "xlsx";

// INTENCIÓN: Componente cliente para gestionar la Agenda/Uso de Espacio del CRA.
// POR QUÉ: Implementa un formulario interactivo simplificado que automatiza la captura de tiempos
// para alinearse con el flujo de consumo manual (iniciar actividad -> finalizar manual).
export default function AgendaClientWrapper({ ocupacionActiva }) {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [finishingId, setFinishingId] = useState(null);
  const [profesores, setProfesores] = useState([]);

  // Filtrar solo las actividades que corresponden a HOY para mostrar en el cronograma
  const ocupacionHoy = useMemo(() => {
    const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
    return (ocupacionActiva || []).filter(item => item.fecha_actividad === hoy);
  }, [ocupacionActiva]);

  // LÓGICA DE AUTO-LIMPIEZA (Cleanup):
  // Si hay actividades de días anteriores que quedaron "activas", las finalizamos automáticamente.
  useEffect(() => {
    const autoFinalizarStaleActivities = async () => {
      const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
      const staleActivities = (ocupacionActiva || []).filter(item => item.fecha_actividad < hoy && item.estado === 'activo');

      if (staleActivities.length > 0) {
        console.log(`Detectadas ${staleActivities.length} actividades estancadas de días anteriores. Finalizando...`);
        
        for (const activity of staleActivities) {
          try {
            // Finalizamos con una hora genérica de cierre (ej. 18:00) para no distorsionar métricas
            const supabase = createClient();
            await supabase
              .from('uso_espacio')
              .update({ 
                estado: 'finalizado', 
                hora_fin_real: '18:00:00',
                detalle_cierre: 'Finalizado automáticamente por el sistema al cierre del día.'
              })
              .eq('id', activity.id);
          } catch (err) {
            console.error("Error en auto-finalización:", err);
          }
        }
        // Refrescar para limpiar la lista interna
        router.refresh();
      }
    };

    autoFinalizarStaleActivities();
  }, [ocupacionActiva, router]);

  const exportarAgendaHoy = async () => {
    setExporting(true);
    const loadingToast = toast.loading("Generando bitácora de agenda diaria...");
    
    try {
      const supabase = createClient();
      const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });

      const { data: agendamientos, error } = await supabase
        .from('uso_espacio')
        .select('*')
        .eq('fecha_actividad', hoy)
        .order('hora_inicio', { ascending: true });

      if (error) throw error;

      if (!agendamientos || agendamientos.length === 0) {
        toast.info("No hay reservas programadas para hoy.", { id: loadingToast });
        return;
      }

      // Preparar datos para Excel
      const cabeceras = ["Fecha", "Hora Inicio", "Hora Fin", "Profesor a Cargo", "Curso / Nivel", "Actividad / Motivo"];
      const ws_data = agendamientos.map(a => [
        a.fecha_actividad,
        a.hora_inicio?.substring(0, 5) || "",
        a.hora_fin_real?.substring(0, 5) || (a.estado === 'activo' ? 'En curso' : ""),
        a.profesor || "",
        a.curso || "",
        a.tipo_uso + (a.es_pie ? " (PIE)" : "")
      ]);

      const final_data = [cabeceras, ...ws_data];
      const ws = XLSX.utils.aoa_to_sheet(final_data);
      
      ws['!cols'] = [
        { wch: 12 }, // Fecha
        { wch: 12 }, // Inicio
        { wch: 12 }, // Fin
        { wch: 25 }, // Profesor
        { wch: 20 }, // Curso
        { wch: 30 }  // Actividad
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Agenda Diaria");

      const nombreArchivo = `Agenda_Diaria_${hoy}.xlsx`;
      XLSX.writeFile(wb, nombreArchivo);
      
      toast.success("Agenda exportada con éxito", { id: loadingToast });
    } catch (error) {
      console.error("Error al exportar agenda:", error);
      toast.error("No se pudo generar el reporte.", { id: loadingToast });
    } finally {
      setExporting(false);
    }
  };
  const [isProfesorComboboxOpen, setIsProfesorComboboxOpen] = useState(false);
  const [profesorSearch, setProfesorSearch] = useState("");
  
  // Obtenemos la hora actual pre-poblada para el input de inicio
  const getHoraActual = () => new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });

  const [formData, setFormData] = useState({
    profesor: "",
    curso: "",
    hora_inicio: getHoraActual(),
    tipo_uso: "Evaluación PIE",
    es_pie: true
  });

  useEffect(() => {
    const cargarProfesores = async () => {
      try {
        const data = await sociosService.obtenerSocios();
        // Filtrar solo profesores
        const profes = (data || []).filter(s => String(s.tipo || "").toLowerCase() === 'profesor');
        setProfesores(profes);
      } catch (error) {
        console.error("Error al cargar profesores:", error);
      }
    };
    cargarProfesores();
  }, []);

  const profesoresFiltrados = useMemo(() => {
    const term = normalizeString(profesorSearch);
    return profesores.filter(p => 
      normalizeString(p.nombre_completo).includes(term) || 
      normalizeString(p.curso || "").includes(term)
    );
  }, [profesores, profesorSearch]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === "tipo_uso") {
      setFormData(prev => ({
        ...prev,
        [name]: value,
        es_pie: value === "Evaluación PIE" ? true : prev.es_pie
      }));
      return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setLoading(true);
    const loadingToast = toast.loading("Registrando reserva...");
    
    try {
      // INTENCIÓN: Automatizar inyección de fecha y estado al enviar.
      // POR QUÉ: Simplifica la UI eliminando campos redundantes para la encargada.
      const payload = {
        ...formData,
        fecha_actividad: new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' }),
        estado: 'activo'
        // 'hora_fin' ha sido removida por ser obsoleta; el cierre se registra en 'hora_fin_real'.
      };

      await registrarUsoEspacioAction(payload);
      toast.success("Reserva registrada con éxito", { id: loadingToast });
      
      // Reiniciar formulario manteniendo estado y hora fresca
      setFormData({ 
        profesor: "", 
        curso: "", 
        hora_inicio: getHoraActual(),
        tipo_uso: "Evaluación PIE",
        es_pie: true
      });
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Error al registrar reserva", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  // INTENCIÓN: Marcar una actividad como finalizada manualmente.
  // POR QUÉ: Permite que las tarjetas no desaparezcan por hora estática, sino cuando la encargada lo decida.
  const handleFinalizar = async (id) => {
    setFinishingId(id);
    const loadingToast = toast.loading("Finalizando actividad...");
    
    try {
      await finalizarActividadAction(id);
      toast.success("Actividad finalizada", { id: loadingToast });
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Error al finalizar actividad", { id: loadingToast });
    } finally {
      setFinishingId(null);
    }
  };

  // Formatear hora de "HH:MM:SS" a "HH:MM"
  const formatTime = (timeString) => {
    if (!timeString) return "";
    return timeString.substring(0, 5);
  };

  return (
    <div className="flex flex-col md:grid md:grid-cols-12 gap-6">
      
      {/* SECCIÓN IZQUIERDA: Formulario de Reserva (Colspan 5 en desktop) */}
      <div className="md:col-span-5 lg:col-span-4">
        <div className="bg-white shadow-sm border border-zinc-200 rounded-xl p-5 sticky top-24">
          <h2 className="text-xl font-bold text-zinc-800 mb-5 flex items-center gap-2">
            <Calendar className="text-purple-600" />
            Nueva Reserva
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="tipo_uso" className="block text-sm font-medium text-zinc-700 mb-1">
                Tipo de Actividad
              </label>
              <select
                id="tipo_uso"
                name="tipo_uso"
                value={formData.tipo_uso}
                onChange={handleChange}
                className="w-full text-zinc-900 bg-white border border-zinc-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                disabled={loading}
              >
                <option value="Clase">Clase General</option>
                <option value="Evaluación PIE">Evaluación PIE</option>
                <option value="Taller">Taller / Actividad</option>
                <option value="Reunión">Reunión</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label htmlFor="hora_inicio" className="block text-sm font-medium text-zinc-700 mb-1">
                  Hora Inicio
                </label>
                <input
                  type="time"
                  id="hora_inicio"
                  name="hora_inicio"
                  value={formData.hora_inicio}
                  onChange={handleChange}
                  className="w-full text-zinc-900 bg-white border border-zinc-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                  required
                  disabled={loading}
                />
              </div>
              
              <div className={`mt-6 p-2 rounded-lg border transition-colors flex items-center justify-between cursor-pointer h-[46px]
                ${formData.es_pie ? 'bg-purple-50 border-purple-200' : 'bg-zinc-50 border-zinc-200'}
              `}>
                <span className={`text-xs font-bold uppercase tracking-tight ${formData.es_pie ? 'text-purple-800' : 'text-zinc-600'}`}>
                  PIE
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="es_pie"
                    className="sr-only peer" 
                    checked={formData.es_pie}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <div className="w-9 h-5 bg-zinc-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="profesor" className="text-sm font-bold text-zinc-700">
                Profesor / Especialista
              </label>
              <div className="relative">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setIsProfesorComboboxOpen(!isProfesorComboboxOpen)}
                  className="w-full h-11 flex items-center justify-between px-4 bg-white border border-zinc-300 rounded-lg text-left transition-all focus:ring-2 focus:ring-purple-500 outline-none disabled:opacity-50"
                >
                  <span className={`truncate ${!formData.profesor ? 'text-zinc-400' : 'text-zinc-900 font-medium'}`}>
                    {formData.profesor || "Nombre del docente..."}
                  </span>
                  <User size={16} className="text-zinc-400" />
                </button>

                {isProfesorComboboxOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-zinc-200 rounded-xl shadow-xl z-[60] animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
                    <div className="p-3 border-b border-zinc-100 bg-zinc-50/50">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                        <input
                          autoFocus
                          type="text"
                          placeholder="Buscar por nombre o depto..."
                          className="w-full pl-9 pr-4 py-2 bg-white border border-zinc-200 rounded-md text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                          value={profesorSearch}
                          onChange={(e) => setProfesorSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto p-1">
                      {profesoresFiltrados.length === 0 ? (
                        <div className="p-4 text-center text-sm text-zinc-500 italic">No se encontraron profesores.</div>
                      ) : (
                        profesoresFiltrados.map((profe) => {
                          const isSelected = formData.profesor === profe.nombre_completo;
                          return (
                            <button
                              key={profe.id}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, profesor: profe.nombre_completo });
                                setIsProfesorComboboxOpen(false);
                                setProfesorSearch("");
                              }}
                              className={`w-full flex flex-col p-3 text-left rounded-lg transition-colors mb-0.5 ${
                                isSelected ? 'bg-purple-50 text-purple-800' : 'hover:bg-zinc-50'
                              }`}
                            >
                              <span className="font-bold text-sm leading-tight">{profe.nombre_completo}</span>
                              <span className="text-[10px] text-zinc-500 font-medium mt-0.5">
                                {profe.curso || "Sin Departamento"}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="curso" className="text-sm font-bold text-zinc-700">
                Curso / Nivel
              </label>
              <select
                id="curso"
                name="curso"
                disabled={loading}
                className="w-full h-11 px-4 bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:ring-2 focus:ring-purple-500 outline-none transition-all appearance-none cursor-pointer disabled:opacity-50"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundPosition: 'right 1rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.25rem' }}
                value={formData.curso}
                onChange={handleChange}
                required
              >
                <option value="" disabled className="text-zinc-400">Seleccionar curso...</option>
                {CURSOS_MARTA_BRUNET.map(curso => (
                  <option key={curso} value={curso}>{curso}</option>
                ))}
                <option value="Otro / General">Otro / General</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !user}
              className="w-full bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-bold py-3.5 px-4 rounded-lg transition-colors flex justify-center items-center gap-2 mt-2 shadow-md shadow-purple-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={20} />
                  Agendar Espacio
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* SECCIÓN DERECHA: Cronograma (Colspan 7 en desktop) */}
      <div className="md:col-span-7 lg:col-span-8 space-y-4 pb-24 md:pb-0">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xl font-bold text-zinc-800 flex items-center gap-2">
            <Clock className="text-purple-600" />
            Cronograma de Hoy
          </h3>
          <button
            onClick={exportarAgendaHoy}
            disabled={exporting || loading}
            className="min-h-[40px] text-sm font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm hover:bg-emerald-100 transition-colors disabled:opacity-50"
          >
            {exporting ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />}
            Descargar Agenda del Día
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ocupacionHoy && ocupacionHoy.length > 0 ? (
            ocupacionHoy.map((item, index) => (
              <div 
                key={item.id || index}
                className={`bg-white shadow-sm border rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden transition-all hover:shadow-md
                  ${item.es_pie ? 'border-purple-200' : 'border-zinc-200'}
                `}
              >
                {/* Indicador lateral de color */}
                <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${item.es_pie ? 'bg-purple-500' : 'bg-blue-500'}`}></div>
                
                <div className="flex justify-between items-start pl-2">
                  <div className="flex items-center gap-2 text-zinc-900 font-bold text-lg">
                    <Clock size={18} className="text-zinc-400" />
                    {formatTime(item.hora_inicio)}
                    <span className="text-zinc-400 font-normal mx-1">→</span>
                    <span className="text-blue-600 animate-pulse">En curso</span>
                  </div>
                  
                  {/* Badge PIE destacado */}
                  {item.es_pie && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                      <Sparkles size={12} />
                      PIE
                    </span>
                  )}
                </div>

                <div className="pl-2 space-y-1">
                  <p className="text-zinc-800 font-medium flex items-center gap-2">
                    <BookOpen size={16} className="text-zinc-400" />
                    {item.tipo_uso}
                  </p>
                  <p className="text-zinc-600 text-sm flex items-center gap-2">
                    <User size={16} className="text-zinc-400" />
                    {item.profesor}
                  </p>
                  <p className="text-zinc-600 text-sm flex items-center gap-2">
                    <Users size={16} className="text-zinc-400" />
                    {item.curso}
                  </p>
                </div>

                {/* Botón Finalizar Actividad */}
                <div className="mt-2 pt-3 border-t border-zinc-100 flex justify-end">
                  <button
                    onClick={() => handleFinalizar(item.id)}
                    disabled={finishingId === item.id}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-zinc-100 text-zinc-700 hover:bg-zinc-200 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {finishingId === item.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <LogOut size={16} />
                    )}
                    Finalizar
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-white shadow-sm border border-zinc-200 rounded-xl p-10 flex flex-col items-center justify-center text-center text-zinc-500 gap-3">
              <Calendar size={48} className="text-zinc-300" />
              <p className="text-lg font-medium text-zinc-600">No hay actividades registradas hoy.</p>
              <p className="text-sm">La sala CRA está disponible.</p>
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
}
