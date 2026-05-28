"use client";

import { useState, useEffect } from "react";
import { PlusCircle, BookOpen, Search, Eye, Pencil, AlertTriangle, CheckCircle2, XCircle, Info, Wrench, Camera } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { SelectorHibrido } from "@/components/ui/SelectorHibrido";
import { ScannerCamara } from "@/components/inventario/ScannerCamara";
import { useAuth } from "@/context/AuthContext";
import { librosService } from "@/services/librosService";
import { normalizeString } from "@/utils/helpers";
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
  const [editModal, setEditModal] = useState({ isOpen: false, libro: null });
  const [editBaseline, setEditBaseline] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroStock, setFiltroStock] = useState("Todos"); // "Todos", "Stock Crítico", "Agotado"
  const [detalleModal, setDetalleModal] = useState({ isOpen: false, libro: null });
  const [isCreateSaving, setIsCreateSaving] = useState(false);
  const [isEditSaving, setIsEditSaving] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isbnLookup, setIsbnLookup] = useState({ status: "idle", motivo: "", mensaje: "" });
  
  // Estado para el formulario adaptado al esquema SQL
  const [formData, setFormData] = useState({ 
    titulo: "", 
    autor: "", 
    isbn: "",
    ubicacion: "",
    stock_total: 1 
  });

  const [editFormData, setEditFormData] = useState({
    id: "",
    titulo: "",
    autor: "",
    isbn: "",
    ubicacion: "",
    stock_total: 1,
    cantidad_prestados: 0,
    stock_en_reparacion: 0,
  });

  const normalizeText = (value) => String(value ?? "").trim();
  const resetCreateForm = () => {
    // Limpia el formulario de "Agregar libro" para que no queden datos pegados si se cerró el modal.
    setFormData({ titulo: "", autor: "", isbn: "", ubicacion: "", stock_total: 1 });
    setIsbnLookup({ status: "idle", motivo: "", mensaje: "" });
  };

  useEffect(() => {
    if (!authLoading && user) {
      cargarLibros();
    }
  }, [authLoading, user]);

  useEffect(() => {
    aplicarFiltros();
  }, [searchTerm, filtroStock, libros]);

  const cargarLibros = async () => {
    setIsLoading(true);
    try {
      const data = await librosService.obtenerLibros();
      setLibros(data || []); 
    } catch (error) {
      console.error("Error al cargar:", error);
      toast.error("Error de conexión", {
        description: "No se pudieron cargar los libros desde el servidor."
      });
    } finally {
      setIsLoading(false);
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
        const pct = libro.porcentaje_disponible;
        if (filtroStock === "Agotado") return pct === 0;
        if (filtroStock === "Stock Crítico") return pct > 0 && pct <= 50;
        if (filtroStock === "Disponible") return pct > 50;
        return true;
      });
    }

    setLibrosFiltrados(filtrados);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validación simple antes de enviar a la base de datos.
    // La idea es prevenir errores comunes (campos vacíos / ISBN con formato raro).
    const titulo = normalizeText(formData.titulo);
    const autor = normalizeText(formData.autor);
    const isbn = normalizeText(formData.isbn);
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

    const loadingToast = toast.loading("Guardando libro...");
    setIsCreateSaving(true);
    try {
      // Mapear los datos del formulario al esquema de la BD (stock_disponible inicia igual a stock_total)
      const nuevoLibro = {
        ...formData,
        titulo,
        autor,
        isbn: normalizedIsbn,
        ubicacion,
        stock_total: stockTotal,
        stock_disponible: stockTotal
      };
      
      // Llamada a Server Action en lugar del servicio cliente
      await agregarLibroAction(nuevoLibro);
      toast.success("¡Libro agregado correctamente!", {
        id: loadingToast,
      });
      await cargarLibros();
      setIsModalOpen(false);
      resetCreateForm();
    } catch (error) {
      toast.error("Error al guardar", {
        id: loadingToast,
        description: error.message || "No se pudo conectar con la base de datos.",
      });
      // Fallback local si falla BD (opcional, podrías solo mostrar error)
      // setLibros((prev) => [...prev, { ...formData, stock_disponible: formData.stock_total, id: Date.now() }]);
    } finally {
      setIsCreateSaving(false);
    }
  };

  const openEdit = (libro) => {
    setEditBaseline({
      id: String(libro?.id ?? ""),
      titulo: normalizeText(libro?.titulo),
      autor: normalizeText(libro?.autor),
      isbn: normalizeText(libro?.isbn),
      ubicacion: normalizeText(libro?.ubicacion),
      stock_total: parseInt(libro?.stock_total) || 0,
    });
    setEditFormData({
      id: String(libro?.id ?? ""),
      titulo: String(libro?.titulo ?? ""),
      autor: String(libro?.autor ?? ""),
      isbn: String(libro?.isbn ?? ""),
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
      const resultado = await buscarLibroPorIsbnAction(cleanIsbn);
      if (resultado.exito) {
        toast.success("¡Libro encontrado!", { id: loadingToast });
        setIsbnLookup({ status: "found", motivo: "", mensaje: "" });
        setFormData((prev) => ({
          ...prev,
          titulo: resultado.titulo || prev.titulo,
          autor: resultado.autor || prev.autor,
          isbn: cleanIsbn
        }));
        
        // Mover foco al campo Ubicación
        setTimeout(() => {
          const ubicacionSelect = document.getElementById("ubicacion-select");
          if (ubicacionSelect) {
            ubicacionSelect.focus();
          }
        }, 100);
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
      toast.error("Error de búsqueda", { id: loadingToast, description: "Hubo un error al conectar con la base de datos externa." });
      setIsbnLookup({
        status: "error",
        motivo: "service_issue",
        mensaje: "No se pudo conectar con el servicio de búsqueda.",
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
      procesarIsbn(e.target.value);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const minStock = (parseInt(editFormData.cantidad_prestados) || 0) + (parseInt(editFormData.stock_en_reparacion) || 0);
    const stockTotal = parseInt(editFormData.stock_total) || 0;

    if (stockTotal < minStock) {
      toast.error("Stock inválido", {
        description: `El stock total no puede ser menor que lo ya comprometido (prestados + mantención = ${minStock}).`,
      });
      return;
    }

    const loadingToast = toast.loading("Guardando cambios...");
    setIsEditSaving(true);
    try {
      await librosService.editarLibro({
        id: editFormData.id,
        titulo: editFormData.titulo,
        autor: editFormData.autor,
        isbn: editFormData.isbn,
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
    <div className="flex flex-col gap-6">
      {/* Cabecera de la sección con el botón grande para añadir */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BookOpen className="text-blue-700" size={32} aria-hidden="true" />
            Inventario de Libros
          </h2>
          <p className="text-gray-600 text-lg mt-1">
            Gestiona los libros disponibles en la biblioteca.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-4">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <Input
                type="text"
                placeholder="Buscar por título, autor o ISBN..."
                className="pl-10 w-full"
                value={searchTerm}
                onChange={handleSearch}
                aria-label="Buscar libros"
              />
            </div>

            <select 
              className="w-full sm:w-auto min-w-[200px] select-dark text-sm h-10 px-3 py-1"
              value={filtroStock}
              onChange={(e) => setFiltroStock(e.target.value)}
              aria-label="Filtrar por estado de stock"
            >
              <option value="Todos">Todos los libros</option>
              <option value="Disponible">Solo Disponibles</option>
              <option value="Stock Crítico">Stock Crítico ⚠️</option>
              <option value="Agotado">Agotados ❌</option>
            </select>
          </div>
          
          {/* Botón de gran tamaño para accesibilidad motriz */}
          <Button 
            onClick={() => {
              resetCreateForm();
              setIsModalOpen(true);
            }}
            className="w-full sm:w-auto shadow-md"
            aria-haspopup="dialog"
          >
            <PlusCircle className="mr-2" size={24} aria-hidden="true" />
            Agregar Libro
          </Button>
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
            <div className="p-8 text-center text-gray-500">
              No hay libros registrados con los filtros seleccionados.
            </div>
          ) : (
            librosFiltrados.map((libro) => (
              <div key={libro.id} className="p-4 flex flex-col gap-3 hover:bg-gray-50 active:bg-gray-100 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-900 text-lg leading-tight">{libro.titulo}</span>
                    <span className="text-sm text-gray-500">{libro.autor || "-"}</span>
                  </div>
                  {(() => {
                    const pct = libro.porcentaje_disponible;
                    let label = "Disp.";
                    let style = "bg-green-100 text-green-800";
                    let Icon = CheckCircle2;

                    if (pct === 0) {
                      label = "Agotado";
                      style = "bg-red-50 text-red-700 border-red-200";
                      Icon = XCircle;
                    } else if (pct <= 50) {
                      label = "Crítico";
                      style = "bg-amber-50 text-amber-700 border-amber-200";
                      Icon = AlertTriangle;
                    } else {
                      style = "bg-emerald-50 text-emerald-700 border-emerald-200";
                    }

                    return (
                      <span className={`py-1 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 shrink-0 border shadow-sm ${style}`}>
                        <Icon size={12} />
                        {label}
                      </span>
                    );
                  })()}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1 w-full">
                    <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase tracking-tight">
                      <span>{libro.stock_disponible} / {libro.stock_total}</span>
                      <span>{libro.porcentaje_disponible}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className={`h-1.5 rounded-full transition-all duration-500 ${
                          libro.porcentaje_disponible > 50 ? 'bg-emerald-500' :
                          libro.porcentaje_disponible >= 20 ? 'bg-amber-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${libro.porcentaje_disponible}%` }}
                      />
                    </div>
                  </div>
                  
                  {libro.stock_en_reparacion > 0 && (
                    <div className="flex items-center gap-1 text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-200 px-2 py-1 rounded-full shrink-0 shadow-sm uppercase tracking-tighter">
                      <Wrench size={12} />
                      {libro.stock_en_reparacion} taller
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-2">
                  <Button
                    variant="outline"
                    className="flex-1 min-h-[44px] border-blue-200 text-blue-700 font-bold active:scale-95"
                    onClick={() => setDetalleModal({ isOpen: true, libro })}
                  >
                    <Eye size={18} className="mr-2" /> Detalle
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 min-h-[44px] border-gray-200 text-gray-900 font-bold active:scale-95"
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
          <table className="w-full text-left text-lg">
            <thead className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold">Libro</th>
                <th scope="col" className="px-6 py-4 font-bold">Estado</th>
                <th scope="col" className="px-6 py-4 font-bold">En Mantención</th>
                <th scope="col" className="px-6 py-4 font-bold">Disponibilidad</th>
                <th scope="col" className="px-6 py-4 font-bold text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="p-0">
                    <TableSkeleton rows={5} />
                  </td>
                </tr>
              ) : librosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No hay libros registrados con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                librosFiltrados.map((libro) => (
                  <tr key={libro.id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{libro.titulo}</span>
                        <span className="text-sm text-gray-500">{libro.autor || "-"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {(() => {
                        const pct = libro.porcentaje_disponible;
                        let label = "Disponible";
                        let style = "bg-emerald-50 text-emerald-700 border-emerald-200";
                        let Icon = CheckCircle2;

                        if (pct === 0) {
                          label = "Agotado";
                          style = "bg-red-50 text-red-700 border-red-200";
                          Icon = XCircle;
                        } else if (pct <= 50) {
                          label = "Stock Crítico";
                          style = "bg-amber-50 text-amber-700 border-amber-200";
                          Icon = AlertTriangle;
                        }

                        return (
                          <span className={`py-1 px-3 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1 border shadow-sm ${style}`}>
                            <Icon size={12} />
                            {label}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4">
                      {libro.stock_en_reparacion > 0 ? (
                        <div className="flex items-center gap-2 text-orange-700 font-bold bg-orange-50 border border-orange-200 px-3 py-1 rounded-full w-fit shadow-sm text-xs uppercase tracking-tight">
                          <Wrench size={16} />
                          {libro.stock_en_reparacion} {libro.stock_en_reparacion === 1 ? 'unidad' : 'unidades'}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-tight">
                          <div className="flex items-center gap-1 group relative">
                            <span>{libro.stock_disponible} de {libro.stock_total} unidades</span>
                            <Info size={14} className="text-blue-500 cursor-help" />
                            {/* Tooltip simple nativo CSS/Tailwind */}
                            <div className="invisible group-hover:visible absolute bottom-full left-0 mb-2 w-64 p-2 bg-gray-900 text-white text-[10px] rounded shadow-xl z-50 leading-tight normal-case font-normal">
                              Stock disponible = Total ({libro.stock_total}) - Prestados ({libro.cantidad_prestados || 0}) - En Mantención ({libro.stock_en_reparacion || 0})
                            </div>
                          </div>
                          <span>{libro.porcentaje_disponible}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-500 ${
                              libro.porcentaje_disponible > 50 ? 'bg-emerald-500' :
                              libro.porcentaje_disponible >= 20 ? 'bg-amber-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${libro.porcentaje_disponible}%` }}
                          />
                        </div>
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
          resetCreateForm();
        }}
        title="Registrar Nuevo Libro"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="titulo" className="font-bold text-gray-700 text-lg">
              Título del Libro
            </label>
            <Input 
              id="titulo"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              required 
              placeholder="Ej. Papelucho"
            />
            {isbnLookup.status === "error" && isbnLookup.motivo === "not_found" ? (
              <p className="text-sm text-amber-700 font-semibold">
                No se pudo autocompletar desde Open Library. Complete el título y autor manualmente.
              </p>
            ) : null}
          </div>
          
          <div className="flex flex-col gap-2">
            <label htmlFor="autor" className="font-bold text-gray-700 text-lg">
              Autor
            </label>
            <Input 
              id="autor"
              value={formData.autor}
              onChange={(e) => setFormData({ ...formData, autor: e.target.value })}
              required 
              placeholder="Ej. Marcela Paz"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="isbn" className="font-bold text-gray-700 text-lg flex items-center justify-between">
              <span>ISBN</span>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="h-8 px-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                onClick={() => setIsScannerOpen(true)}
                aria-label="Abrir cámara para escanear ISBN"
              >
                <Camera size={18} className="mr-1" aria-hidden="true" />
                Escanear
              </Button>
            </label>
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
            />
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
            <label htmlFor="stock_total" className="font-bold text-gray-700 text-lg">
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
            />
          </div>

          <div className="flex gap-4 mt-4">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => {
                setIsModalOpen(false);
                resetCreateForm();
              }}
              className="flex-1"
              disabled={isCreateSaving}
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" disabled={isCreateSaveDisabled}>
              Guardar Libro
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
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <h3 className="text-xl font-bold text-blue-900">{detalleModal.libro.titulo}</h3>
              <p className="text-blue-700 font-medium">{detalleModal.libro.autor}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 p-3 bg-gray-50 rounded-md border border-gray-200">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">ISBN</span>
                <span className="text-gray-900 font-medium">{detalleModal.libro.isbn || "N/A"}</span>
              </div>
              <div className="flex flex-col gap-1 p-3 bg-gray-50 rounded-md border border-gray-200">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ubicación</span>
                <span className="text-gray-900 font-medium">{detalleModal.libro.ubicacion || "No asignada"}</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border-2 border-gray-100 flex items-start gap-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <Info className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-gray-700 leading-tight">
                  <span className="font-bold text-blue-800">Resumen de uso:</span><br />
                  Actualmente este libro ha sido prestado <span className="font-bold">{detalleModal.libro.cantidad_prestados}</span> {detalleModal.libro.cantidad_prestados === 1 ? 'vez' : 'veces'} en total.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setDetalleModal({ isOpen: false, libro: null })}>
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

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_isbn" className="font-bold text-gray-700 text-lg">
              ISBN
            </label>
            <Input
              id="edit_isbn"
              inputMode="numeric"
              value={editFormData.isbn}
              onChange={(e) => setEditFormData({ ...editFormData, isbn: e.target.value })}
              placeholder="Ej. 9788424115005"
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
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" disabled={isEditSaveDisabled}>
              Guardar Cambios
            </Button>
          </div>
        </form>
      </Modal>
      <ScannerCamara
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleScan}
      />
    </div>
  );
}
