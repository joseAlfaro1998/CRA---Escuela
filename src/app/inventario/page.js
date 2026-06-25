"use client";

import { useState, useEffect, useRef } from "react";
import { PlusCircle, BookOpen, Search, Eye, Pencil, AlertTriangle, CheckCircle2, XCircle, Info, Wrench, Camera, Loader2, FileSpreadsheet, TrendingUp, Copy, Calendar, Hash, MapPin, Layers, Activity } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { SelectorHibrido } from "@/components/ui/SelectorHibrido";
import { ScannerCamara } from "@/components/inventario/ScannerCamara";
import GestionMasiva from "@/components/inventario/GestionMasiva";
import { useAuth } from "@/context/AuthContext";
import { librosService } from "@/services/librosService";
import { normalizeString, formatFriendlyDate } from "@/utils/helpers";
import { MATERIAS_CRA } from "@/utils/constants";
import { createClient } from "@/utils/supabase/client";
import { agregarLibroAction, buscarLibroPorIsbnAction } from "./actions";

// INTENCIÓN: Vista principal de Inventario para consultar y agregar libros.
// POR QUÉ: Se implementa en el lado del cliente (use client) porque requiere 
// interactividad (Modal, Formularios) y actualización en tiempo real del estado.
export default function InventarioPage() {
  const { user, loading: authLoading } = useAuth();
  const [libros, setLibros] = useState([]);
  const [librosFiltrados, setLibrosFiltrados] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMasivaOpen, setIsMasivaOpen] = useState(false);
  const [editModal, setEditModal] = useState({ isOpen: false, libro: null });
  const [editBaseline, setEditBaseline] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroStock, setFiltroStock] = useState("Todos"); // "Todos", "Stock Crítico", "Agotado"
  const [filtroMateria, setFiltroMateria] = useState("Todas");
  const [detalleModal, setDetalleModal] = useState({ isOpen: false, libro: null });
  const [extraData, setExtraData] = useState({ loading: false, data: null });
  const [totalPrestamos, setTotalPrestamos] = useState(0);
  const [ultimaRotacion, setUltimaRotacion] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [isCreateSaving, setIsCreateSaving] = useState(false);
  const [isEditSaving, setIsEditSaving] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isbnLookup, setIsbnLookup] = useState({ status: "idle", motivo: "", mensaje: "" });
  const haBuscadoExterno = useRef(false);
  const createSubmitLockRef = useRef(false);
  const editSubmitLockRef = useRef(false);
  
  // Estado para el formulario adaptado al esquema SQL
  const [formData, setFormData] = useState({ 
    titulo: "", 
    autor: "", 
    isbn: "",
    materia: "",
    editorial: "",
    ubicacion: "",
    stock_total: 1 
  });

  const [editFormData, setEditFormData] = useState({
    id: "",
    titulo: "",
    autor: "",
    isbn: "",
    materia: "",
    editorial: "",
    ubicacion: "",
    stock_total: 1,
    cantidad_prestados: 0,
    stock_en_reparacion: 0,
  });

  const normalizeText = (value) => String(value ?? "").trim();
  const getPctDisponible = (libro) => {
    const raw = Number(libro?.porcentaje_disponible);
    if (!Number.isFinite(raw)) return 0;
    return Math.max(0, Math.min(100, raw));
  };
  const resetCreateForm = () => {
    // Limpia el formulario de "Agregar libro" para que no queden datos pegados si se cerró el modal.
    setFormData({ titulo: "", autor: "", isbn: "", materia: "", editorial: "", ubicacion: "", stock_total: 1 });
    setIsbnLookup({ status: "idle", motivo: "", mensaje: "" });
  };

  useEffect(() => {
    if (!authLoading && user) {
      cargarLibros();
    }
  }, [authLoading, user]);

  useEffect(() => {
    aplicarFiltros();
  }, [searchTerm, filtroStock, filtroMateria, libros]);

  useEffect(() => {
    // Si el modal está cerrado, reseteamos el control de búsqueda y salimos.
    if (!detalleModal.isOpen) {
      haBuscadoExterno.current = false;
      setExtraData({ loading: false, data: null });
      setTotalPrestamos(0);
      setUltimaRotacion(null);
      return;
    }

    // Si el modal está abierto y tenemos un ISBN para buscar...
    if (detalleModal.libro?.isbn) {
      // INTENCIÓN: Lógica Local-first para ahorro de consultas (Plan Gratuito).
      // Si el libro ya tiene descripción o portada en la base de datos, los usamos directamente.
      if (detalleModal.libro.descripcion || detalleModal.libro.portada_url) {
        setExtraData({ 
          loading: false, 
          data: {
            description: detalleModal.libro.descripcion,
            pageCount: detalleModal.libro.paginas,
            thumbnail: detalleModal.libro.portada_url,
            publishedDate: detalleModal.libro.anio_publicacion,
            fromDB: true
          } 
        });
      } else if (!haBuscadoExterno.current) {
        // Solo si no hay datos locales Y no hemos buscado externamente en este ciclo,
        // consultamos las APIs externas (Google Books es prioridad).
        fetchExtraData(detalleModal.libro.isbn, detalleModal.libro.id);
      } else {
        // Si ya buscamos y no encontramos nada, nos aseguramos de apagar el loading.
        setExtraData(prev => ({ ...prev, loading: false }));
      }
      
      fetchLibroStats(detalleModal.libro.id);
    }
  }, [detalleModal.isOpen, detalleModal.libro?.id]);

  const fetchLibroStats = async (libroId) => {
    if (!libroId) return;
    setStatsLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc('get_libro_stats', { p_libro_id: libroId });
      
      if (error) {
        console.error("Error cargando RPC get_libro_stats:", error);
        return;
      }

      if (data && data.length > 0) {
        // INTENCIÓN: Postgres devuelve un conjunto de filas (TABLE), por lo que data es un Array.
        // Accedemos al primer elemento del array para obtener las métricas directamente.
        setTotalPrestamos(data[0].total_prestamos ?? 0);
        setUltimaRotacion(data[0].ultima_fecha_prestamo ?? null);
      }
    } catch (error) {
      console.error("Error fetching libro stats:", error);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchExtraData = async (isbn, libroId) => {
    if (haBuscadoExterno.current) return;
    haBuscadoExterno.current = true;
    
    setExtraData(prev => ({ ...prev, loading: true }));
    
    // Controlador de tiempo límite (3500ms)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    try {
      // 1. Intentar con Google Books API primero
      const googleApiKey = process.env.NEXT_PUBLIC_GOOGLE_BOOKS_API_KEY;
      let metadata = null;
      
      try {
        if (googleApiKey) {
          const googleRes = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}&key=${googleApiKey}`, {
            signal: controller.signal
          });
          if (googleRes.ok) {
            const googleData = await googleRes.json();
            if (googleData.totalItems > 0 && googleData.items[0]?.volumeInfo?.description) {
              const info = googleData.items[0].volumeInfo;
              metadata = {
                description: info.description,
                pageCount: info.pageCount || null,
                thumbnail: info.imageLinks?.thumbnail ? info.imageLinks.thumbnail.replace('http://', 'https://') : null,
                publishedDate: info.publishedDate || null
              };
            }
          }
        }

        // 2. Fallback: Open Library si Google no trajo resultados o descripción
        if (!metadata) {
          const olRes = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&jscmd=data&format=json`, {
            signal: controller.signal
          });
          if (olRes.ok) {
            const olData = await olRes.json();
            const bookKey = `ISBN:${isbn}`;
            
            if (olData && olData[bookKey]) {
              const info = olData[bookKey];
              metadata = {
                description: info.excerpts?.[0]?.text || info.notes || null,
                pageCount: info.number_of_pages || null,
                thumbnail: info.cover?.medium || null,
                publishedDate: info.publish_date || null
              };
            }
          }
        }
      } catch (fetchError) {
        // FAIL-SAFE SILENCIOSO: Capturamos timeout (AbortError) o errores de red de forma segura
        console.warn("fetchExtraData advertencia (timeout o red):", fetchError.message);
        // metadata quedará en null, permitiendo que el flujo continúe sin romper la UI
      } finally {
        clearTimeout(timeoutId);
      }

      if (metadata) {
        setExtraData({ loading: false, data: { ...metadata, fromAPI: true } });
        
        // 3. Persistir en la base de datos (Supabase)
        // Actualizamos SIEMPRE que encontremos metadata para asegurar que los datos viejos
        // de Open Library se reemplacen por los nuevos de Google Books.
        if (libroId) {
          const supabase = createClient();
          await supabase
            .from('libros')
            .update({
              descripcion: metadata.description || null,
              portada_url: metadata.thumbnail || null,
              paginas: metadata.pageCount || null,
              anio_publicacion: metadata.publishedDate || null
            })
            .eq('id', libroId);
            
          // Actualizar el estado local para que no vuelva a consultar si se cierra y abre el modal
          setDetalleModal(prev => ({
            ...prev,
            libro: {
              ...prev.libro,
              descripcion: metadata.description || prev.libro.descripcion,
              portada_url: metadata.thumbnail || prev.libro.portada_url,
              paginas: metadata.pageCount || prev.libro.paginas,
              anio_publicacion: metadata.publishedDate || prev.libro.anio_publicacion
            }
          }));
        }
      } else {
        // Ninguna API devolvió datos o hubo timeout
        setExtraData({ loading: false, data: { description: null } });
      }
    } catch (error) {
      // Captura final ultra-segura para que jamás crashee la pantalla
      console.error("Error inesperado en fetchExtraData:", error);
      setExtraData({ loading: false, data: { description: null } });
    }
  };

  const cargarLibros = async ({ showLoading = true } = {}) => {
    if (showLoading) setIsLoading(true);
    try {
      const data = await librosService.obtenerLibros();
      setLibros(data || []); 
    } catch (error) {
      console.error("Error al cargar:", error);
      toast.error("Error de conexión", {
        description: "No se pudieron cargar los libros desde el servidor."
      });
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  const aplicarFiltros = () => {
    let filtrados = [...libros];

    // Filtro por término de búsqueda
    if (searchTerm.trim() !== "") {
      const normalizedTerm = normalizeString(searchTerm);
      filtrados = filtrados.filter(libro => 
        normalizeString(libro.titulo).includes(normalizedTerm) || 
        normalizeString(libro.autor).includes(normalizedTerm) ||
        normalizeString(libro.isbn || "").includes(normalizedTerm)
      );
    }

    // Filtro por estado de stock
    if (filtroStock !== "Todos") {
      filtrados = filtrados.filter(libro => {
        const pct = getPctDisponible(libro);
        if (filtroStock === "Agotado") return pct === 0;
        if (filtroStock === "Stock Crítico") return pct > 0 && pct <= 50;
        if (filtroStock === "Disponible") return pct > 50;
        return true;
      });
    }

    // Filtro por materia
    if (filtroMateria !== "Todas") {
      if (filtroMateria === "Otros") {
        const materiasOficiales = MATERIAS_CRA.map(m => m.label.toLowerCase());
        filtrados = filtrados.filter(libro => {
          const materiaLibro = String(libro.materia || "").trim().toLowerCase();
          return !materiasOficiales.includes(materiaLibro);
        });
      } else {
        filtrados = filtrados.filter(libro => 
          String(libro.materia || "").trim().toLowerCase() === filtroMateria.toLowerCase()
        );
      }
    }

    setLibrosFiltrados(filtrados);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (createSubmitLockRef.current || isCreateSaving) return;

    // Validación simple antes de enviar a la base de datos.
    // La idea es prevenir errores comunes (campos vacíos / ISBN con formato raro).
    const titulo = normalizeText(formData.titulo);
    const autor = normalizeText(formData.autor);
    const isbn = normalizeText(formData.isbn);
    const materia = normalizeText(formData.materia);
    const editorial = normalizeText(formData.editorial);
    const ubicacion = normalizeText(formData.ubicacion);
    const stockTotal = parseInt(formData.stock_total) || 0;

    if (!titulo || !autor || !isbn || !ubicacion) {
      toast.error("Campos obligatorios", {
        description: "Completa el título, autor, ISBN y ubicación antes de guardar.",
      });
      return;
    }

    const normalizedIsbn = isbn.replace(/[\s-]/g, "");
    if (!/^\d{10}(\d{3})?$/.test(normalizedIsbn)) {
      toast.error("ISBN inválido", {
        description: "Ingresa un ISBN de 10 o 13 dígitos.",
      });
      return;
    }

    if (stockTotal < 1) {
      toast.error("Stock inválido", {
        description: "La cantidad debe ser al menos 1.",
      });
      return;
    }

    createSubmitLockRef.current = true;
    const loadingToast = toast.loading("Guardando libro...");
    setIsCreateSaving(true);
    try {
      // Mapear los datos del formulario al esquema de la BD (stock_disponible inicia igual a stock_total)
      const nuevoLibro = {
        ...formData,
        titulo,
        autor,
        isbn: normalizedIsbn,
        materia,
        editorial,
        ubicacion,
        stock_total: stockTotal,
        stock_disponible: stockTotal
      };
      
      // Llamada a Server Action en lugar del servicio cliente
      await agregarLibroAction(nuevoLibro);
      toast.success("¡Libro agregado correctamente!", {
        id: loadingToast,
      });
      setIsModalOpen(false);
      resetCreateForm();
      void cargarLibros({ showLoading: false });
    } catch (error) {
      toast.error("Error al guardar", {
        id: loadingToast,
        description: error.message || "No se pudo conectar con la base de datos.",
      });
      // Fallback local si falla BD (opcional, podrías solo mostrar error)
      // setLibros((prev) => [...prev, { ...formData, stock_disponible: formData.stock_total, id: Date.now() }]);
    } finally {
      setIsCreateSaving(false);
      createSubmitLockRef.current = false;
    }
  };

  const openEdit = (libro) => {
    setEditBaseline({
      id: String(libro?.id ?? ""),
      titulo: normalizeText(libro?.titulo),
      autor: normalizeText(libro?.autor),
      isbn: normalizeText(libro?.isbn),
      materia: normalizeText(libro?.materia),
      editorial: normalizeText(libro?.editorial),
      ubicacion: normalizeText(libro?.ubicacion),
      stock_total: parseInt(libro?.stock_total) || 0,
    });
    setEditFormData({
      id: String(libro?.id ?? ""),
      titulo: String(libro?.titulo ?? ""),
      autor: String(libro?.autor ?? ""),
      isbn: String(libro?.isbn ?? ""),
      materia: String(libro?.materia ?? ""),
      editorial: String(libro?.editorial ?? ""),
      ubicacion: String(libro?.ubicacion ?? ""),
      stock_total: parseInt(libro?.stock_total) || 0,
      cantidad_prestados: parseInt(libro?.cantidad_prestados) || 0,
      stock_en_reparacion: parseInt(libro?.stock_en_reparacion) || 0,
    });
    setEditModal({ isOpen: true, libro });
  };

  const procesarIsbn = async (isbnVal) => {
    if (!isbnVal) return;
    const cleanIsbn = String(isbnVal).replace(/[^0-9Xx]/g, "").toUpperCase();
    if (!cleanIsbn) return;
    setIsbnLookup({ status: "loading", motivo: "", mensaje: "" });
    const loadingToast = toast.loading("Buscando información del libro...");
    
    try {
      // Delegamos la búsqueda directamente al servidor para asegurar el orden (Google Books -> Open Library)
      const resultado = await buscarLibroPorIsbnAction(cleanIsbn);
      
      if (resultado.exito) {
        toast.success(`¡Libro encontrado! (${resultado.fuente === 'google_books' ? 'Google Books' : 'Open Library'})`, { id: loadingToast });
        setIsbnLookup({ status: "found", motivo: "", mensaje: "" });
        
        // Intentar detectar materia si no tenemos una asignada y la API nos dio un título
        let detectedMateria = "";
        if (!formData.materia) {
          const materiaOptions = ["Novela", "Educación", "Cuento", "Historia", "Ciencias", "Ética", "Filosofía"];
          const tituloLower = (resultado.titulo || "").toLowerCase();
          for (const m of materiaOptions) {
            if (tituloLower.includes(m.toLowerCase())) {
              detectedMateria = m;
              break;
            }
          }
        }

        setFormData((prev) => ({
          ...prev,
          titulo: resultado.titulo || prev.titulo,
          autor: resultado.autor || prev.autor,
          materia: detectedMateria || prev.materia,
          isbn: cleanIsbn
        }));

        // Foco en Ubicación para agilizar el flujo de carga
        setTimeout(() => {
          const ubicacionSelect = document.getElementById("ubicacion");
          if (ubicacionSelect) ubicacionSelect.focus();
        }, 150);
      } else {
        toast.error("No encontrado", {
          id: loadingToast,
          description: resultado.mensaje || "Ingrese los datos manualmente."
        });
        setIsbnLookup({
          status: "error",
          motivo: resultado.motivo || "not_found",
          mensaje: resultado.mensaje || "Ingrese los datos manualmente.",
        });
      }
    } catch (err) {
      console.error("Error ISBN Lookup:", err);
      toast.error("Error de búsqueda", { id: loadingToast, description: "Hubo un error al conectar con los servicios de búsqueda." });
      setIsbnLookup({
        status: "error",
        motivo: "service_issue",
        mensaje: "Error de conexión.",
      });
    }
  };

  const handleScan = async (isbn) => {
    setIsScannerOpen(false);
    const cleanIsbn = String(isbn ?? "").replace(/[^0-9Xx]/g, "").toUpperCase();
    setFormData((prev) => ({ ...prev, isbn: cleanIsbn }));
    await procesarIsbn(cleanIsbn);
  };

  const handleIsbnKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // Si el escáner de pistola envía el Enter muy rápido, aseguramos que capture todo el valor
      setTimeout(() => {
        procesarIsbn(e.target.value);
      }, 50);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (editSubmitLockRef.current || isEditSaving) return;
    const minStock = (parseInt(editFormData.cantidad_prestados) || 0) + (parseInt(editFormData.stock_en_reparacion) || 0);
    const stockTotal = parseInt(editFormData.stock_total) || 0;

    if (stockTotal < minStock) {
      toast.error("Stock inválido", {
        description: `El stock total no puede ser menor que lo ya comprometido (prestados + mantención = ${minStock}).`,
      });
      return;
    }

    editSubmitLockRef.current = true;
    const loadingToast = toast.loading("Guardando cambios...");
    setIsEditSaving(true);
    try {
      await librosService.editarLibro({
        id: editFormData.id,
        titulo: editFormData.titulo,
        autor: editFormData.autor,
        isbn: editFormData.isbn,
        materia: editFormData.materia,
        editorial: editFormData.editorial,
        ubicacion: editFormData.ubicacion,
        stock_total: stockTotal,
        cantidad_prestados: editFormData.cantidad_prestados,
        stock_en_reparacion: editFormData.stock_en_reparacion,
      });

      toast.success("Libro actualizado.", { id: loadingToast });
      setEditModal({ isOpen: false, libro: null });
      setEditBaseline(null);
      await cargarLibros();
    } catch (error) {
      toast.error("No se pudo actualizar el libro.", {
        id: loadingToast,
        description: error.message || "Error al guardar cambios.",
      });
    } finally {
      setIsEditSaving(false);
      editSubmitLockRef.current = false;
    }
  };

  const editMinStock =
    (parseInt(editFormData.cantidad_prestados) || 0) +
    (parseInt(editFormData.stock_en_reparacion) || 0);
  const editStockTotal = parseInt(editFormData.stock_total) || 0;
  const isEditStockInvalid = editStockTotal < editMinStock;
  const hasEditChanges = (() => {
    if (!editBaseline || !editModal.isOpen) return false;
    return (
      String(editFormData.id ?? "") !== editBaseline.id ||
      normalizeText(editFormData.titulo) !== editBaseline.titulo ||
      normalizeText(editFormData.autor) !== editBaseline.autor ||
      normalizeText(editFormData.isbn) !== editBaseline.isbn ||
      normalizeText(editFormData.materia) !== editBaseline.materia ||
      normalizeText(editFormData.editorial) !== editBaseline.editorial ||
      normalizeText(editFormData.ubicacion) !== editBaseline.ubicacion ||
      editStockTotal !== editBaseline.stock_total
    );
  })();
  const isEditSaveDisabled =
    isEditSaving ||
    isEditStockInvalid ||
    !hasEditChanges ||
    !normalizeText(editFormData.titulo) ||
    !normalizeText(editFormData.autor);

  const createTitulo = normalizeText(formData.titulo);
  const createAutor = normalizeText(formData.autor);
  const createIsbn = normalizeText(formData.isbn);
  const createUbicacion = normalizeText(formData.ubicacion);
  const createStockTotal = parseInt(formData.stock_total) || 0;
  const isCreateSaveDisabled =
    // Bloquea "Guardar Libro" mientras faltan datos o mientras ya se está guardando.
    isCreateSaving ||
    !createTitulo ||
    !createAutor ||
    !createIsbn ||
    !createUbicacion ||
    createStockTotal < 1;

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto w-full">
      {/* Cabecera Estandarizada */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Inventario de <span className="text-blue-700">Libros</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            Gestiona la colección bibliográfica y disponibilidad de ejemplares.
          </p>
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto justify-end">
          <Button 
            variant="outline"
            onClick={() => setIsMasivaOpen(true)}
            className="flex-1 sm:flex-none border-slate-300 text-slate-700 hover:bg-slate-50 shadow-sm font-bold h-11 px-6 rounded-xl"
            aria-haspopup="dialog"
          >
            <FileSpreadsheet className="mr-2" size={20} aria-hidden="true" />
            Carga Masiva
          </Button>
          <Button 
            onClick={() => {
              resetCreateForm();
              setIsModalOpen(true);
            }}
            className="flex-1 sm:flex-none shadow-lg bg-blue-700 hover:bg-blue-800 text-white font-bold h-11 px-6 rounded-xl transition-all"
            aria-haspopup="dialog"
          >
            <PlusCircle className="mr-2" size={20} aria-hidden="true" />
            Nuevo Libro
          </Button>
        </div>
      </div>

      {/* Buscador Inteligente y Filtros */}
      <div className="flex flex-col gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4 w-full">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </div>
            <Input
              type="text"
              placeholder="Buscar por título, autor o ISBN..."
              className="pl-10 w-full h-12 text-lg bg-gray-50 border-gray-200 focus:bg-white transition-colors"
              value={searchTerm}
              onChange={handleSearch}
              aria-label="Buscar libros"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <select 
              className="w-full sm:w-auto min-w-[180px] h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium text-gray-700 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={filtroMateria}
              onChange={(e) => setFiltroMateria(e.target.value)}
              aria-label="Filtrar por materia"
            >
              <option value="Todas">Todas las materias</option>
              {MATERIAS_CRA.map((m) => (
                <option key={m.value} value={m.label}>
                  {m.label}
                </option>
              ))}
              <option value="Otros">Otros</option>
            </select>

            <select 
              className="w-full sm:w-auto min-w-[180px] h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium text-gray-700 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={filtroStock}
              onChange={(e) => setFiltroStock(e.target.value)}
              aria-label="Filtrar por estado de stock"
            >
              <option value="Todos">Stock (Todos)</option>
              <option value="Disponible">Disponibles</option>
              <option value="Stock Crítico">Críticos ⚠️</option>
              <option value="Agotado">Agotados ❌</option>
            </select>
          </div>
        </div>
      </div>

      {/* Vista en Tabla (Desktop) y Cards (Mobile) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Vista Mobile (Cards) */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rows={5} />
            </div>
          ) : librosFiltrados.length === 0 ? (
            <div className="p-10 text-center flex flex-col items-center justify-center gap-4">
              <div className="bg-gray-50 p-4 rounded-full text-gray-400">
                <Search size={48} />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-800">No se encontraron resultados</p>
                <p className="text-gray-500 mt-1">Intenta con otro término o ajusta los filtros de materia y stock.</p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setFiltroMateria("Todas");
                  setFiltroStock("Todos");
                }}
                className="mt-2"
              >
                Limpiar Filtros
              </Button>
            </div>
          ) : (
            librosFiltrados.map((libro) => (
              <div key={libro.id} className="p-4 flex flex-col gap-3 hover:bg-gray-50 active:bg-gray-100 transition-colors">
                <div className="flex gap-4">
                  {/* Miniatura (UX Robusta) */}
                  <div className="w-16 h-24 bg-slate-50 rounded border border-slate-100 shrink-0 overflow-hidden relative flex items-center justify-center">
                    {libro.isbn ? (
                      <>
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-50 animate-pulse">
                          <BookOpen size={16} className="text-slate-300" />
                        </div>
                        <img 
                          src={`https://covers.openlibrary.org/b/isbn/${libro.isbn}-S.jpg?default=false`}
                          alt={libro.titulo}
                          className="w-full h-full object-cover relative z-10"
                          loading="lazy"
                          onError={(e) => { e.target.style.display = 'none'; }}
                          onLoad={(e) => { e.target.previousSibling.style.display = 'none'; }}
                        />
                      </>
                    ) : (
                      <BookOpen size={20} className="text-slate-200" />
                    )}
                  </div>

                  <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-bold text-gray-900 text-lg leading-tight truncate">{libro.titulo}</span>
                        <span className="text-sm text-gray-500 font-medium truncate">{libro.autor || "-"}</span>
                      </div>

                      {(() => {
                        const pct = getPctDisponible(libro);
                        let style = "bg-emerald-50 text-emerald-700 border-emerald-200";
                        if (pct === 0) style = "bg-red-50 text-red-700 border-red-200";
                        else if (pct <= 50) style = "bg-amber-50 text-amber-700 border-amber-200";

                        return (
                          <div className={`flex flex-col items-center justify-center min-w-[50px] p-1.5 rounded-lg border shadow-sm ${style}`}>
                            <span className="text-xs font-black leading-none">{libro.stock_disponible}</span>
                            <span className="text-[7px] font-bold uppercase tracking-tighter mt-1 opacity-70">Libres</span>
                          </div>
                        );
                      })()}
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {libro.materia && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-100 uppercase tracking-wider">
                          {libro.materia}
                        </span>
                      )}
                      {libro.editorial && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
                          {libro.editorial}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-1">
                  <Button
                    variant="outline"
                    className="flex-1 min-h-[44px] border-blue-200 text-blue-700 font-bold active:scale-95 shadow-sm"
                    onClick={() => setDetalleModal({ isOpen: true, libro })}
                  >
                    <Eye size={18} className="mr-2" /> Detalle
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 min-h-[44px] border-gray-200 text-gray-900 font-bold active:scale-95 shadow-sm"
                    onClick={() => openEdit(libro)}
                  >
                    <Pencil size={18} className="mr-2" /> Editar
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Vista Desktop (Table) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold">Libro</th>
                <th scope="col" className="px-6 py-4 font-bold">ISBN</th>
                <th scope="col" className="px-6 py-4 font-bold">Materia / Editorial</th>
                <th scope="col" className="px-6 py-4 font-bold">Disponibilidad</th>
                <th scope="col" className="px-6 py-4 font-bold text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="p-0">
                    <TableSkeleton rows="8" />
                  </td>
                </tr>
              ) : librosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 text-slate-500">
                      <Search size={40} className="opacity-20" />
                      <p className="text-lg font-medium">No se encontraron libros que coincidan con la búsqueda.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                librosFiltrados.map((libro) => (
                  <tr key={libro.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">{libro.titulo}</span>
                        <span className="text-sm text-slate-500 font-medium">{libro.autor || "-"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-mono text-slate-600 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                        {libro.isbn || "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        {libro.materia && (
                          <span className="w-fit inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black bg-purple-50 text-purple-700 border border-purple-100 uppercase tracking-wider">
                            {libro.materia}
                          </span>
                        )}
                        {libro.editorial && (
                          <span className="w-fit inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
                            {libro.editorial}
                          </span>
                        )}
                        {!libro.materia && !libro.editorial && <span className="text-slate-400 text-xs">—</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2 w-32">
                        <div className="flex justify-between text-[10px] font-black text-slate-600 uppercase tracking-tighter">
                          <span>{libro.stock_disponible} / {libro.stock_total}</span>
                          <span className={getPctDisponible(libro) <= 20 ? 'text-red-600' : ''}>
                            {getPctDisponible(libro)}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                          <div 
                            className={`h-full transition-all duration-700 ${
                              getPctDisponible(libro) > 50 ? 'bg-emerald-500' :
                              getPctDisponible(libro) >= 20 ? 'bg-amber-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${getPctDisponible(libro)}%` }}
                          />
                        </div>
                        {libro.stock_en_reparacion > 0 && (
                          <div className="flex items-center gap-1 text-[9px] font-bold text-orange-700 bg-orange-50 border border-orange-100 px-1.5 py-0.5 rounded w-fit">
                            <Wrench size={10} />
                            {libro.stock_en_reparacion} EN TALLER
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2 min-w-[100px]">
                        <div className="w-10 h-10 flex items-center justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDetalleModal({ isOpen: true, libro })}
                            className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full h-10 w-10 p-0"
                            title="Ver detalle"
                          >
                            <Eye size={20} />
                          </Button>
                        </div>
                        <div className="w-10 h-10 flex items-center justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(libro)}
                            className="text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-full h-10 w-10 p-0"
                            title="Editar"
                          >
                            <Pencil size={20} />
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal accesible para agregar libro */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setIsCreateSaving(false);
          createSubmitLockRef.current = false;
          resetCreateForm();
        }}
        title="Registrar Nuevo Libro"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-h-[85vh] overflow-y-auto px-1 pb-4">
          {/* ISBN como primer campo con búsqueda integrada */}
          <div className="flex flex-col gap-2">
            <label htmlFor="isbn" className="font-bold text-zinc-700 text-lg flex items-center justify-between">
              <span>ISBN (Prioridad)</span>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="h-8 px-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                onClick={() => setIsScannerOpen(true)}
              >
                <Camera size={18} className="mr-1" />
                Escanear
              </Button>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input 
                  id="isbn"
                  inputMode="numeric"
                  value={formData.isbn}
                  onChange={(e) => {
                    setFormData({ ...formData, isbn: e.target.value });
                    if (isbnLookup.status !== "idle") setIsbnLookup({ status: "idle", motivo: "", mensaje: "" });
                  }}
                  onKeyDown={handleIsbnKeyDown}
                  required
                  placeholder="Ej. 9788424115005"
                  className={`pr-10 ${isbnLookup.status === 'loading' ? 'animate-pulse' : ''}`}
                  disabled={isbnLookup.status === 'loading'}
                />
                {isbnLookup.status === 'loading' && (
                  <div className="absolute inset-y-0 right-3 flex items-center">
                    <div className="h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <Button 
                type="button"
                onClick={() => procesarIsbn(formData.isbn)}
                disabled={!formData.isbn || isbnLookup.status === 'loading'}
                className="bg-blue-600 hover:bg-blue-700 h-10 px-4"
              >
                Buscar
              </Button>
            </div>
            {isbnLookup.status === "error" && (
              <p className="text-xs text-amber-600 font-medium">
                ⚠️ {isbnLookup.mensaje || "No se encontró el libro automáticamente."}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="titulo" className="font-bold text-zinc-700 text-lg">
              Título del Libro
            </label>
            <Input 
              id="titulo"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              required 
              placeholder="Ej. Papelucho"
              className={isbnLookup.status === 'found' ? 'bg-blue-50/50' : ''}
              disabled={isbnLookup.status === 'loading'}
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label htmlFor="autor" className="font-bold text-zinc-700 text-lg">
              Autor
            </label>
            <Input 
              id="autor"
              value={formData.autor}
              onChange={(e) => setFormData({ ...formData, autor: e.target.value })}
              required 
              placeholder="Ej. Marcela Paz"
              className={isbnLookup.status === 'found' ? 'bg-blue-50/50' : ''}
              disabled={isbnLookup.status === 'loading'}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <SelectorHibrido
                id="materia"
                name="materia"
                label="Materia / Género"
                options={MATERIAS_CRA.map(m => m.label)}
                value={formData.materia}
                onChange={(val) => setFormData({ ...formData, materia: val })}
                disabled={isCreateSaving || isbnLookup.status === 'loading'}
                placeholder="Seleccionar Materia..."
                className={isbnLookup.status === 'found' ? 'bg-blue-50/50' : ''}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="editorial" className="font-bold text-zinc-700 text-lg">
                Editorial
              </label>
              <Input
                id="editorial"
                name="editorial"
                placeholder="Ej. Santillana"
                value={formData.editorial}
                onChange={(e) => setFormData({ ...formData, editorial: e.target.value })}
                disabled={isCreateSaving || isbnLookup.status === 'loading'}
                className={isbnLookup.status === 'found' ? 'bg-blue-50/50' : ''}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <SelectorHibrido
              id="ubicacion"
              name="ubicacion"
              label="Ubicación"
              options={[
                "Sector Infantil",
                "Estante Literatura General A",
                "Estante Ciencias B",
                "Mueble Enciclopedias",
                "Bodega CRA"
              ]}
              value={formData.ubicacion}
              onChange={(val) => setFormData({ ...formData, ubicacion: val })}
              required
              placeholder="Seleccione la ubicación..."
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="stock_total" className="font-bold text-zinc-700 text-lg">
              Cantidad (Stock Total)
            </label>
            <Input 
              id="stock_total"
              type="number"
              inputMode="numeric"
              min="1"
              value={formData.stock_total}
              onChange={(e) => setFormData({ ...formData, stock_total: parseInt(e.target.value) || 1 })}
              onFocus={(e) => e.target.select()}
              required 
              disabled={isbnLookup.status === 'loading'}
            />
          </div>

          <div className="flex gap-4 mt-2">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => {
                setIsModalOpen(false);
                setIsCreateSaving(false);
                createSubmitLockRef.current = false;
                resetCreateForm();
              }}
              className="flex-1 min-h-[48px] text-zinc-700 font-bold"
              disabled={isCreateSaving}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="flex-1 min-h-[48px] bg-blue-600 hover:bg-blue-700 font-bold disabled:opacity-50 disabled:cursor-not-allowed" 
              disabled={isCreateSaveDisabled || isbnLookup.status === 'loading'}
            >
              {isCreateSaving ? (
                <>
                  <Loader2 size={20} className="animate-spin mr-2" />
                  <span>Guardando...</span>
                </>
              ) : (
                'Guardar Libro'
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Detalle de Libro */}
      <Modal
        isOpen={detalleModal.isOpen}
        onClose={() => setDetalleModal({ isOpen: false, libro: null })}
        title="Detalle del Libro"
        showCloseButton={false}
      >
        {detalleModal.libro && (
          <div className="flex flex-col gap-6">
            {/* 1. Layout de Cabecera (Grid de Dos Columnas) */}
            <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-6">
              {/* Portada */}
              <div className="flex flex-col gap-2">
                <div className="aspect-[2/3] w-full bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shadow-md shrink-0 relative flex items-center justify-center">
                  {extraData.data?.thumbnail || detalleModal.libro.isbn ? (
                    <>
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-100 animate-pulse">
                        <BookOpen size={32} className="text-slate-300" />
                      </div>
                      <img 
                        src={extraData.data?.thumbnail || `https://covers.openlibrary.org/b/isbn/${detalleModal.libro.isbn}-M.jpg?default=false`}
                        alt={detalleModal.libro.titulo}
                        className="w-full h-full object-cover relative z-10"
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentElement.querySelector('.fallback-icon').style.display = 'flex';
                        }}
                        onLoad={(e) => {
                          e.target.previousSibling.style.display = 'none';
                        }}
                      />
                      <div className="fallback-icon absolute inset-0 hidden items-center justify-center bg-slate-50 text-slate-300">
                        <BookOpen size={48} />
                      </div>
                    </>
                  ) : (
                    <BookOpen size={48} className="text-slate-300" />
                  )}
                </div>
              </div>

              {/* Información Principal */}
              <div className="flex flex-col min-w-0">
                <h3 className="text-2xl font-bold text-gray-900 leading-tight break-words">
                  {detalleModal.libro.titulo}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                  <p className="text-sm text-muted-foreground font-medium">
                    {detalleModal.libro.autor || "Autor Desconocido"}
                  </p>
                  
                  {/* Datos Extendidos (Opcional) */}
                  {!extraData.loading && extraData.data && (
                    <div className="flex items-center gap-2">
                      {extraData.data.pageCount && (
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
                          {extraData.data.pageCount} págs.
                        </span>
                      )}
                      {extraData.data.publishedDate && (
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
                          {extraData.data.publishedDate}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Sinopsis / Descripción */}
                <div className="mt-4 flex-1">
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 h-[120px] overflow-y-auto">
                    {extraData.loading ? (
                      <div className="flex items-center gap-2 text-slate-400 text-sm animate-pulse">
                        <Loader2 size={14} className="animate-spin" />
                        <span>Cargando descripción...</span>
                      </div>
                    ) : extraData.data?.description ? (
                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        {extraData.data.description}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Descripción no disponible en los registros internacionales. Puede ser añadida manualmente por el administrador del CRA.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Ficha Técnica y Disponibilidad (Grilla de mini-tarjetas) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* ISBN */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-1 group relative">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Hash size={10} /> ISBN
                </span>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 truncate">
                    {detalleModal.libro.isbn || "N/A"}
                  </span>
                  {detalleModal.libro.isbn && (
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(detalleModal.libro.isbn);
                        toast.success("ISBN copiado");
                      }}
                      className="text-slate-400 hover:text-blue-600 transition-colors"
                      title="Copiar ISBN"
                    >
                      <Copy size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Ubicación */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <MapPin size={10} /> Ubicación
                </span>
                <span className="text-xs font-bold text-slate-700 truncate">
                  {detalleModal.libro.ubicacion || "Sin asignar"}
                </span>
              </div>

              {/* Materia */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Layers size={10} /> Materia
                </span>
                <span className="text-xs font-bold text-slate-700 truncate">
                  {detalleModal.libro.materia || "General"}
                </span>
              </div>

              {/* Stock */}
              <div className={`p-3 rounded-xl border shadow-sm flex flex-col gap-1 ${
                detalleModal.libro.stock_disponible === 0 
                  ? 'bg-red-50 border-red-100' 
                  : 'bg-emerald-50 border-emerald-100'
              }`}>
                <span className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 ${
                  detalleModal.libro.stock_disponible === 0 ? 'text-red-400' : 'text-emerald-400'
                }`}>
                  <Activity size={10} /> Stock
                </span>
                <span className={`text-xs font-black ${
                  detalleModal.libro.stock_disponible === 0 ? 'text-red-600' : 'text-emerald-700'
                }`}>
                  Disponibles: {detalleModal.libro.stock_disponible} de {detalleModal.libro.stock_total}
                </span>
              </div>
            </div>

            {/* 3. Rediseño del Historial/Resumen de Uso (Estadísticas de Circulación) */}
            <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                <TrendingUp size={80} />
              </div>
              
              <div className="relative z-10 flex flex-col gap-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">
                  Estadísticas de Circulación
                </h4>
                
                <div className="flex items-end gap-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-500/20 p-3 rounded-xl border border-blue-500/30">
                      <BookOpen className="text-blue-400" size={24} />
                    </div>
                    <div className="flex flex-col">
                      {statsLoading ? (
                        <div className="h-8 w-12 bg-slate-800 animate-pulse rounded" />
                      ) : (
                        <span className="text-3xl font-black leading-none">
                          {totalPrestamos}
                        </span>
                      )}
                      <span className="text-[10px] font-medium text-slate-400 uppercase mt-1">
                        Veces prestado
                      </span>
                    </div>
                  </div>

                  <div className="h-10 w-px bg-slate-800 mx-2" />

                  <div className="flex flex-col justify-center">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Calendar size={14} className="text-blue-400" />
                      <span className="text-xs font-bold">Última rotación</span>
                    </div>
                    {statsLoading ? (
                      <div className="h-4 w-24 bg-slate-800 animate-pulse rounded mt-1" />
                    ) : (
                      <span className="text-[11px] text-slate-400 mt-1">
                        {formatFriendlyDate(ultimaRotacion)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button 
                variant="secondary"
                onClick={() => setDetalleModal({ isOpen: false, libro: null })}
                className="font-bold px-8"
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={editModal.isOpen}
        onClose={() => {
          setEditModal({ isOpen: false, libro: null });
          setEditBaseline(null);
          setIsEditSaving(false);
          editSubmitLockRef.current = false;
        }}
        title="Editar Libro"
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="edit_titulo" className="font-bold text-gray-700 text-lg">
              Título del Libro
            </label>
            <Input
              id="edit_titulo"
              value={editFormData.titulo}
              onChange={(e) => setEditFormData({ ...editFormData, titulo: e.target.value })}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_autor" className="font-bold text-gray-700 text-lg">
              Autor
            </label>
            <Input
              id="edit_autor"
              value={editFormData.autor}
              onChange={(e) => setEditFormData({ ...editFormData, autor: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <SelectorHibrido
                id="edit_materia"
                name="materia"
                label="Materia / Género"
                options={MATERIAS_CRA.map(m => m.label)}
                value={editFormData.materia}
                onChange={(val) => setEditFormData({ ...editFormData, materia: val })}
                disabled={isEditSaving}
                placeholder="Seleccionar Materia..."
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="edit_editorial" className="font-bold text-gray-700 text-lg">
                Editorial
              </label>
              <Input
                id="edit_editorial"
                value={editFormData.editorial}
                onChange={(e) => setEditFormData({ ...editFormData, editorial: e.target.value })}
                disabled={isEditSaving}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_isbn" className="font-bold text-gray-700 text-lg">
              ISBN
            </label>
            <Input
              id="edit_isbn"
              value={editFormData.isbn}
              onChange={(e) => setEditFormData({ ...editFormData, isbn: e.target.value })}
              placeholder="Ej. 9788424115005"
              disabled={isEditSaving}
            />
          </div>

          <div className="flex flex-col gap-2">
            <SelectorHibrido
              id="edit_ubicacion"
              name="edit_ubicacion"
              label="Ubicación"
              options={[
                "Sector Infantil",
                "Estante Literatura General A",
                "Estante Ciencias B",
                "Mueble Enciclopedias",
                "Bodega CRA"
              ]}
              value={editFormData.ubicacion}
              onChange={(val) => setEditFormData({ ...editFormData, ubicacion: val })}
              placeholder="Seleccione la ubicación..."
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_stock_total" className="font-bold text-gray-700 text-lg">
              Cantidad (Stock Total)
            </label>
            <Input
              id="edit_stock_total"
              type="number"
              inputMode="numeric"
              min="0"
              value={editFormData.stock_total}
              className={
                isEditStockInvalid
                  ? "border-red-500 focus-visible:ring-red-600 focus-visible:border-red-600"
                  : ""
              }
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  stock_total: parseInt(e.target.value) || 0,
                })
              }
              onFocus={(e) => e.target.select()}
              required
            />
            <div className="text-sm text-gray-600">
              Comprometido: {editFormData.cantidad_prestados} prestados + {editFormData.stock_en_reparacion} en mantención
            </div>
            {isEditStockInvalid ? (
              <div className="text-sm font-semibold text-red-700">
                Stock total mínimo permitido: {editMinStock}
              </div>
            ) : !hasEditChanges ? (
              <div className="text-sm text-gray-500">No hay cambios para guardar.</div>
            ) : null}
          </div>

          <div className="flex gap-4 mt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditModal({ isOpen: false, libro: null });
                setEditBaseline(null);
                setIsEditSaving(false);
                editSubmitLockRef.current = false;
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1 disabled:opacity-50 disabled:cursor-not-allowed" disabled={isEditSaveDisabled}>
              {isEditSaving ? (
                <>
                  <Loader2 size={20} className="animate-spin mr-2" />
                  <span>Guardando...</span>
                </>
              ) : (
                'Guardar Cambios'
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal para Gestión Masiva de Inventario */}
      <Modal
        isOpen={isMasivaOpen}
        onClose={() => {
          setIsMasivaOpen(false);
          cargarLibros(); // Recargar libros al cerrar por si hubo cambios
        }}
        title="Gestión Masiva de Inventario"
      >
        <div className="pb-4">
          <GestionMasiva />
        </div>
      </Modal>

      <ScannerCamara
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleScan}
      />
    </div>
  );
}
