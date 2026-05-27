"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, CalendarDays, Handshake, CheckCircle, Eye, Clock, FileText, Monitor, BookOpen, SlidersHorizontal, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { SelectorHibrido } from "@/components/ui/SelectorHibrido";
import { useAuth } from "@/context/AuthContext";
import { prestamosService } from "@/services/prestamosService";
import { librosService } from "@/services/librosService";
import { activosService } from "@/services/activosService";
import { sociosService } from "@/services/sociosService";
import { normalizeString, formatRut } from "@/utils/helpers";
import { devolverPrestamoAction, devolverActivoAction } from "./actions";

// INTENCIÓN: Vista de Préstamos para realizar transacciones y ver libros prestados.
// POR QUÉ: Es el corazón del sistema. Priorizamos feedback visual claro al tener éxito 
// y pre-calculamos fechas para evitar trabajo mental a la encargada.

export default function PrestamosPage() {
  const { user, loading: authLoading } = useAuth();
  const [prestamos, setPrestamos] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [libros, setLibros] = useState([]);
  const [activos, setActivos] = useState([]);
  const [socios, setSocios] = useState([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroTipoRecurso, setFiltroTipoRecurso] = useState("Todos"); // "Todos", "Libros", "Equipos"
  const [filtroTipoSocio, setFiltroTipoSocio] = useState("Todos"); // "Todos", "Profesor", "Estudiante"
  const [isSocioFilterOpen, setIsSocioFilterOpen] = useState(false);
  const socioFilterRef = useRef(null);

  const [devolucionModal, setDevolucionModal] = useState({
    isOpen: false,
    prestamoId: null,
    libroId: null,
    observaciones: "",
    libroTitulo: "",
    socioNombre: "",
    cantidad: 1,
    presentaDanos: false,
    cantidadDanada: 0
  });

  const [detalleModal, setDetalleModal] = useState({
    isOpen: false,
    registro: null
  });

  // Calcular fecha de devolución sugerida (7 días después por defecto)
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0); // Normalizar hoy para comparaciones precisas
  
  const sugerenciaDevolucion = new Date(hoy);
  sugerenciaDevolucion.setDate(sugerenciaDevolucion.getDate() + 7);

  const [formData, setFormData] = useState({ 
    tipo_recurso: "Libro", // 'Libro' o 'Equipo'
    libro_id: "", 
    activo_id: "",
    socio_id: "", 
    fecha_devolucion_estimada: sugerenciaDevolucion.toISOString().split('T')[0],
    cantidad: 1,
    observaciones: ""
  });

  useEffect(() => {
    if (!authLoading && user) {
      cargarDatos();
    }
  }, [authLoading, user]);

  // Si el modal se cierra, también cerramos el menú de filtro de socios.
  useEffect(() => {
    if (!isModalOpen) {
      setIsSocioFilterOpen(false);
    }
  }, [isModalOpen]);

  // Cierra el menú de filtro cuando se hace click fuera del botón/menú.
  useEffect(() => {
    if (!isSocioFilterOpen) return;

    const onPointerDown = (e) => {
      const el = socioFilterRef.current;
      if (!el) return;
      if (el.contains(e.target)) return;
      setIsSocioFilterOpen(false);
    };

    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [isSocioFilterOpen]);

  // Lista de socios filtrada por tipo y ordenada alfabéticamente (para buscar más rápido).
  const sociosFiltradosOrdenados = useMemo(() => {
    const term = String(filtroTipoSocio || "").trim().toLowerCase();
    const collator = new Intl.Collator("es", { sensitivity: "base", numeric: true });

    const filtered = (socios || []).filter((s) => {
      const tipo = String(s?.tipo ?? "").trim().toLowerCase();
      if (!term || term === "todos") return true;
      return tipo === term;
    });

    return filtered.sort((a, b) => {
      const an = String(a?.nombre_completo ?? "").trim();
      const bn = String(b?.nombre_completo ?? "").trim();
      if (an && bn) return collator.compare(an, bn);
      if (an) return -1;
      if (bn) return 1;
      return collator.compare(String(a?.rut ?? ""), String(b?.rut ?? ""));
    });
  }, [socios, filtroTipoSocio]);

  // Ajusta el texto del placeholder para dejar claro qué filtro está activo.
  const socioPlaceholder = useMemo(() => {
    if (filtroTipoSocio === "Profesor") return "-- Buscar y seleccionar socio (Profesores) --";
    if (filtroTipoSocio === "Estudiante") return "-- Buscar y seleccionar socio (Alumnos) --";
    return "-- Buscar y seleccionar socio --";
  }, [filtroTipoSocio]);

  // Si el usuario cambia el filtro y el socio seleccionado ya no calza, limpiamos la selección.
  useEffect(() => {
    if (!formData?.socio_id) return;
    const exists = sociosFiltradosOrdenados.some((s) => String(s?.id ?? "") === String(formData.socio_id));
    if (!exists) {
      setFormData((prev) => ({ ...prev, socio_id: "" }));
    }
  }, [filtroTipoSocio, sociosFiltradosOrdenados]);

  const cargarDatos = async () => {
    setIsLoading(true);
    try {
      const [prestamosData, librosData, activosData, sociosData, historialData] = await Promise.all([
        prestamosService.obtenerPrestamosActivos(),
        librosService.obtenerLibros(),
        activosService.obtenerActivos(),
        sociosService.obtenerSocios(),
        prestamosService.obtenerHistorialDetallado()
      ]);
      setPrestamos(prestamosData || []);
      setHistorial(historialData || []);
      setLibros(librosData || []);
      setActivos(activosData || []);
      setSocios(sociosData || []);
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const loadingToast = toast.loading("Registrando préstamo...");
    
    try {
      if (formData.tipo_recurso === "Libro") {
        await prestamosService.registrarPrestamo({
          libro_id: formData.libro_id,
          socio_id: formData.socio_id,
          fecha_devolucion_estimada: formData.fecha_devolucion_estimada,
          cantidad: formData.cantidad
        });
      } else {
        await prestamosService.prestarActivo(
          formData.activo_id,
          formData.socio_id,
          formData.fecha_devolucion_estimada,
          formData.observaciones
        );
      }
      
      toast.success("¡Préstamo registrado con éxito!", {
        id: loadingToast,
        description: formData.tipo_recurso === "Libro" 
          ? "El libro ha sido asignado al socio correctamente."
          : "El equipo ha sido prestado exitosamente.",
      });
      
      // Limpiar formulario y cerrar modal
      setIsModalOpen(false);
      setFormData({ 
        tipo_recurso: "Libro",
        libro_id: "", 
        activo_id: "",
        socio_id: "", 
        fecha_devolucion_estimada: sugerenciaDevolucion.toISOString().split('T')[0],
        cantidad: 1,
        observaciones: ""
      });
      
      // Recargar datos para actualizar stock y lista de préstamos
      await cargarDatos();
      
    } catch (error) {
      toast.error("Error al registrar", {
        id: loadingToast,
        description: error.message || "Ocurrió un error inesperado.",
      });
    }
  };

  const handleDevolucionClick = (prestamo) => {
    setDevolucionModal({
      isOpen: true,
      prestamoId: prestamo.id,
      libroId: prestamo.libro_id,
      activoId: prestamo.activo_id,
      esEquipo: !!prestamo.activo_id,
      observaciones: "",
      libroTitulo: prestamo.libros?.titulo || prestamo.activos?.nombre || "Recurso",
      socioNombre: prestamo.socios?.nombre_completo || "Socio",
      cantidad: prestamo.cantidad || 1,
      presentaDanos: false,
      cantidadDanada: 0
    });
  };

  const confirmarDevolucion = async (e) => {
    e.preventDefault();

    // Validación: Si presenta daños, las observaciones son obligatorias
    if (devolucionModal.presentaDanos && !devolucionModal.observaciones.trim()) {
      toast.error("Campo obligatorio", {
        description: "Por favor, detalle los daños en las observaciones.",
      });
      return;
    }

    // Validación: Cantidad dañada no puede ser superior a la prestada
    if (!devolucionModal.esEquipo && devolucionModal.presentaDanos && (devolucionModal.cantidadDanada > devolucionModal.cantidad || devolucionModal.cantidadDanada <= 0)) {
      toast.error("Cantidad inválida", {
        description: `La cantidad dañada debe ser entre 1 y ${devolucionModal.cantidad}.`,
      });
      return;
    }

    const loadingToast = toast.loading("Procesando devolución...");
    
    try {
      if (devolucionModal.esEquipo) {
        const estadoFinal = devolucionModal.presentaDanos ? "En Mantención" : "Disponible";
        await devolverActivoAction(
          devolucionModal.prestamoId,
          devolucionModal.activoId,
          estadoFinal
        );
        
        toast.success(`¡Recepción exitosa!`, {
          id: loadingToast,
          description: devolucionModal.presentaDanos 
            ? "El equipo ha sido enviado a mantención."
            : "El equipo está disponible nuevamente.",
        });
      } else {
        await devolverPrestamoAction(
          devolucionModal.prestamoId, 
          devolucionModal.libroId, 
          devolucionModal.observaciones,
          devolucionModal.presentaDanos,
          devolucionModal.cantidadDanada
        );
        
        toast.success(`¡Recepción exitosa!`, {
          id: loadingToast,
          description: devolucionModal.presentaDanos 
            ? `Se han reintegrado ${devolucionModal.cantidad - devolucionModal.cantidadDanada} ejemplares y ${devolucionModal.cantidadDanada} han pasado a mantención.`
            : `Se han reintegrado ${devolucionModal.cantidad} ${devolucionModal.cantidad === 1 ? 'ejemplar' : 'ejemplares'} al inventario correctamente.`,
        });
      }
      
      setDevolucionModal({ isOpen: false, prestamoId: null, libroId: null, activoId: null, esEquipo: false, observaciones: "", libroTitulo: "", socioNombre: "", presentaDanos: false, cantidadDanada: 0 });
      await cargarDatos();
    } catch (error) {
      toast.error("Error al devolver", {
        id: loadingToast,
        description: error.message,
      });
    }
  };

  const abrirDetalleHistorial = (registro) => {
    // INTENCIÓN: Buscar información adicional del socio si no viene en el registro (ej: curso)
    // POR QUÉ: La vista de la BD no incluye el curso del socio, pero lo necesitamos en el modal.
    let cursoExtra = null;
    if (!registro.socio_curso && !registro.curso && !registro.curso_socio && registro.socio_rut) {
      const socioEncontrado = socios.find(s => s.rut === registro.socio_rut);
      if (socioEncontrado) {
        cursoExtra = socioEncontrado.curso;
      }
    }

    setDetalleModal({
      isOpen: true,
      registro: {
        ...registro,
        curso_extra_encontrado: cursoExtra
      }
    });
  };

  // Encontrar el libro seleccionado para validar si tiene stock
  const libroSeleccionado = libros.find(l => l.id === formData.libro_id);
  const sinStock = libroSeleccionado && libroSeleccionado.stock_disponible <= 0;
  const stockInsuficiente = libroSeleccionado && formData.cantidad > libroSeleccionado.stock_disponible;

  // Filtrar préstamos y historial según el buscador
  const term = normalizeString(searchTerm);

  const prestamosFiltrados = prestamos.filter(p => {
    // Ya no mostramos devueltos en la vista de vigentes
    if (p.estado === 'Devuelto') return false;
    
    // Filtro por tipo de recurso (Híbrido para vigentes)
    if (filtroTipoRecurso === "Libros" && !p.libro_id) return false;
    if (filtroTipoRecurso === "Equipos" && !p.activo_id) return false;
    
    if (!term) return true;
    const libroMatches = normalizeString(p.libros?.titulo || "").includes(term);
    const activoMatches = normalizeString(p.activos?.nombre || "").includes(term);
    const socioMatches = normalizeString(p.socios?.nombre_completo || "").includes(term);
    return libroMatches || activoMatches || socioMatches;
  });

  const historialFiltrado = historial.filter(h => {
    // Filtro por tipo de recurso usando la nueva columna tipo_item
    if (filtroTipoRecurso === "Libros" && h.tipo_item !== 'Libro') return false;
    if (filtroTipoRecurso === "Equipos" && h.tipo_item !== 'Equipo') return false;

    if (!term) return true;
    const itemMatches = normalizeString(h.item_nombre || "").includes(term);
    const socioMatches = normalizeString(h.socio || "").includes(term);
    return itemMatches || socioMatches;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Handshake className="text-blue-700" size={32} aria-hidden="true" />
              Módulo de Préstamos
            </h2>
            <p className="text-gray-600 text-lg mt-1">
              Registra nuevos préstamos y gestiona devoluciones.
            </p>
          </div>
          
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto shadow-md bg-blue-700 hover:bg-blue-800"
            aria-haspopup="dialog"
          >
            <Handshake className="mr-2" size={24} aria-hidden="true" />
            Nuevo Préstamo
          </Button>
        </div>

        {/* Buscador Inteligente */}
        <div className="relative mt-2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
          </div>
          <Input
            type="text"
            placeholder="Buscar por nombre del socio o título del libro..."
            value={searchTerm}
            onChange={(e) => {
              const rawValue = e.target.value;
              const looksLikeRut = /^[0-9.]/.test(rawValue);
              const hasNameLetters = /[a-jl-zA-JL-Z]/.test(rawValue);
              const value = (looksLikeRut && !hasNameLetters) ? formatRut(rawValue) : rawValue;
              setSearchTerm(value);
            }}
            className="pl-10 h-12 text-lg bg-gray-50 border-gray-200 focus:bg-white transition-colors"
            aria-label="Buscar préstamos o historial"
          />
        </div>
      </div>

      {/* Tabla de Préstamos Activos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <h3 className="font-bold text-2xl text-gray-900 min-w-fit">
            {mostrarHistorial ? 'Historial de Devoluciones' : 'Préstamos Activos'}
          </h3>
          
          <div className="flex flex-col sm:flex-row items-center justify-end gap-4 w-full lg:w-auto ml-auto">
            {/* Filtro por Tipo de Recurso */}
            <div className="flex bg-white border border-gray-300 p-1 rounded-lg shadow-sm w-full sm:w-auto">
              {["Todos", "Libros", "Equipos"].map((tipo) => (
                <button
                  key={tipo}
                  onClick={() => setFiltroTipoRecurso(tipo)}
                  className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-bold transition-all ${
                    filtroTipoRecurso === tipo 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {tipo}
                </button>
              ))}
            </div>

            {/* Interruptor de Historial (UX mejorada) */}
            <div className="flex bg-gray-200 p-1 rounded-lg w-full sm:w-auto">
              <button
                onClick={() => setMostrarHistorial(false)}
                className={`flex-1 sm:flex-none px-6 py-2 rounded-md text-sm font-bold transition-all ${
                  !mostrarHistorial 
                    ? 'bg-white text-blue-700 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Vigentes
              </button>
              <button
                onClick={() => setMostrarHistorial(true)}
                className={`flex-1 sm:flex-none px-6 py-2 rounded-md text-sm font-bold transition-all ${
                  mostrarHistorial 
                    ? 'bg-white text-blue-700 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Historial
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          {!mostrarHistorial ? (
            <>
              {/* Vista Mobile (Cards) - Activos */}
              <div className="md:hidden flex flex-col divide-y divide-gray-100">
                {isLoading ? (
                  <div className="p-4"><TableSkeleton rows={3} /></div>
                ) : prestamosFiltrados.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">No hay préstamos activos.</div>
                ) : (
                  prestamosFiltrados.map((prestamo) => {
                    const fechaVencimiento = new Date(prestamo.fecha_devolucion_estimada);
                    fechaVencimiento.setHours(0, 0, 0, 0);
                    const diferenciaTiempo = fechaVencimiento.getTime() - (new Date().setHours(0, 0, 0, 0));
                    const diferenciaDias = Math.ceil(diferenciaTiempo / (1000 * 3600 * 24));
                    const estaAtrasado = prestamo.estado === 'Atrasado' || (prestamo.estado !== 'Devuelto' && diferenciaDias < 0);
                    let colorIcono = "text-green-500";
                    if (estaAtrasado) colorIcono = "text-red-500";
                    else if (diferenciaDias <= 3) colorIcono = "text-orange-500";

                    return (
                      <div key={prestamo.id} className={`p-4 flex flex-col gap-3 ${estaAtrasado ? 'bg-red-50/30' : ''}`}>
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${prestamo.activo_id ? 'bg-amber-100/40 text-amber-600' : 'bg-blue-100/40 text-blue-600'}`}>
                              {prestamo.activo_id ? <Monitor size={16} /> : <BookOpen size={16} />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-gray-900 leading-tight">
                                {prestamo.libros?.titulo || prestamo.activos?.nombre || 'Recurso Desconocido'}
                                {prestamo.cantidad > 1 && (
                                  <span className="ml-1 bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded-full">x{prestamo.cantidad}</span>
                                )}
                              </span>
                              <span className="text-sm text-gray-600">{prestamo.socios?.nombre_completo || 'Socio'}</span>
                            </div>
                          </div>
                          <span className={`py-1 px-2 rounded-lg text-[10px] font-bold uppercase tracking-wider shrink-0 ${estaAtrasado ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                            {estaAtrasado ? 'Atrasado' : 'Activo'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <CalendarDays size={16} className={colorIcono} />
                          Vence: <span className="font-bold">{fechaVencimiento.toLocaleDateString('es-CL')}</span>
                        </div>
                        <Button 
                          variant="secondary"
                          className="w-full mt-1 min-h-[44px]"
                          onClick={() => handleDevolucionClick(prestamo)}
                        >
                          Recibir Devolución
                        </Button>
                      </div>
                    )
                  })
                )}
              </div>

              {/* Vista Desktop (Table) - Activos */}
              <table className="hidden md:table w-full text-left text-lg">
              <thead className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
                <tr>
                  <th scope="col" className="px-6 py-4 font-bold">Ítem / Recurso</th>
                  <th scope="col" className="px-6 py-4 font-bold">Socio</th>
                  <th scope="col" className="px-6 py-4 font-bold">Vencimiento</th>
                  <th scope="col" className="px-6 py-4 font-bold">Estado</th>
                  <th scope="col" className="px-6 py-4 font-bold text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan="5" className="p-0">
                      <TableSkeleton rows={5} />
                    </td>
                  </tr>
                ) : prestamosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No hay préstamos activos en este momento.
                    </td>
                  </tr>
                ) : (
                  prestamosFiltrados.map((prestamo) => {
                    const fechaVencimiento = new Date(prestamo.fecha_devolucion_estimada);
                    fechaVencimiento.setHours(0, 0, 0, 0);

                    const diferenciaTiempo = fechaVencimiento.getTime() - hoy.getTime();
                    const diferenciaDias = Math.ceil(diferenciaTiempo / (1000 * 3600 * 24));
                    
                    const estaAtrasado = prestamo.estado === 'Atrasado' || (prestamo.estado !== 'Devuelto' && diferenciaDias < 0);

                    // Lógica de semáforo para el icono
                    let colorIcono = "text-green-500"; // Por defecto: más de 3 días
                    if (estaAtrasado) {
                      colorIcono = "text-red-500"; // Atrasado
                    } else if (diferenciaDias <= 3) {
                      colorIcono = "text-orange-500"; // Próximo a vencer (0-3 días)
                    }

                    return (
                      <tr 
                        key={prestamo.id} 
                        className={`transition-colors ${
                          estaAtrasado ? 'bg-red-50' : 'hover:bg-blue-50'
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${prestamo.activo_id ? 'bg-amber-100/40 text-amber-600' : 'bg-blue-100/40 text-blue-600'}`}>
                              {prestamo.activo_id ? <Monitor size={18} /> : <BookOpen size={18} />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-gray-900 leading-tight">
                                {prestamo.libros?.titulo || prestamo.activos?.nombre || 'Recurso Desconocido'}
                                {prestamo.cantidad > 1 && (
                                  <span className="ml-2 bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full">
                                    x{prestamo.cantidad}
                                  </span>
                                )}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-700 font-medium">{prestamo.socios?.nombre_completo || 'Socio Desconocido'}</td>
                        <td className="px-6 py-4 text-gray-700 flex items-center gap-2">
                          <CalendarDays size={18} className={colorIcono} />
                          {fechaVencimiento.toLocaleDateString('es-CL')}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`py-1 px-3 rounded-full text-sm font-bold inline-block border ${
                            estaAtrasado ? 'bg-red-100 text-red-800 border-red-200' : 'bg-green-100 text-green-800 border-green-200'
                          }`}>
                            {estaAtrasado ? 'Atrasado' : (prestamo.estado === 'prestado' ? 'Prestado' : 'Activo')}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Button 
                            variant="secondary"
                            className="py-1 px-3 text-sm h-auto min-h-[44px] min-w-[44px]"
                            onClick={() => handleDevolucionClick(prestamo)}
                            aria-label={`Recibir devolución del libro ${prestamo.libros?.titulo || ''} prestado a ${prestamo.socios?.nombre_completo || ''}`}
                          >
                            Recibir Devolución
                          </Button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
            </>
          ) : (
            <>
              {/* Vista Mobile (Cards) - Historial */}
              <div className="md:hidden flex flex-col divide-y divide-gray-100">
                {isLoading ? (
                  <div className="p-4"><TableSkeleton rows={3} /></div>
                ) : historialFiltrado.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">No hay registros en el historial.</div>
                ) : (
                  historialFiltrado.map((h, index) => {
                    const diasAtraso = h.dias_atraso || 0;
                    const aTiempo = diasAtraso <= 0;
                    return (
                      <div key={h.id || index} className="p-4 flex flex-col gap-3">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${h.tipo_item === 'Equipo' ? 'bg-amber-100/40 text-amber-600' : 'bg-blue-100/40 text-blue-600'}`}>
                              {h.tipo_item === 'Equipo' ? <Monitor size={16} /> : <BookOpen size={16} />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-gray-900 leading-tight">
                                {h.item_nombre}
                                {h.cantidad > 1 && (
                                  <span className="ml-1 bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded-full">x{h.cantidad}</span>
                                )}
                              </span>
                              <span className="text-sm text-gray-600">{h.socio}</span>
                            </div>
                          </div>
                          <span className={`py-1 px-2 rounded-lg text-[10px] font-bold uppercase tracking-wider shrink-0 border ${aTiempo ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200'}`}>
                            {aTiempo ? 'A tiempo' : `Atraso: ${diasAtraso}d`}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-xs text-gray-500 mt-1">
                          <span>Préstamo: {h.fecha_prestamo ? new Date(h.fecha_prestamo).toLocaleDateString('es-CL') : 'N/A'}</span>
                          <span className="flex items-center gap-1">
                            <CheckCircle size={14} className="text-green-500" />
                            {h.fecha_devolucion_real ? new Date(h.fecha_devolucion_real).toLocaleDateString('es-CL') : 'N/A'}
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          className="w-full mt-2 min-h-[44px]"
                          onClick={() => abrirDetalleHistorial(h)}
                        >
                          <Eye size={18} className="mr-2" /> Ver Detalles
                        </Button>
                      </div>
                    )
                  })
                )}
              </div>

              {/* Vista Desktop (Table) - Historial */}
              <table className="hidden md:table w-full text-left text-lg">
              <thead className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
                <tr>
                  <th scope="col" className="px-6 py-4 font-bold">Ítem / Recurso</th>
                  <th scope="col" className="px-6 py-4 font-bold">Socio</th>
                  <th scope="col" className="px-6 py-4 font-bold">Fecha Préstamo</th>
                  <th scope="col" className="px-6 py-4 font-bold">Fecha Devolución Real</th>
                  <th scope="col" className="px-6 py-4 font-bold text-center">Estado de Entrega</th>
                  <th scope="col" className="px-6 py-4 font-bold text-center">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan="6" className="p-0">
                      <TableSkeleton rows={5} />
                    </td>
                  </tr>
                ) : historialFiltrado.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      No hay registros en el historial.
                    </td>
                  </tr>
                ) : (
                  historialFiltrado.map((h, index) => {
                    const diasAtraso = h.dias_atraso || 0;
                    const aTiempo = diasAtraso <= 0;

                    return (
                      <tr 
                        key={h.id || index} 
                        className="transition-colors hover:bg-blue-50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${h.tipo_item === 'Equipo' ? 'bg-amber-100/40 text-amber-600' : 'bg-blue-100/40 text-blue-600'}`}>
                              {h.tipo_item === 'Equipo' ? <Monitor size={18} /> : <BookOpen size={18} />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-gray-900 leading-tight">
                                {h.item_nombre}
                                {h.cantidad > 1 && (
                                  <span className="ml-2 bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full">
                                    x{h.cantidad}
                                  </span>
                                )}
                              </span>
                              <span className="text-xs text-gray-500 font-mono">
                                {h.tipo_item === 'Equipo' ? 'Serie: ' : 'ISBN: '}{h.identificador}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-700 font-medium">{h.socio}</td>
                        <td className="px-6 py-4 text-gray-700">
                          {h.fecha_prestamo ? new Date(h.fecha_prestamo).toLocaleDateString('es-CL') : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          <div className="flex items-center gap-2">
                            <CheckCircle size={18} className="text-green-500" />
                            {h.fecha_devolucion_real ? new Date(h.fecha_devolucion_real).toLocaleDateString('es-CL') : 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`py-1 px-3 rounded-full text-sm font-bold inline-block border ${
                            aTiempo 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : 'bg-red-100 text-red-800 border-red-200'
                          }`}>
                            {aTiempo ? 'A tiempo' : `Atraso: ${diasAtraso} días`}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => abrirDetalleHistorial(h)}
                            className="p-2 text-gray-500 hover:text-blue-700 hover:bg-blue-50 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                            aria-label={`Ver detalles de devolución de ${h.item_nombre || 'recurso'}`}
                          >
                            <Eye size={24}/>
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
            </>
          )}
        </div>
      </div>

      {/* Modal de Nuevo Préstamo */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Registrar Nuevo Préstamo"
        showCloseButton={false}
      >
        {/* Selector de Tipo de Recurso */}
        <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
              formData.tipo_recurso === "Libro" 
                ? "bg-white text-blue-700 shadow-sm" 
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => setFormData({ ...formData, tipo_recurso: "Libro" })}
          >
            📚 Libro
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
              formData.tipo_recurso === "Equipo" 
                ? "bg-white text-blue-700 shadow-sm" 
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => setFormData({ ...formData, tipo_recurso: "Equipo" })}
          >
            💻 Equipo
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          
          <div className="flex flex-col gap-2">
            <label htmlFor="socio_id" className="font-bold text-gray-700 text-lg">
              Seleccionar Socio (Alumno/Profesor)
            </label>
              <div className="flex items-center justify-end mb-2">
                <div className="relative" ref={socioFilterRef}>
                  <button
                    type="button"
                    onClick={() => setIsSocioFilterOpen((v) => !v)}
                    className="relative inline-flex items-center justify-center h-10 w-10 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Filtrar socios"
                    aria-haspopup="menu"
                    aria-expanded={isSocioFilterOpen}
                  >
                    <SlidersHorizontal size={18} />
                    {filtroTipoSocio !== "Todos" ? (
                      <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-white" />
                    ) : null}
                  </button>

                  {isSocioFilterOpen ? (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden z-50"
                    >
                      {[
                        { value: "Todos", label: "Todos" },
                        { value: "Profesor", label: "Profesores" },
                        { value: "Estudiante", label: "Alumnos" },
                      ].map((opt) => {
                        const isSelected = filtroTipoSocio === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setFiltroTipoSocio(opt.value);
                              setIsSocioFilterOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold ${
                              isSelected ? "bg-blue-50 text-blue-800" : "text-gray-800 hover:bg-gray-50"
                            }`}
                          >
                            <span>{opt.label}</span>
                            {isSelected ? <Check size={18} /> : null}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>
              <select 
                id="socio_id"
                className="flex h-12 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.socio_id}
                onChange={(e) => setFormData({ ...formData, socio_id: e.target.value })}
                required
              >
                <option value="">{socioPlaceholder}</option>
                {sociosFiltradosOrdenados.map(socio => (
                  <option key={socio.id} value={socio.id}>
                    {socio.rut} - {socio.nombre_completo} ({socio.tipo})
                  </option>
                ))}
              </select>
            </div>

        {formData.tipo_recurso === "Libro" ? (
          <>
            <div className="flex flex-col gap-2">
              <label htmlFor="libro_id" className="font-bold text-gray-700 text-lg">
                Seleccionar Libro
              </label>
              <select 
                id="libro_id"
                className={`flex h-12 w-full rounded-md border bg-white px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:border-transparent ${
                  sinStock ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                value={formData.libro_id}
                onChange={(e) => setFormData({ ...formData, libro_id: e.target.value, cantidad: 1 })}
                required={formData.tipo_recurso === "Libro"}
              >
                <option value="">-- Seleccionar libro --</option>
                {libros.map(libro => (
                  <option key={libro.id} value={libro.id} disabled={libro.stock_disponible <= 0}>
                    {libro.titulo} - Disp: {libro.stock_disponible}
                  </option>
                ))}
              </select>
              {sinStock && (
                <p className="text-red-600 font-bold text-sm">
                  ⚠️ Este libro no tiene stock disponible para prestar.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="cantidad" className="font-bold text-gray-700 text-lg">
                Cantidad a Prestar
              </label>
              <Input 
                id="cantidad"
                type="number"
                inputMode="numeric"
                min="1"
                value={formData.cantidad}
                onChange={(e) => setFormData({ ...formData, cantidad: parseInt(e.target.value) || 1 })}
                onFocus={(e) => e.target.select()}
                required={formData.tipo_recurso === "Libro"} 
                className={stockInsuficiente ? 'border-orange-500 focus:ring-orange-500' : ''}
              />
              {stockInsuficiente && (
                <p className="text-orange-600 font-bold text-sm">
                  ⚠️ Atención: Solo quedan {libroSeleccionado.stock_disponible} unidades disponibles.
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <label htmlFor="activo_id" className="font-bold text-gray-700 text-lg">
                Seleccionar Equipo
              </label>
              <select 
                id="activo_id"
                className="flex h-12 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.activo_id}
                onChange={(e) => setFormData({ ...formData, activo_id: e.target.value })}
                required={formData.tipo_recurso === "Equipo"}
              >
                <option value="">-- Seleccionar equipo disponible --</option>
                {activos.filter(a => a.estado === 'Disponible').map(activo => (
                  <option key={activo.id} value={activo.id}>
                    {activo.nombre} {activo.numero_serie ? `(${activo.numero_serie})` : ''}
                  </option>
                ))}
              </select>
              {activos.filter(a => a.estado === 'Disponible').length === 0 && (
                <p className="text-red-600 font-bold text-sm">
                  ⚠️ No hay equipos disponibles en este momento.
                </p>
              )}
            </div>
            
            <div className="flex flex-col gap-2">
              <label htmlFor="observaciones" className="font-bold text-gray-700 text-lg">
                Observaciones iniciales
              </label>
              <Input 
                id="observaciones"
                value={formData.observaciones}
                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                placeholder="Ej. Se entrega con cable HDMI y control"
              />
            </div>
          </>
        )}

            <div className="flex flex-col gap-2">
              <label htmlFor="fecha_devolucion" className="font-bold text-gray-700 text-lg">
                Fecha de Devolución Sugerida
              </label>
              <Input 
                id="fecha_devolucion"
                type="date"
                value={formData.fecha_devolucion_estimada}
                onChange={(e) => setFormData({ ...formData, fecha_devolucion_estimada: e.target.value })}
                required 
              />
            </div>

            <div className="flex gap-4 mt-4">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => setIsModalOpen(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                className={`flex-1 ${
                  formData.tipo_recurso === "Libro" && (sinStock || stockInsuficiente) 
                    ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={
                  !formData.socio_id || 
                  (formData.tipo_recurso === "Libro" && (sinStock || stockInsuficiente || !formData.libro_id)) ||
                  (formData.tipo_recurso === "Equipo" && !formData.activo_id)
                }
              >
                Confirmar Préstamo
              </Button>
            </div>
          </form>
      </Modal>

      {/* Modal de Confirmación de Devolución */}
      <Modal
        isOpen={devolucionModal.isOpen}
        onClose={() => setDevolucionModal({ ...devolucionModal, isOpen: false })}
        title="Confirmar Devolución"
        showCloseButton={false}
      >
        <form onSubmit={confirmarDevolucion} className="flex flex-col gap-5">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <p className="text-gray-800 text-lg mb-1">
              <span className="font-bold">Libro:</span> {devolucionModal.libroTitulo}
            </p>
            <p className="text-gray-800 text-lg mb-1">
              <span className="font-bold">Socio:</span> {devolucionModal.socioNombre}
            </p>
            <p className="text-blue-700 font-bold text-lg border-t border-blue-200 pt-2 mt-2">
              Cantidad a recibir: {devolucionModal.cantidad}
            </p>
          </div>

          {/* Gestión de Daños */}
          <div className="flex flex-col gap-4 p-4 border border-orange-200 rounded-lg bg-orange-50">
            <div className="flex items-center justify-between">
              <label htmlFor="presentaDanos" className="font-bold text-gray-700 text-lg cursor-pointer select-none">
                ¿Presenta daños o requiere mantención?
              </label>
              <input
                id="presentaDanos"
                type="checkbox"
                className="w-6 h-6 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                checked={devolucionModal.presentaDanos}
                onChange={(e) => setDevolucionModal({ 
                  ...devolucionModal, 
                  presentaDanos: e.target.checked,
                  cantidadDanada: e.target.checked ? 1 : 0 
                })}
              />
            </div>

            {devolucionModal.presentaDanos && !devolucionModal.esEquipo && (
              <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
                <label htmlFor="cantidadDanada" className="font-bold text-gray-700">
                  Cantidad dañada / a mantención
                </label>
                <Input
                  id="cantidadDanada"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max={devolucionModal.cantidad}
                  value={devolucionModal.cantidadDanada}
                  onChange={(e) => setDevolucionModal({ 
                    ...devolucionModal, 
                    cantidadDanada: parseInt(e.target.value) || 0 
                  })}
                  onFocus={(e) => e.target.select()}
                  className="bg-white"
                  required
                />
                <p className="text-sm text-orange-700">
                  {devolucionModal.cantidadDanada} {devolucionModal.cantidadDanada === 1 ? 'ejemplar' : 'ejemplares'} se {devolucionModal.cantidadDanada === 1 ? 'restará' : 'restarán'} del stock disponible.
                </p>
              </div>
            )}
            
            {devolucionModal.presentaDanos && devolucionModal.esEquipo && (
              <p className="text-sm text-orange-700 mt-2 font-bold animate-in fade-in">
                El equipo será marcado como "En Mantención" y no estará disponible para nuevos préstamos.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="observaciones" className="font-bold text-gray-700 text-lg">
              Observaciones {devolucionModal.presentaDanos ? <span className="text-red-500">(Obligatorio)</span> : '(Opcional)'}
            </label>
            {devolucionModal.presentaDanos ? (
              <SelectorHibrido
                id="observaciones"
                name="observaciones"
                options={[
                  "Libro con desgaste leve",
                  "Portada/Lomo dañado",
                  "Hojas sueltas o rayadas",
                  "Libro mojado/manchado"
                ]}
                defaultValue={devolucionModal.observaciones}
                onChange={(val) => setDevolucionModal({ ...devolucionModal, observaciones: val })}
                required={true}
                placeholder="Seleccione el tipo de daño..."
              />
            ) : (
              <Input
                id="observaciones"
                type="text"
                placeholder="Ej: Libro devuelto en buen estado, hojas dobladas, etc."
                value={devolucionModal.observaciones}
                onChange={(e) => setDevolucionModal({ ...devolucionModal, observaciones: e.target.value })}
                required={false}
              />
            )}
            <p className="text-sm text-gray-500">
              {devolucionModal.presentaDanos 
                ? "El detalle del daño es crucial para el seguimiento de mantención."
                : "Estas observaciones quedarán registradas en el historial de devoluciones."}
            </p>
          </div>

          <div className="flex gap-4 mt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDevolucionModal({ ...devolucionModal, isOpen: false })}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              Confirmar Recepción
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Detalle de Historial */}
      <Modal
        isOpen={detalleModal.isOpen}
        onClose={() => setDetalleModal({ isOpen: false, registro: null })}
        title={
          <div className="flex items-center gap-3">
            <span>Detalle de Devolución</span>
            {detalleModal.registro && (
              <span className={`text-sm px-3 py-1 rounded-full font-bold ${
                (detalleModal.registro.dias_atraso || 0) <= 0 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-orange-100 text-orange-800'
              }`}>
                {(detalleModal.registro.dias_atraso || 0) <= 0 ? 'A tiempo' : 'Atrasado'}
              </span>
            )}
          </div>
        }
        showCloseButton={false}
      >
        {detalleModal.registro && (
          <div className="flex flex-col gap-6">
            
            {/* Sección de Usuario y Recurso */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex flex-col gap-3">
                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                  <Handshake size={16} /> Socio
                </h4>
                
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-bold text-gray-900 leading-tight">
                    {detalleModal.registro.socio || 'Desconocido'}
                  </p>
                  <p className="text-gray-600 font-mono text-sm">
                    {detalleModal.registro.socio_rut || 'RUT no disponible'}
                  </p>
                  {(detalleModal.registro.socio_curso || detalleModal.registro.curso || detalleModal.registro.curso_socio || detalleModal.registro.curso_extra_encontrado) && (
                    <p className="text-gray-600 font-medium text-sm">
                      {detalleModal.registro.socio_curso || detalleModal.registro.curso || detalleModal.registro.curso_socio || detalleModal.registro.curso_extra_encontrado}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2 mt-1">
                  {detalleModal.registro.socio_tipo && (
                    <span className={`w-fit py-1 px-3 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      detalleModal.registro.socio_tipo === 'Estudiante' ? 'bg-green-100 text-green-800 border-green-200' :
                      detalleModal.registro.socio_tipo === 'Profesor' ? 'bg-purple-100 text-purple-800 border-purple-200' :
                      'bg-gray-100 text-gray-800 border-gray-200'
                    }`}>
                      {detalleModal.registro.socio_tipo}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex flex-col gap-3">
                <h4 className="text-sm font-bold text-blue-500 uppercase tracking-wider flex items-center gap-2">
                  <FileText size={16} /> {detalleModal.registro.tipo_item || (detalleModal.registro.activo_id ? 'Equipo' : 'Libro')}
                </h4>
                
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-bold text-gray-900 leading-tight">
                    {detalleModal.registro.item_nombre || detalleModal.registro.libro || 'Desconocido'}
                  </p>
                  <p className="text-gray-600 font-medium text-sm">
                    {(detalleModal.registro.tipo_item === 'Equipo' || detalleModal.registro.activo_id) ? 'Nº Serie: ' : 'ISBN: '} {detalleModal.registro.identificador || detalleModal.registro.libro_isbn || 'N/A'}
                  </p>
                </div>

                <div className="mt-1">
                  <span className="inline-flex items-center bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-full border border-blue-200 shadow-sm">
                    Cantidad: {detalleModal.registro.cantidad || 1}
                  </span>
                </div>
              </div>
            </div>

            {/* Línea de Tiempo */}
            <div className="border-l-2 border-gray-200 pl-8 py-2 space-y-8 ml-4 relative">
              <div className="relative">
                <div className="absolute -left-[49px] top-1 bg-white border-2 border-blue-200 rounded-full p-1.5 z-10">
                  <CalendarDays size={18} className="text-blue-600" />
                </div>
                <p className="text-sm font-bold text-blue-600">Fecha de Préstamo</p>
                <p className="text-lg text-gray-800 font-medium">
                  {detalleModal.registro.fecha_prestamo ? new Date(detalleModal.registro.fecha_prestamo.split('T')[0] + 'T12:00:00').toLocaleDateString('es-CL') : 'N/A'}
                </p>
              </div>

              <div className="relative">
                <div className="absolute -left-[49px] top-1 bg-white border-2 border-gray-200 rounded-full p-1.5 z-10">
                  <Clock size={18} className="text-gray-600" />
                </div>
                <p className="text-sm font-bold text-gray-500">Fecha Estimada de Entrega</p>
                <p className="text-lg text-gray-800 font-medium">
                  {detalleModal.registro.fecha_devolucion_estimada ? new Date(detalleModal.registro.fecha_devolucion_estimada.split('T')[0] + 'T12:00:00').toLocaleDateString('es-CL') : 'N/A'}
                </p>
              </div>

              <div className="relative">
                <div className="absolute -left-[49px] top-1 bg-white border-2 border-green-500 rounded-full p-1.5 z-10">
                  <CheckCircle size={18} className="text-green-600" />
                </div>
                <p className="text-sm font-bold text-green-600">Fecha Real de Entrega</p>
                <p className="text-xl font-bold text-gray-900">
                  {detalleModal.registro.fecha_devolucion_real ? new Date(detalleModal.registro.fecha_devolucion_real.split('T')[0] + 'T12:00:00').toLocaleDateString('es-CL') : 'N/A'}
                </p>
              </div>
            </div>

            {/* Cálculo de Gestión */}
            {(detalleModal.registro.dias_atraso > 0) && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center justify-center">
                <p className="text-orange-800 font-bold text-lg">
                  ⚠️ Días de retraso: {detalleModal.registro.dias_atraso} días
                </p>
              </div>
            )}

            {/* Sección de Observaciones */}
            <div className="mt-2">
              <h4 className="font-bold text-gray-700 text-lg mb-2">Observaciones Registradas</h4>
              <div className="bg-gray-100 p-4 rounded-lg border border-gray-200 min-h-[80px]">
                {detalleModal.registro.observaciones ? (
                  <p className="text-gray-800 text-lg whitespace-pre-wrap">{detalleModal.registro.observaciones}</p>
                ) : (
                  <p className="text-gray-500 italic">Sin observaciones registradas.</p>
                )}
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDetalleModal({ isOpen: false, registro: null })}
                className="min-w-[120px]"
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
