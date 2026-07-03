"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, CalendarDays, Handshake, CheckCircle, Eye, Clock, FileText, Monitor, BookOpen, SlidersHorizontal, Check, Loader2, AlertCircle, Wrench, Package } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { SelectorHibrido } from "@/components/ui/SelectorHibrido";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/utils/supabase/client";
import { prestamosService } from "@/services/prestamosService";
import { librosService } from "@/services/librosService";
import { activosService } from "@/services/activosService";
import { insumosService } from "@/services/insumosService";
import { sociosService } from "@/services/sociosService";
import { normalizeString } from "@/utils/helpers";
import { CURSOS_MARTA_BRUNET, MATERIAS_CRA, CATEGORIAS_ACTIVOS } from "@/utils/constants";
import { devolverPrestamoAction, devolverActivoAction } from "./actions";

// INTENCIÓN: Vista de Préstamos para realizar transacciones y ver libros prestados.
// POR QUÉ: Es el corazón del sistema. Priorizamos feedback visual claro al tener éxito 
// y pre-calculamos fechas para evitar trabajo mental a la encargada.

export default function PrestamosPage() {
  const { user, loading: authLoading } = useAuth();
  const supabase = createClient();
  const [prestamos, setPrestamos] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [historialCargado, setHistorialCargado] = useState(false);
  const [libros, setLibros] = useState([]);
  const [activos, setActivos] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [socios, setSocios] = useState([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isHistorialLoading, setIsHistorialLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroTipoRecurso, setFiltroTipoRecurso] = useState("Todos"); // "Todos", "Libros", "Equipos", "Insumos"
  const [filtroTipoSocio, setFiltroTipoSocio] = useState("Todos"); // "Todos", "Profesor", "Estudiante"
  const [filtroCursoSocio, setFiltroCursoSocio] = useState("Todos");
  const [isSocioFilterOpen, setIsSocioFilterOpen] = useState(false);
  const [isRecursoFilterOpen, setIsRecursoFilterOpen] = useState(false);
  const [isEquipoFilterOpen, setIsEquipoFilterOpen] = useState(false);
  const [filtroMateriaRecurso, setFiltroMateriaRecurso] = useState("Todas");
  const [sociosDeudores, setSociosDeudores] = useState([]);
  const [filtroTipoEquipo, setFiltroTipoEquipo] = useState("Todas");
  const [isComboboxOpen, setIsComboboxOpen] = useState(false);
  const [isSocioComboboxOpen, setIsSocioComboboxOpen] = useState(false);
  const [comboboxSearch, setComboboxSearch] = useState("");
  const [socioSearch, setSocioSearch] = useState("");
  const socioFilterRef = useRef(null);
  const recursoFilterRef = useRef(null);
  const equipoFilterRef = useRef(null);

  const [devolucionModal, setDevolucionModal] = useState({
    isOpen: false,
    prestamoId: null,
    libroId: null,
    activoId: null,
    insumoId: null,
    tipoItem: 'Libro',
    esEquipo: false,
    observaciones: "",
    libroTitulo: "",
    socioNombre: "",
    cantidad: 1,
    unidadesDanas: 0 // Cambiado para mayor claridad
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
    tipo_recurso: "Libro", // 'Libro', 'Equipo' o 'Insumo'
    libro_id: "", 
    activo_id: "",
    insumo_id: "",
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

  useEffect(() => {
    if (!mostrarHistorial || authLoading || !user || historialCargado || isHistorialLoading) {
      return;
    }

    cargarHistorial();
  }, [mostrarHistorial, authLoading, user, historialCargado, isHistorialLoading]);

  // Si el modal se cierra, también cerramos los menús de filtros.
  useEffect(() => {
    if (!isModalOpen) {
      setIsSocioFilterOpen(false);
      setIsRecursoFilterOpen(false);
      setIsEquipoFilterOpen(false);
    }
  }, [isModalOpen]);

  // Cierra los menús de filtros cuando se hace click fuera.
  useEffect(() => {
    const onPointerDown = (e) => {
      // Socio Filter
      if (isSocioFilterOpen && socioFilterRef.current && !socioFilterRef.current.contains(e.target)) {
        setIsSocioFilterOpen(false);
      }
      // Recurso (Libro) Filter
      if (isRecursoFilterOpen && recursoFilterRef.current && !recursoFilterRef.current.contains(e.target)) {
        setIsRecursoFilterOpen(false);
      }
      // Equipo Filter
      if (isEquipoFilterOpen && equipoFilterRef.current && !equipoFilterRef.current.contains(e.target)) {
        setIsEquipoFilterOpen(false);
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [isSocioFilterOpen, isRecursoFilterOpen, isEquipoFilterOpen]);

  // Lista de socios filtrada por tipo, curso y ordenada alfabéticamente.
  const sociosFiltradosOrdenados = useMemo(() => {
    const termTipo = String(filtroTipoSocio || "").trim().toLowerCase();
    const termCurso = String(filtroCursoSocio || "").trim().toLowerCase();
    const search = normalizeString(socioSearch);
    const collator = new Intl.Collator("es", { sensitivity: "base", numeric: true });

    const filtered = (socios || []).filter((s) => {
      const tipo = String(s?.tipo ?? "").trim().toLowerCase();
      const curso = String(s?.curso ?? "").trim().toLowerCase();
      const nombre = normalizeString(s?.nombre_completo ?? "");
      const rut = normalizeString(s?.rut ?? "");

      const matchesTipo = !termTipo || termTipo === "todos" || tipo === termTipo;
      const matchesCurso = !termCurso || termCurso === "todos" || curso === termCurso;
      const matchesSearch = !search || nombre.includes(search) || rut.includes(search);

      return matchesTipo && matchesCurso && matchesSearch;
    });

    return filtered.sort((a, b) => {
      const an = String(a?.nombre_completo ?? "").trim();
      const bn = String(b?.nombre_completo ?? "").trim();
      if (an && bn) return collator.compare(an, bn);
      if (an) return -1;
      if (bn) return 1;
      return collator.compare(String(a?.rut ?? ""), String(b?.rut ?? ""));
    });
  }, [socios, filtroTipoSocio, filtroCursoSocio, socioSearch]);

  // Ajusta el texto del placeholder para dejar claro qué filtro está activo.
  const socioPlaceholder = useMemo(() => {
    let msg = "-- Buscar y seleccionar socio --";
    if (filtroTipoSocio === "Profesor") msg = "-- Seleccionar Profesor --";
    if (filtroTipoSocio === "Estudiante") {
      msg = filtroCursoSocio !== "Todos" 
        ? `-- Seleccionar Alumno de ${filtroCursoSocio} --` 
        : "-- Seleccionar Alumno --";
    }
    return msg;
  }, [filtroTipoSocio, filtroCursoSocio]);

  // Si el usuario cambia el filtro y el socio seleccionado ya no calza, limpiamos la selección.
  useEffect(() => {
    if (!formData?.socio_id) return;
    const socio = socios.find((s) => String(s?.id ?? "") === String(formData.socio_id));
    if (socio) {
      const termTipo = String(filtroTipoSocio || "").trim().toLowerCase();
      const termCurso = String(filtroCursoSocio || "").trim().toLowerCase();
      const tipo = String(socio?.tipo ?? "").trim().toLowerCase();
      const curso = String(socio?.curso ?? "").trim().toLowerCase();

      const matchesTipo = !termTipo || termTipo === "todos" || tipo === termTipo;
      const matchesCurso = !termCurso || termCurso === "todos" || curso === termCurso;

      if (!matchesTipo || !matchesCurso) {
        setFormData((prev) => ({ ...prev, socio_id: "" }));
      }
    }
  }, [filtroTipoSocio, filtroCursoSocio, formData.socio_id, socios]);

  // Filtrar libros/activos para el Combobox según la búsqueda del usuario y filtros.
  const itemsFiltradosCombobox = useMemo(() => {
    const term = normalizeString(comboboxSearch);
    const materiaTerm = String(filtroMateriaRecurso || "").trim().toLowerCase();
    const tipoEquipoTerm = String(filtroTipoEquipo || "").trim().toLowerCase();

    if (formData.tipo_recurso === "Libro") {
      return (libros || []).filter(l => {
        const matchesSearch = normalizeString(l.titulo).includes(term) || 
                             normalizeString(l.autor || "").includes(term) ||
                             normalizeString(l.isbn || "").includes(term);
        
        const materiaLibro = String(l.materia || "").trim().toLowerCase();
        const matchesMateria = materiaTerm === "todas" || materiaLibro === materiaTerm;

        return matchesSearch && matchesMateria;
      }).slice(0, 50); // Limitar a 50 para performance
    } else if (formData.tipo_recurso === "Equipo") {
      return (activos || []).filter(a => {
        const matchesSearch = normalizeString(a.nombre).includes(term) || 
                             normalizeString(a.numero_serie || "").includes(term);
        
        const tipoActivo = String(a.tipo || "").trim().toLowerCase();
        const matchesTipo = tipoEquipoTerm === "todas" || tipoActivo === tipoEquipoTerm;

        return a.estado === 'Disponible' && matchesSearch && matchesTipo;
      });
    } else {
      return (insumos || []).filter(i => {
        const matchesSearch = normalizeString(i.nombre).includes(term) || 
                             normalizeString(i.descripcion || "").includes(term);
        return i.es_prestable && i.stock_disponible > 0 && matchesSearch;
      });
    }
  }, [libros, activos, insumos, formData.tipo_recurso, comboboxSearch, filtroMateriaRecurso, filtroTipoEquipo]);

  // Si el usuario cambia el filtro de materia y el libro seleccionado ya no calza, limpiamos la selección.
  useEffect(() => {
    if (formData.tipo_recurso === "Libro" && formData.libro_id) {
      const libroSeleccionado = libros.find(l => String(l.id) === String(formData.libro_id));
      if (libroSeleccionado) {
        const materiaTerm = String(filtroMateriaRecurso || "").trim().toLowerCase();
        const materiaLibro = String(libroSeleccionado.materia || "").trim().toLowerCase();
        const matchesMateria = materiaTerm === "todas" || materiaLibro === materiaTerm;
        
        if (!matchesMateria) {
          setFormData(prev => ({ ...prev, libro_id: "" }));
        }
      }
    }
  }, [filtroMateriaRecurso, formData.libro_id, formData.tipo_recurso, libros]);

  // Si el usuario cambia el filtro de tipo de equipo y el equipo seleccionado ya no calza, limpiamos la selección.
  useEffect(() => {
    if (formData.tipo_recurso === "Equipo" && formData.activo_id) {
      const activoSeleccionado = activos.find(a => String(a.id) === String(formData.activo_id));
      if (activoSeleccionado) {
        const tipoTerm = String(filtroTipoEquipo || "").trim().toLowerCase();
        const tipoActivo = String(activoSeleccionado.tipo || "").trim().toLowerCase();
        const matchesTipo = tipoTerm === "todas" || tipoActivo === tipoTerm;
        
        if (!matchesTipo) {
          setFormData(prev => ({ ...prev, activo_id: "" }));
        }
      }
    }
  }, [filtroTipoEquipo, formData.activo_id, formData.tipo_recurso, activos]);

  const socioSeleccionadoLabel = useMemo(() => {
    const socio = socios.find(s => s.id === formData.socio_id);
    return socio ? `${socio.rut} - ${socio.nombre_completo}` : socioPlaceholder;
  }, [formData.socio_id, socios, socioPlaceholder]);

  const itemSeleccionadoLabel = useMemo(() => {
    if (formData.tipo_recurso === "Libro") {
      const libro = libros.find(l => l.id === formData.libro_id);
      return libro ? libro.titulo : "-- Seleccionar libro --";
    } else if (formData.tipo_recurso === "Equipo") {
      const activo = activos.find(a => a.id === formData.activo_id);
      return activo ? activo.nombre : "-- Seleccionar equipo --";
    } else {
      const insumo = insumos.find(i => i.id === formData.insumo_id);
      return insumo ? insumo.nombre : "-- Seleccionar insumo --";
    }
  }, [formData.libro_id, formData.activo_id, formData.insumo_id, formData.tipo_recurso, libros, activos, insumos]);

  const cargarHistorial = async () => {
    setIsHistorialLoading(true);
    try {
      const historialData = await prestamosService.obtenerHistorialDetallado();
      setHistorial(historialData || []);
      setHistorialCargado(true);
    } catch (error) {
      console.error("Error al cargar historial:", error);
    } finally {
      setIsHistorialLoading(false);
    }
  };

  const cargarDatos = async ({ includeHistorial = historialCargado } = {}) => {
    setIsLoading(true);
    try {
      const [prestamosData, librosData, activosData, insumosData, sociosData, historialData, deudoresData] = await Promise.all([
        prestamosService.obtenerPrestamosActivos(),
        librosService.obtenerLibros(),
        activosService.obtenerActivos(),
        insumosService.obtenerInsumos(),
        sociosService.obtenerSocios(),
        includeHistorial ? prestamosService.obtenerHistorialDetallado() : Promise.resolve(null),
        sociosService.obtenerSociosDeudores()
      ]);
      setPrestamos(prestamosData || []);
      setLibros(librosData || []);
      setActivos(activosData || []);
      setInsumos(insumosData || []);
      setSocios(sociosData || []);
      setSociosDeudores(deudoresData || []);
      if (includeHistorial) {
        setHistorial(historialData || []);
        setHistorialCargado(true);
      }
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación de stock antes de proceder
    if (stockInsuficiente) {
      toast.error("Stock insuficiente", {
        description: `Solo quedan ${itemSeleccionado.stock_disponible} unidades disponibles de este recurso.`,
      });
      return;
    }

    // Verificar si el socio es deudor antes de proceder (Bloqueo Opcional/Advertencia)
    const esDeudor = sociosDeudores.some(d => d.rut === socios.find(s => s.id === formData.socio_id)?.rut);
    if (esDeudor) {
      const confirmar = window.confirm("ATENCIÓN: Este socio tiene deudas pendientes (préstamos vencidos).\n\n¿Estás seguro de que deseas registrar un NUEVO préstamo de todas formas?");
      if (!confirmar) return;
    }

    setIsSubmitting(true);
    const loadingToast = toast.loading("Registrando préstamo...");
    
    try {
      if (formData.tipo_recurso === "Libro") {
        await prestamosService.registrarPrestamo({
          libro_id: formData.libro_id,
          socio_id: formData.socio_id,
          fecha_devolucion_estimada: formData.fecha_devolucion_estimada,
          cantidad: formData.cantidad
        });
      } else if (formData.tipo_recurso === "Equipo") {
        await prestamosService.registrarPrestamo({
          activo_id: formData.activo_id,
          socio_id: formData.socio_id,
          fecha_devolucion_estimada: formData.fecha_devolucion_estimada,
          cantidad: 1,
          observaciones: formData.observaciones
        });
      } else {
        await prestamosService.registrarPrestamo({
          insumo_id: formData.insumo_id,
          socio_id: formData.socio_id,
          fecha_devolucion_estimada: formData.fecha_devolucion_estimada,
          cantidad: formData.cantidad,
          observaciones: formData.observaciones
        });
      }
      
      toast.success("¡Préstamo registrado con éxito!", {
        id: loadingToast,
        description: formData.tipo_recurso === "Libro" 
          ? "El libro ha sido asignado al socio correctamente."
          : formData.tipo_recurso === "Equipo"
            ? "El equipo ha sido prestado exitosamente."
            : "El insumo ha sido prestado exitosamente.",
      });
      
      // Limpiar formulario y cerrar modal
      setIsModalOpen(false);
      setFormData({ 
        tipo_recurso: "Libro",
        libro_id: "", 
        activo_id: "",
        insumo_id: "",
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
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDevolucionClick = (prestamo) => {
    let tipoItem = 'Libro';
    if (prestamo.activo_id) tipoItem = 'Equipo';
    if (prestamo.insumo_id) tipoItem = 'Insumo';

    setDevolucionModal({
      isOpen: true,
      prestamoId: prestamo.id,
      libroId: prestamo.libro_id,
      activoId: prestamo.activo_id,
      insumoId: prestamo.insumo_id,
      tipoItem: tipoItem,
      esEquipo: !!prestamo.activo_id,
      observaciones: "",
      libroTitulo: prestamo.libros?.titulo || prestamo.activos?.nombre || prestamo.insumos?.nombre || "Recurso",
      socioNombre: prestamo.socios?.nombre_completo || "Socio",
      cantidad: prestamo.cantidad || 1,
      unidadesDanas: 0 // Inicializado en 0 por defecto
    });
  };

  const confirmarDevolucion = async (e) => {
    e.preventDefault();

    // Validación: Si hay unidades dañadas, las observaciones son obligatorias
    if (devolucionModal.unidadesDanas > 0 && !devolucionModal.observaciones.trim()) {
      toast.error("Campo obligatorio", {
        description: "Por favor, detalle los daños en las observaciones.",
      });
      return;
    }

    const loadingToast = toast.loading("Procesando devolución...");
    setIsSubmitting(true);
    
    try {
      // INTENCIÓN: Invocar la RPC 'procesar_devolucion' centralizada en el servidor.
      // POR QUÉ: Permite que el servidor maneje atómicamente el stock, la bitácora y el ingreso a taller.
      const observacionesFinales = devolucionModal.observaciones.trim() || null;
      const { data, error } = await supabase.rpc('procesar_devolucion', {
        p_prestamo_id: devolucionModal.prestamoId,
        p_perfil_id: user?.id,
        p_observaciones: observacionesFinales,
        p_cantidad_a_taller: Number(devolucionModal.unidadesDanas),
        p_libro_id: devolucionModal.libroId || null,
        p_activo_id: devolucionModal.activoId || null,
        p_insumo_id: devolucionModal.insumoId || null
      });

      if (error) throw error;

      toast.success(`¡Recepción exitosa!`, {
        id: loadingToast,
        description: devolucionModal.unidadesDanas > 0 
          ? `Se han enviado ${devolucionModal.unidadesDanas} unidades al taller.`
          : "El recurso se ha reintegrado al inventario correctamente.",
      });
      
      setDevolucionModal({ 
        isOpen: false, 
        prestamoId: null, 
        libroId: null, 
        activoId: null, 
        insumoId: null,
        tipoItem: 'Libro',
        esEquipo: false, 
        observaciones: "", 
        libroTitulo: "", 
        socioNombre: "", 
        cantidad: 1,
        unidadesDanas: 0 
      });
      await cargarDatos();
    } catch (error) {
      toast.error("Error al devolver", {
        id: loadingToast,
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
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

  // Encontrar el recurso seleccionado para validar si tiene stock
  const itemSeleccionado = useMemo(() => {
    if (formData.tipo_recurso === "Libro" && formData.libro_id) {
      return libros.find(l => String(l.id) === String(formData.libro_id));
    }
    if (formData.tipo_recurso === "Insumo" && formData.insumo_id) {
      return insumos.find(i => String(i.id) === String(formData.insumo_id));
    }
    return null;
  }, [formData.tipo_recurso, formData.libro_id, formData.insumo_id, libros, insumos]);

  const sinStock = itemSeleccionado && itemSeleccionado.stock_disponible <= 0;
  const stockInsuficiente = itemSeleccionado && formData.cantidad > itemSeleccionado.stock_disponible;

  // Filtrar préstamos y historial según el buscador
  const term = normalizeString(searchTerm);

  const prestamosFiltrados = prestamos.filter(p => {
    // Ya no mostramos devueltos en la vista de vigentes
    if (p.estado === 'Devuelto') return false;
    
    // Filtro por tipo de recurso (Híbrido para vigentes)
    if (filtroTipoRecurso === "Libros" && !p.libro_id) return false;
    if (filtroTipoRecurso === "Equipos" && !p.activo_id) return false;
    if (filtroTipoRecurso === "Insumos" && !p.insumo_id) return false;
    
    if (!term) return true;
    const libroMatches = normalizeString(p.libros?.titulo || "").includes(term);
    const activoMatches = normalizeString(p.activos?.nombre || "").includes(term);
    const insumoMatches = normalizeString(p.insumos?.nombre || "").includes(term);
    const socioMatches = normalizeString(p.socios?.nombre_completo || "").includes(term);
    return libroMatches || activoMatches || insumoMatches || socioMatches;
  });

  const historialFiltrado = historial.filter(h => {
    // Filtro por tipo de recurso usando la nueva columna tipo_item
    if (filtroTipoRecurso === "Libros" && h.tipo_item !== 'Libro') return false;
    if (filtroTipoRecurso === "Equipos" && h.tipo_item !== 'Equipo') return false;
    if (filtroTipoRecurso === "Insumos" && h.tipo_item !== 'Insumo') return false;

    if (!term) return true;
    const itemMatches = normalizeString(h.item_nombre || "").includes(term);
    const socioMatches = normalizeString(h.socio || "").includes(term);
    return itemMatches || socioMatches;
  });

  const historialMostrandoSkeleton =
    isHistorialLoading || (mostrarHistorial && !historialCargado);

  return (
    <div className="flex flex-col gap-6">
      {/* Cabecera Estandarizada */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Gestión de <span className="text-blue-700">Préstamos</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            Registra nuevos préstamos y gestiona devoluciones de recursos.
          </p>
        </div>
        
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto shadow-lg bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 px-6 rounded-xl transition-all"
          aria-haspopup="dialog"
        >
          <Handshake className="mr-2" size={20} aria-hidden="true" />
          Nuevo Préstamo
        </Button>
      </div>

      {/* Buscador Inteligente y Filtros */}
      <div className="flex flex-col gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
          </div>
          <Input
            type="text"
            placeholder="Buscar por nombre del socio o título del libro..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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
              {["Todos", "Libros", "Equipos", "Insumos"].map((tipo) => (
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
                            <div className={`p-2 rounded-lg ${prestamo.activo_id ? 'bg-amber-100/40 text-amber-600' : prestamo.insumo_id ? 'bg-orange-100/40 text-orange-600' : 'bg-blue-100/40 text-blue-600'}`}>
                              {prestamo.activo_id ? <Monitor size={16} /> : prestamo.insumo_id ? <Package size={16} /> : <BookOpen size={16} />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-gray-900 leading-tight">
                                {prestamo.libros?.titulo || prestamo.activos?.nombre || prestamo.insumos?.nombre || 'Recurso Desconocido'}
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
                            <div className={`p-2 rounded-lg ${prestamo.activo_id ? 'bg-amber-100/40 text-amber-600' : prestamo.insumo_id ? 'bg-orange-100/40 text-orange-600' : 'bg-blue-100/40 text-blue-600'}`}>
                              {prestamo.activo_id ? <Monitor size={18} /> : prestamo.insumo_id ? <Package size={18} /> : <BookOpen size={18} />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-gray-900 leading-tight">
                                {prestamo.libros?.titulo || prestamo.activos?.nombre || prestamo.insumos?.nombre || 'Recurso Desconocido'}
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
                {historialMostrandoSkeleton ? (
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
                            <div className={`p-2 rounded-lg ${h.tipo_item === 'Equipo' ? 'bg-amber-100/40 text-amber-600' : h.tipo_item === 'Insumo' ? 'bg-orange-100/40 text-orange-600' : 'bg-blue-100/40 text-blue-600'}`}>
                              {h.tipo_item === 'Equipo' ? <Monitor size={16} /> : h.tipo_item === 'Insumo' ? <Package size={16} /> : <BookOpen size={16} />}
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
                {historialMostrandoSkeleton ? (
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
                            <div className={`p-2 rounded-lg ${h.tipo_item === 'Equipo' ? 'bg-amber-100/40 text-amber-600' : h.tipo_item === 'Insumo' ? 'bg-orange-100/40 text-orange-600' : 'bg-blue-100/40 text-blue-600'}`}>
                              {h.tipo_item === 'Equipo' ? <Monitor size={18} /> : h.tipo_item === 'Insumo' ? <Package size={18} /> : <BookOpen size={18} />}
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
                                {h.tipo_item === 'Equipo' ? 'Serie: ' : h.tipo_item === 'Insumo' ? 'ID: ' : 'ISBN: '}{h.identificador}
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
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
              formData.tipo_recurso === "Insumo" 
                ? "bg-white text-blue-700 shadow-sm" 
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => setFormData({ ...formData, tipo_recurso: "Insumo" })}
          >
            📦 Insumo
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          
          <div className="flex flex-col gap-2 relative">
            <label htmlFor="socio_id" className="font-bold text-gray-700 text-lg">
              Seleccionar Socio (Alumno/Profesor)
            </label>
              
              <div className="flex gap-2">
                {/* Combobox Predictivo para Socios */}
                <div className="relative flex-1">
                  <button
                    type="button"
                    onClick={() => setIsSocioComboboxOpen(!isSocioComboboxOpen)}
                    className="w-full h-12 flex items-center justify-between px-4 bg-white border border-gray-300 rounded-lg text-left transition-all focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <span className={`truncate ${!formData.socio_id ? 'text-gray-400' : 'text-gray-900 font-medium'}`}>
                      {socioSeleccionadoLabel}
                    </span>
                    <Search size={16} className="text-gray-400" />
                  </button>

                  {isSocioComboboxOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-[60] animate-in fade-in zoom-in-95 duration-200">
                      <div className="p-3 border-b border-gray-100">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <input
                            autoFocus
                            type="text"
                            placeholder="Buscar por nombre o RUT..."
                            className="w-full pl-9 pr-4 py-2 bg-gray-50 border-none rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={socioSearch}
                            onChange={(e) => setSocioSearch(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="max-h-60 overflow-y-auto p-1">
                        {sociosFiltradosOrdenados.length === 0 ? (
                          <div className="p-4 text-center text-sm text-gray-500 italic">No se encontraron socios.</div>
                        ) : (
                          sociosFiltradosOrdenados.map((socio) => {
                            const isSelected = formData.socio_id === socio.id;
                            return (
                              <button
                                key={socio.id}
                                type="button"
                                onClick={() => {
                                  setFormData({ ...formData, socio_id: socio.id });
                                  setIsSocioComboboxOpen(false);
                                  setSocioSearch("");
                                }}
                                className={`w-full flex flex-col p-3 text-left rounded-lg transition-colors mb-0.5 ${
                                  isSelected ? 'bg-blue-50 text-blue-800' : 'hover:bg-gray-50'
                                }`}
                              >
                                <div className="flex justify-between items-start w-full">
                                  <span className="font-bold text-sm leading-tight">{socio.nombre_completo}</span>
                                  {sociosDeudores.some(d => d.rut === socio.rut) && (
                                    <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-sm font-bold flex items-center gap-1 shrink-0 ml-2">
                                      <AlertCircle size={10} /> Deudor
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center justify-between mt-1">
                                  <span className="text-xs text-gray-500">{socio.rut}</span>
                                  {socio.curso && (
                                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-bold">
                                      {socio.curso}
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative" ref={socioFilterRef}>
                  <button
                    type="button"
                    onClick={() => setIsSocioFilterOpen((v) => !v)}
                    className="relative inline-flex items-center justify-center h-12 w-12 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Filtrar socios"
                    aria-haspopup="menu"
                    aria-expanded={isSocioFilterOpen}
                  >
                    <SlidersHorizontal size={18} />
                    {(filtroTipoSocio !== "Todos" || filtroCursoSocio !== "Todos") ? (
                      <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-white" />
                    ) : null}
                  </button>

                  {isSocioFilterOpen ? (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden z-50"
                    >
                      <div className="p-3 border-b border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tipo de Socio</p>
                      </div>
                      <div className="p-1">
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
                                if (opt.value !== "Estudiante") setFiltroCursoSocio("Todos");
                                // No cerramos aquí para permitir elegir curso
                              }}
                              className={`w-full flex items-center justify-between px-4 py-2 text-left text-sm font-semibold rounded-lg ${
                                isSelected ? "bg-blue-50 text-blue-800" : "text-gray-800 hover:bg-gray-50"
                              }`}
                            >
                              <span>{opt.label}</span>
                              {isSelected ? <Check size={18} /> : null}
                            </button>
                          );
                        })}
                      </div>

                      {filtroTipoSocio === "Estudiante" && (
                        <>
                          <div className="p-3 border-t border-b border-gray-100 bg-gray-50">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Curso</p>
                          </div>
                          <div className="max-h-48 overflow-y-auto p-1">
                            <button
                              type="button"
                              onClick={() => setFiltroCursoSocio("Todos")}
                              className={`w-full flex items-center justify-between px-4 py-2 text-left text-sm font-semibold rounded-lg ${
                                filtroCursoSocio === "Todos" ? "bg-blue-50 text-blue-800" : "text-gray-800 hover:bg-gray-50"
                              }`}
                            >
                              <span>Todos los cursos</span>
                              {filtroCursoSocio === "Todos" ? <Check size={18} /> : null}
                            </button>
                            {CURSOS_MARTA_BRUNET.map((curso) => (
                              <button
                                key={curso}
                                type="button"
                                onClick={() => setFiltroCursoSocio(curso)}
                                className={`w-full flex items-center justify-between px-4 py-2 text-left text-sm font-semibold rounded-lg ${
                                  filtroCursoSocio === curso ? "bg-blue-50 text-blue-800" : "text-gray-800 hover:bg-gray-50"
                                }`}
                              >
                                <span>{curso}</span>
                                {filtroCursoSocio === curso ? <Check size={18} /> : null}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>

              {sociosFiltradosOrdenados.length === 0 && (filtroTipoSocio !== "Todos" || socioSearch) && (
                <p className="text-[10px] text-orange-600 font-bold mt-1 italic">
                  No se encontraron resultados con los filtros actuales.
                </p>
              )}

              {/* Alerta de Deudor */}
              {formData.socio_id && sociosDeudores.some(d => d.rut === socios.find(s => s.id === formData.socio_id)?.rut) && (
                <div className="col-span-full mt-2 bg-red-50 border-l-4 border-red-500 p-3 rounded-r-lg flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="text-red-500 mt-0.5 shrink-0" size={20} />
                  <div>
                    <h4 className="text-red-800 font-bold text-sm">Socio con Deuda Activa</h4>
                    <p className="text-red-700 text-xs mt-0.5">
                      Este usuario tiene préstamos con fecha de devolución vencida. Considera regularizar su situación antes de registrar un nuevo préstamo.
                    </p>
                  </div>
                </div>
              )}
            </div>

        {formData.tipo_recurso === "Libro" && (
          <>
            <div className="flex flex-col gap-2 relative">
              <label htmlFor="libro_id" className="font-bold text-gray-700 text-lg">
                Seleccionar Libro
              </label>
              
              {/* Combobox Predictivo para Libros */}
              <div className="relative">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsComboboxOpen(!isComboboxOpen)}
                    className={`flex-1 h-12 flex items-center justify-between px-4 bg-white border rounded-lg text-left transition-all focus:ring-2 focus:ring-blue-500 outline-none ${
                      sinStock ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <span className={`truncate ${!formData.libro_id ? 'text-gray-400' : 'text-gray-900 font-medium'}`}>
                      {itemSeleccionadoLabel}
                    </span>
                    <Search size={16} className="text-gray-400" />
                  </button>

                  <div className="relative" ref={recursoFilterRef}>
                    <button
                      type="button"
                      onClick={() => setIsRecursoFilterOpen(!isRecursoFilterOpen)}
                      className={`h-12 w-12 flex items-center justify-center border rounded-lg transition-all ${
                        filtroMateriaRecurso !== "Todas" ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100" : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      <SlidersHorizontal size={18} />
                      {filtroMateriaRecurso !== "Todas" && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
                      )}
                    </button>

                    {isRecursoFilterOpen && (
                      <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-[70] animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-3 border-b border-gray-100">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Filtrar por Materia</p>
                        </div>
                        <div className="max-h-60 overflow-y-auto p-1">
                          {[{ value: "Todas", label: "Todas las materias" }, ...MATERIAS_CRA].map((m) => {
                            const val = m.value === "Todas" ? "Todas" : m.label;
                            const isSelected = filtroMateriaRecurso === val;
                            return (
                              <button
                                key={m.value}
                                type="button"
                                onClick={() => {
                                  setFiltroMateriaRecurso(val);
                                  setIsRecursoFilterOpen(false);
                                  setIsComboboxOpen(true); // Abrir combobox al filtrar
                                }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-sm font-semibold rounded-lg ${
                                  isSelected ? "bg-blue-50 text-blue-800" : "text-gray-800 hover:bg-gray-50"
                                }`}
                              >
                                <span>{m.label}</span>
                                {isSelected && <Check size={16} />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {isComboboxOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-[60] animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-3 border-b border-gray-100">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          autoFocus
                          type="text"
                          placeholder="Escribe título, autor o ISBN..."
                          className="w-full pl-9 pr-4 py-2 bg-gray-50 border-none rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          value={comboboxSearch}
                          onChange={(e) => setComboboxSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto p-1">
                      {itemsFiltradosCombobox.length === 0 ? (
                        <div className="p-4 text-center text-sm text-gray-500 italic">No se encontraron resultados.</div>
                      ) : (
                        itemsFiltradosCombobox.map((libro) => {
                          const isSelected = formData.libro_id === libro.id;
                          const noStock = libro.stock_disponible <= 0;
                          return (
                            <button
                              key={libro.id}
                              type="button"
                              disabled={noStock}
                              onClick={() => {
                                setFormData({ ...formData, libro_id: libro.id, cantidad: 1 });
                                setIsComboboxOpen(false);
                                setComboboxSearch("");
                              }}
                              className={`w-full flex flex-col p-3 text-left rounded-lg transition-colors mb-0.5 ${
                                isSelected ? 'bg-blue-50 text-blue-800' : noStock ? 'opacity-40 grayscale cursor-not-allowed' : 'hover:bg-gray-50'
                              }`}
                            >
                              <span className="font-bold text-sm leading-tight">{libro.titulo}</span>
                              <div className="flex items-center justify-between mt-1">
                                <span className="text-xs text-gray-500">{libro.autor || 'Autor desconocido'}</span>
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                  noStock ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                }`}>
                                  Disp: {libro.stock_disponible}
                                </span>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {sinStock && (
                <p className="text-red-600 font-bold text-sm mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> Este libro no tiene stock disponible.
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
                <p className="text-orange-600 font-bold text-sm flex items-center gap-1">
                  <AlertCircle size={14} /> Solo quedan {itemSeleccionado.stock_disponible} unidades.
                </p>
              )}
            </div>
          </>
        )}

        {formData.tipo_recurso === "Equipo" && (
          <>
            <div className="flex flex-col gap-2 relative">
              <label htmlFor="activo_id" className="font-bold text-gray-700 text-lg">
                Seleccionar Equipo
              </label>

              {/* Combobox Predictivo para Equipos */}
              <div className="relative">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsComboboxOpen(!isComboboxOpen)}
                    className="flex-1 h-12 flex items-center justify-between px-4 bg-white border border-gray-300 rounded-lg text-left transition-all focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <span className={`truncate ${!formData.activo_id ? 'text-gray-400' : 'text-gray-900 font-medium'}`}>
                      {itemSeleccionadoLabel}
                    </span>
                    <Search size={16} className="text-gray-400" />
                   </button>
 
                   <div className="relative" ref={equipoFilterRef}>
                     <button
                       type="button"
                      onClick={() => setIsEquipoFilterOpen(!isEquipoFilterOpen)}
                      className={`h-12 w-12 flex items-center justify-center border rounded-lg transition-all ${
                        filtroTipoEquipo !== "Todas" ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100" : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      <SlidersHorizontal size={18} />
                      {filtroTipoEquipo !== "Todas" && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
                      )}
                    </button>

                    {isEquipoFilterOpen && (
                      <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-[70] animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-3 border-b border-gray-100">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Filtrar por Tipo</p>
                        </div>
                        <div className="max-h-60 overflow-y-auto p-1">
                          {[{ value: "Todas", label: "Todos los tipos" }, ...CATEGORIAS_ACTIVOS].map((cat) => {
                            const isSelected = filtroTipoEquipo === cat.value;
                            return (
                              <button
                                key={cat.value}
                                type="button"
                                onClick={() => {
                                  setFiltroTipoEquipo(cat.value);
                                  setIsEquipoFilterOpen(false);
                                  setIsComboboxOpen(true); // Abrir combobox al filtrar
                                }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-sm font-semibold rounded-lg ${
                                  isSelected ? "bg-blue-50 text-blue-800" : "text-gray-800 hover:bg-gray-50"
                                }`}
                              >
                                <span>{cat.label}</span>
                                {isSelected && <Check size={16} />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {isComboboxOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-[60] animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-3 border-b border-gray-100">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          autoFocus
                          type="text"
                          placeholder="Escribe nombre o serie del equipo..."
                          className="w-full pl-9 pr-4 py-2 bg-gray-50 border-none rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          value={comboboxSearch}
                          onChange={(e) => setComboboxSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto p-1">
                      {itemsFiltradosCombobox.length === 0 ? (
                        <div className="p-4 text-center text-sm text-gray-500 italic">No hay equipos disponibles.</div>
                      ) : (
                        itemsFiltradosCombobox.map((activo) => {
                          const isSelected = formData.activo_id === activo.id;
                          return (
                            <button
                              key={activo.id}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, activo_id: activo.id });
                                setIsComboboxOpen(false);
                                setComboboxSearch("");
                              }}
                              className={`w-full flex flex-col p-3 text-left rounded-lg transition-colors mb-0.5 ${
                                isSelected ? 'bg-blue-50 text-blue-800' : 'hover:bg-gray-50'
                              }`}
                            >
                              <span className="font-bold text-sm leading-tight">{activo.nombre}</span>
                              <span className="text-[10px] text-gray-500 font-mono mt-1">Serie: {activo.numero_serie || 'N/A'}</span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <label htmlFor="observaciones_equipo" className="font-bold text-gray-700 text-lg">
                Observaciones iniciales
              </label>
              <Input 
                id="observaciones_equipo"
                value={formData.observaciones}
                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                placeholder="Ej. Se entrega con cable HDMI y control"
              />
            </div>
          </>
        )}

        {formData.tipo_recurso === "Insumo" && (
          <>
            <div className="flex flex-col gap-2 relative">
              <label htmlFor="insumo_id" className="font-bold text-gray-700 text-lg">
                Seleccionar Insumo
              </label>

              {/* Combobox Predictivo para Insumos */}
              <div className="relative">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsComboboxOpen(!isComboboxOpen)}
                    className="flex-1 h-12 flex items-center justify-between px-4 bg-white border border-gray-300 rounded-lg text-left transition-all focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <span className={`truncate ${!formData.insumo_id ? 'text-gray-400' : 'text-gray-900 font-medium'}`}>
                      {itemSeleccionadoLabel}
                    </span>
                    <Search size={16} className="text-gray-400" />
                   </button>
                </div>

                {isComboboxOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-[60] animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-3 border-b border-gray-100">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          autoFocus
                          type="text"
                          placeholder="Escribe nombre o descripción del insumo..."
                          className="w-full pl-9 pr-4 py-2 bg-gray-50 border-none rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          value={comboboxSearch}
                          onChange={(e) => setComboboxSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto p-1">
                      {itemsFiltradosCombobox.length === 0 ? (
                        <div className="p-4 text-center text-sm text-gray-500 italic">No hay insumos disponibles.</div>
                      ) : (
                        itemsFiltradosCombobox.map((insumo) => {
                          const isSelected = formData.insumo_id === insumo.id;
                          return (
                            <button
                              key={insumo.id}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, insumo_id: insumo.id, cantidad: 1 });
                                setIsComboboxOpen(false);
                                setComboboxSearch("");
                              }}
                              className={`w-full flex flex-col p-3 text-left rounded-lg transition-colors mb-0.5 ${
                                isSelected ? 'bg-blue-50 text-blue-800' : 'hover:bg-gray-50'
                              }`}
                            >
                              <span className="font-bold text-sm leading-tight">{insumo.nombre}</span>
                              <div className="flex items-center justify-between mt-1">
                                <span className="text-[10px] text-gray-500 font-mono mt-1 truncate max-w-[200px]">{insumo.descripcion || 'N/A'}</span>
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full bg-green-100 text-green-700`}>
                                  Disp: {insumo.stock_disponible}
                                </span>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <label htmlFor="cantidad_insumo" className="font-bold text-gray-700 text-lg">
                Cantidad a Prestar
              </label>
              <Input 
                id="cantidad_insumo"
                type="number"
                inputMode="numeric"
                min="1"
                value={formData.cantidad}
                onChange={(e) => setFormData({ ...formData, cantidad: parseInt(e.target.value) || 1 })}
                onFocus={(e) => e.target.select()}
                required 
                className={stockInsuficiente ? 'border-orange-500 focus:ring-orange-500' : ''}
              />
              {stockInsuficiente && itemSeleccionado && (
                <p className="text-orange-600 font-bold text-sm flex items-center gap-1">
                  <AlertCircle size={14} /> Solo quedan {itemSeleccionado.stock_disponible} unidades disponibles.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="observaciones_insumo" className="font-bold text-gray-700 text-lg">
                Observaciones iniciales
              </label>
              <Input 
                id="observaciones_insumo"
                value={formData.observaciones}
                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                placeholder="Ej. Insumo consumible/prestable entregado."
              />
            </div>
          </>
        )}

            <div className="flex flex-col gap-2">
              <label htmlFor="fecha_devolucion" className="font-bold text-gray-700 text-lg">
                Fecha de Devolución Sugerida
              </label>
              <input 
                id="fecha_devolucion"
                type="date"
                className="w-full input-date-dark"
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
                  (formData.tipo_recurso === "Libro" || formData.tipo_recurso === "Insumo") && (sinStock || stockInsuficiente) 
                    ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={
                  isSubmitting ||
                  !formData.socio_id || 
                  (formData.tipo_recurso === "Libro" && (sinStock || stockInsuficiente || !formData.libro_id)) ||
                  (formData.tipo_recurso === "Equipo" && !formData.activo_id) ||
                  (formData.tipo_recurso === "Insumo" && (sinStock || stockInsuficiente || !formData.insumo_id))
                }
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin mr-2" />
                    <span>Procesando...</span>
                  </>
                ) : (
                  "Confirmar Préstamo"
                )}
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
              <span className="font-bold">{devolucionModal.tipoItem}:</span> {devolucionModal.libroTitulo}
            </p>
            <p className="text-gray-800 text-lg mb-1">
              <span className="font-bold">Socio:</span> {devolucionModal.socioNombre}
            </p>
            <p className="text-blue-700 font-bold text-lg border-t border-blue-200 pt-2 mt-2">
              Cantidad a recibir: {devolucionModal.cantidad}
            </p>
          </div>

          {/* Gestión de Daños */}
          <div className={`flex flex-col gap-4 p-4 border rounded-lg transition-colors ${
            devolucionModal.unidadesDanas > 0 ? 'border-orange-300 bg-orange-50' : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="flex flex-col gap-2">
              <label htmlFor="unidadesDanas" className="font-bold text-gray-700 text-lg flex items-center gap-2">
                <Wrench size={20} className={devolucionModal.unidadesDanas > 0 ? "text-orange-600" : "text-gray-400"} />
                {devolucionModal.tipoItem === 'Equipo' ? '¿Equipo con falla para el taller?' : '¿Unidades dañadas para el taller?'}
              </label>
              <Input
                id="unidadesDanas"
                type="number"
                inputMode="numeric"
                min="0"
                max={devolucionModal.cantidad}
                value={devolucionModal.unidadesDanas}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  setDevolucionModal({ 
                    ...devolucionModal, 
                    unidadesDanas: Math.min(devolucionModal.cantidad, Math.max(0, val))
                  });
                }}
                onFocus={(e) => e.target.select()}
                className={`text-lg font-bold ${
                  devolucionModal.unidadesDanas > 0 
                    ? "bg-white border-orange-300 focus:ring-orange-500 text-orange-700" 
                    : "bg-white border-gray-300 focus:ring-blue-500"
                }`}
              />
              <p className="text-sm text-gray-500">
                {devolucionModal.unidadesDanas === 0 
                  ? "Deje en 0 si todo se entrega en buen estado."
                  : devolucionModal.tipoItem === 'Equipo'
                    ? "El equipo se enviará a taller para revisión técnica."
                    : `Se enviarán ${devolucionModal.unidadesDanas} unidades a taller y ${devolucionModal.cantidad - devolucionModal.unidadesDanas} al stock.`}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="observaciones" className="font-bold text-gray-700 text-lg">
              Condición del {devolucionModal.tipoItem.toLowerCase()} / Observaciones {devolucionModal.unidadesDanas > 0 ? <span className="text-red-500">(Obligatorio)</span> : '(Opcional)'}
            </label>
            <SelectorHibrido
              id="observaciones"
              name="observaciones"
              options={
                devolucionModal.unidadesDanas > 0 
                ? (devolucionModal.tipoItem === 'Equipo' 
                  ? ["Equipo no enciende", "Pantalla dañada/trizada", "Cargador/Cables dañados", "Teclado/Mouse con fallas", "Golpe/Daño físico externo", "Falla de software/lentitud"]
                  : devolucionModal.tipoItem === 'Insumo'
                  ? ["Insumo agotado", "Envase dañado/roto", "Insumo sucio/inutilizable", "Partes faltantes"]
                  : ["Portada/Lomo dañado", "Hojas sueltas o rayadas", "Libro mojado/manchado", "Páginas faltantes"])
                : (devolucionModal.tipoItem === 'Equipo'
                  ? ["Equipo operativo y limpio", "Sin daños físicos", "Cables y accesorios completos", "Funcionamiento normal"]
                  : devolucionModal.tipoItem === 'Insumo'
                  ? ["Insumo devuelto en buen estado", "Paquete completo", "Sin uso aparente", "Resto de insumo devuelto"]
                  : ["Todo en buen estado", "Desgaste normal", "Leve desgaste en lomo", "Leído y devuelto"])
              }
              defaultValue={devolucionModal.observaciones}
              onChange={(val) => setDevolucionModal({ ...devolucionModal, observaciones: val })}
              required={devolucionModal.unidadesDanas > 0}
              placeholder={devolucionModal.unidadesDanas > 0 ? "Describa el problema detectado..." : "Ej: Todo en buen estado, desgaste normal, etc."}
              className={devolucionModal.unidadesDanas > 0 && !devolucionModal.observaciones.trim() ? 'border-orange-400 focus:ring-orange-500' : 'border-gray-300'}
            />
            <p className="text-sm text-gray-500">
              {devolucionModal.unidadesDanas > 0 
                ? `El detalle de la falla o daño es obligatorio para el taller.`
                : "Información adicional opcional sobre el estado de la entrega."}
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
              className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  <span>Registrando...</span>
                </>
              ) : (
                "Confirmar Recepción"
              )}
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
                  <FileText size={16} /> {detalleModal.registro.tipo_item || (detalleModal.registro.activo_id ? 'Equipo' : detalleModal.registro.insumo_id ? 'Insumo' : 'Libro')}
                </h4>
                
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-bold text-gray-900 leading-tight">
                    {detalleModal.registro.item_nombre || detalleModal.registro.libro || 'Desconocido'}
                  </p>
                  <p className="text-gray-600 font-medium text-sm">
                    {detalleModal.registro.tipo_item === 'Equipo' || detalleModal.registro.activo_id 
                      ? 'Nº Serie: ' 
                      : detalleModal.registro.tipo_item === 'Insumo' || detalleModal.registro.insumo_id
                      ? 'ID: '
                      : 'ISBN: '} {detalleModal.registro.identificador || detalleModal.registro.libro_isbn || 'N/A'}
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
