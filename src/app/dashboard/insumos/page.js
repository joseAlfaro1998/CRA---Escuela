"use client";

import { useState, useEffect, useRef } from "react";
import { PlusCircle, Search, Pencil, CheckCircle2, Box, PackageOpen, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { useAuth } from "@/context/AuthContext";
import { insumosService } from "@/services/insumosService";
import { normalizeString } from "@/utils/helpers";

// INTENCIÓN: Vista de Inventario de Insumos para listar y agregar.
// POR QUÉ: Para visualizar insumos consumibles y prestables.
export default function InsumosPage() {
  const { user, loading: authLoading } = useAuth();
  const [insumos, setInsumos] = useState([]);
  const [insumosFiltrados, setInsumosFiltrados] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editModal, setEditModal] = useState({ isOpen: false, insumo: null });
  const [editBaseline, setEditBaseline] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState("Todos"); // "Todos", "Prestable", "Consumible"
  const [isEditSaving, setIsEditSaving] = useState(false);
  const createSubmitLockRef = useRef(false);
  const editSubmitLockRef = useRef(false);

  // Estado para el formulario
  const [formData, setFormData] = useState({ 
    nombre: "", 
    descripcion: "",
    stock_total: 1,
    precio_venta: "",
    es_prestable: true 
  });

  const [editFormData, setEditFormData] = useState({
    id: "",
    nombre: "",
    descripcion: "",
    stock_total: 1,
    stock_disponible: 1,
    precio_venta: "",
    es_prestable: true
  });

  const normalizeText = (value) => String(value ?? "").trim();

  useEffect(() => {
    if (!authLoading && user) {
      cargarInsumos();
    }
  }, [authLoading, user]);

  useEffect(() => {
    aplicarFiltros();
  }, [searchTerm, filtroTipo, insumos]);

  const cargarInsumos = async () => {
    setIsLoading(true);
    try {
      const data = await insumosService.obtenerInsumos();
      setInsumos(data || []); 
    } catch (error) {
      console.error("Error al cargar insumos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const aplicarFiltros = () => {
    let filtrados = [...insumos];

    if (searchTerm.trim() !== "") {
      const normalizedTerm = normalizeString(searchTerm);
      filtrados = filtrados.filter(insumo => 
        normalizeString(insumo.nombre).includes(normalizedTerm) || 
        normalizeString(insumo.descripcion || "").includes(normalizedTerm)
      );
    }

    if (filtroTipo !== "Todos") {
      if (filtroTipo === "Prestable") {
        filtrados = filtrados.filter(insumo => insumo.es_prestable === true);
      } else if (filtroTipo === "Consumible") {
        filtrados = filtrados.filter(insumo => insumo.es_prestable === false);
      }
    }

    setInsumosFiltrados(filtrados);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (createSubmitLockRef.current || isSaving) return;
    const nombre = normalizeText(formData.nombre);

    if (!nombre) {
      toast.error("Completa los campos obligatorios.", {
        description: "Debes ingresar un nombre.",
      });
      return;
    }

    if (!formData.es_prestable && (!formData.precio_venta || parseFloat(formData.precio_venta) <= 0)) {
      toast.error("Precio obligatorio", {
        description: "Los insumos consumibles deben tener un precio de venta válido.",
      });
      return;
    }

    createSubmitLockRef.current = true;
    const loadingToast = toast.loading("Registrando insumo...");
    setIsSaving(true);
    try {
      await insumosService.agregarInsumo({
        ...formData,
        stock_total: parseInt(formData.stock_total, 10),
        precio_venta: formData.precio_venta ? parseFloat(formData.precio_venta) : null,
      });
      toast.success("Insumo registrado.", { id: loadingToast });
      await cargarInsumos();
      setIsModalOpen(false);
      setFormData({ nombre: "", descripcion: "", stock_total: 1, precio_venta: "", es_prestable: true });
    } catch (error) {
      toast.error("No se pudo registrar.", {
        id: loadingToast,
        description: error.message || "Error al conectar con el servidor.",
      });
    } finally {
      setIsSaving(false);
      createSubmitLockRef.current = false;
    }
  };

  const openEdit = (insumo) => {
    setEditBaseline({
      id: String(insumo?.id ?? ""),
      nombre: normalizeText(insumo?.nombre),
      descripcion: normalizeText(insumo?.descripcion),
      stock_total: parseInt(insumo?.stock_total, 10),
      stock_disponible: parseInt(insumo?.stock_disponible, 10),
      precio_venta: insumo?.precio_venta,
      es_prestable: insumo?.es_prestable,
    });
    setEditFormData({
      id: String(insumo?.id ?? ""),
      nombre: String(insumo?.nombre ?? ""),
      descripcion: String(insumo?.descripcion ?? ""),
      stock_total: parseInt(insumo?.stock_total, 10),
      stock_disponible: parseInt(insumo?.stock_disponible, 10),
      precio_venta: insumo?.precio_venta ?? "",
      es_prestable: insumo?.es_prestable ?? true,
    });
    setEditModal({ isOpen: true, insumo });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (editSubmitLockRef.current || isEditSaving) return;
    
    // Validación básica de stock
    if (parseInt(editFormData.stock_disponible, 10) > parseInt(editFormData.stock_total, 10)) {
        toast.error("Stock inválido", {
            description: "El stock disponible no puede ser mayor al stock total.",
        });
        return;
    }

    if (!editFormData.es_prestable && (!editFormData.precio_venta || parseFloat(editFormData.precio_venta) <= 0)) {
      toast.error("Precio obligatorio", {
        description: "Los insumos consumibles deben tener un precio de venta válido.",
      });
      return;
    }

    editSubmitLockRef.current = true;
    const loadingToast = toast.loading("Guardando cambios...");
    setIsEditSaving(true);
    try {
      await insumosService.editarInsumo({
        id: editFormData.id,
        nombre: editFormData.nombre,
        descripcion: editFormData.descripcion,
        stock_total: parseInt(editFormData.stock_total, 10),
        stock_disponible: parseInt(editFormData.stock_disponible, 10),
        precio_venta: editFormData.precio_venta ? parseFloat(editFormData.precio_venta) : null,
        es_prestable: editFormData.es_prestable,
      });

      toast.success("Insumo actualizado.", { id: loadingToast });
      setEditModal({ isOpen: false, insumo: null });
      setEditBaseline(null);
      await cargarInsumos();
    } catch (error) {
      toast.error("No se pudo actualizar el insumo.", {
        id: loadingToast,
        description: error.message || "Error al guardar cambios.",
      });
    } finally {
      setIsEditSaving(false);
      editSubmitLockRef.current = false;
    }
  };

  const hasEditChanges = (() => {
    if (!editBaseline || !editModal.isOpen) return false;
    return (
      String(editFormData.id ?? "") !== editBaseline.id ||
      normalizeText(editFormData.nombre) !== editBaseline.nombre ||
      normalizeText(editFormData.descripcion) !== editBaseline.descripcion ||
      parseInt(editFormData.stock_total, 10) !== editBaseline.stock_total ||
      parseInt(editFormData.stock_disponible, 10) !== editBaseline.stock_disponible ||
      String(editFormData.precio_venta) !== String(editBaseline.precio_venta || "") ||
      editFormData.es_prestable !== editBaseline.es_prestable
    );
  })();
  const isEditSaveDisabled =
    isEditSaving ||
    !hasEditChanges ||
    !normalizeText(editFormData.nombre) ||
    (!editFormData.es_prestable && (!editFormData.precio_venta || parseFloat(editFormData.precio_venta) <= 0));

  const isCreateSaveDisabled = 
    !normalizeText(formData.nombre) || 
    formData.stock_total < 1 ||
    (!formData.es_prestable && (!formData.precio_venta || parseFloat(formData.precio_venta) <= 0));

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto p-4 md:p-0">
      {/* Cabecera Estandarizada */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Gestión de <span className="text-blue-700">Insumos</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            Control de insumos prestables y consumibles del taller y mesón.
          </p>
        </div>
        
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto shadow-lg bg-blue-700 hover:bg-blue-800 text-white font-bold h-11 px-6 rounded-xl transition-all"
        >
          <PlusCircle className="mr-2" size={20} />
          Agregar Insumo
        </Button>
      </div>

      {/* Buscador y Filtros */}
      <div className="flex flex-col gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row w-full gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" aria-hidden="true" />
            </div>
            <Input
              type="text"
              placeholder="Buscar insumo..."
              className="pl-10 w-full h-12 text-lg bg-gray-50 border-gray-200 focus:bg-white transition-colors"
              value={searchTerm}
              onChange={handleSearch}
              aria-label="Buscar insumos"
            />
          </div>

          <select 
            className="h-12 rounded-xl border border-slate-200 bg-gray-50 px-4 text-sm font-medium text-slate-700 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            aria-label="Filtrar por tipo"
          >
            <option value="Todos">Todos los tipos</option>
            <option value="Prestable">Solo Prestables</option>
            <option value="Consumible">Solo Consumibles</option>
          </select>
        </div>
      </div>

      {/* Vista en Tabla (Desktop) y Cards (Mobile) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Vista Mobile (Cards) */}
        <div className="md:hidden flex flex-col divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={5} /></div>
          ) : insumosFiltrados.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-medium bg-slate-50/50">
              <Search className="mx-auto mb-3 opacity-20" size={48} />
              No se encontraron insumos registrados.
            </div>
          ) : (
            insumosFiltrados.map((insumo) => (
              <div
                key={insumo.id}
                className="p-5 flex flex-col gap-4 hover:bg-slate-50 active:bg-slate-100 transition-colors"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-slate-900 text-lg leading-tight break-words">
                      {insumo.nombre}
                    </span>
                    <span className="text-sm text-slate-500 font-medium mt-1">
                      {insumo.descripcion || "Sin descripción"}
                    </span>
                    {insumo.precio_venta ? (
                        <span className="text-xs font-bold text-green-700 bg-green-50 px-1.5 py-0.5 rounded border border-green-200 w-fit mt-1">
                          Venta: ${insumo.precio_venta}
                        </span>
                    ) : (
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 w-fit mt-1">
                          Solo préstamo
                        </span>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`py-1.5 px-2.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 border shadow-sm ${insumo.es_prestable ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-purple-50 text-purple-700 border-purple-200'}`}
                    >
                      {insumo.es_prestable ? <PackageOpen size={12}/> : <Box size={12} />}
                      {insumo.es_prestable ? "Prestable" : "Consumible"}
                    </span>
                    <div className="text-center bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 mt-1">
                        <span className={`text-sm font-black ${insumo.stock_disponible <= 3 ? 'text-red-600' : 'text-slate-700'}`}>{insumo.stock_disponible}</span>
                        <span className="text-[10px] font-bold text-slate-500 ml-1">/ {insumo.stock_total}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 h-11 rounded-xl border-slate-200 text-slate-700 font-bold active:scale-95 shadow-sm"
                    onClick={() => openEdit(insumo)}
                  >
                    <Pencil size={18} className="mr-2" /> 
                    Editar Stock / Info
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Vista Desktop (Table) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider">Insumo</th>
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider">Stock</th>
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider">Precio</th>
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider">Tipo</th>
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="p-0">
                    <TableSkeleton rows={8} />
                  </td>
                </tr>
              ) : insumosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500 font-medium">
                    <div className="flex flex-col items-center gap-2">
                      <Search size={40} className="opacity-20" />
                      No se encontraron insumos registrados.
                    </div>
                  </td>
                </tr>
              ) : (
                insumosFiltrados.map((insumo) => (
                  <tr key={insumo.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">{insumo.nombre}</span>
                        <span className="text-sm text-slate-500 font-medium truncate max-w-xs">{insumo.descripcion || "Sin descripción"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                            <span className={`text-lg font-black ${insumo.stock_disponible <= 3 ? 'text-red-600' : 'text-slate-700'}`}>{insumo.stock_disponible}</span>
                            <span className="text-sm font-bold text-slate-400">/ {insumo.stock_total}</span>
                            {insumo.stock_disponible <= 3 && (
                                <AlertTriangle size={16} className="text-red-500" title="Stock Crítico" />
                            )}
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        {insumo.precio_venta ? (
                            <span className="text-sm font-bold text-green-700 bg-green-50 px-2 py-1 rounded border border-green-200">
                                ${insumo.precio_venta}
                            </span>
                        ) : (
                            <span className="text-sm font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded border border-blue-200">
                                Solo préstamo
                            </span>
                        )}
                    </td>
                    <td className="px-6 py-4">
                        <span className={`py-1 px-3 rounded-full text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1 border shadow-sm ${insumo.es_prestable ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-purple-50 text-purple-700 border-purple-200'}`}>
                            {insumo.es_prestable ? <PackageOpen size={12}/> : <Box size={12} />}
                            {insumo.es_prestable ? "Prestable" : "Consumible"}
                        </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(insumo)}
                          className="text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-full h-10 w-10 p-0 transition-all"
                          title="Editar Insumo"
                        >
                          <Pencil size={18} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Creación */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setIsSaving(false);
          createSubmitLockRef.current = false;
        }}
        title="Registrar Nuevo Insumo"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-h-[85vh] overflow-y-auto px-1 pb-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="nombre" className="font-bold text-slate-700 text-lg">
              Nombre del Insumo
            </label>
            <Input 
              id="nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required 
              placeholder="Ej. Arduino Uno / Témpera"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="descripcion" className="font-bold text-slate-700 text-lg">
              Descripción / Detalles
            </label>
            <Input 
              id="descripcion"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              placeholder="Ej. Placa microcontrolador o frasco de 250ml"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
                <label htmlFor="stock_total" className="font-bold text-slate-700 text-lg">
                Stock Total
                </label>
                <Input 
                id="stock_total"
                type="number"
                min="1"
                value={formData.stock_total}
                onChange={(e) => setFormData({ ...formData, stock_total: e.target.value })}
                required 
                />
            </div>
            {formData.es_prestable === false && (
              <div className="flex flex-col gap-2">
                  <label htmlFor="precio_venta" className="font-bold text-slate-700 text-lg">
                  Precio de Venta ($) <span className="text-red-500">*</span>
                  </label>
                  <Input 
                  id="precio_venta"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.precio_venta}
                  onChange={(e) => setFormData({ ...formData, precio_venta: e.target.value })}
                  placeholder="Ej: 500"
                  required
                  />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-bold text-slate-700 text-lg">
              Tipo de Insumo
            </label>
            <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="radio" 
                        name="es_prestable" 
                        checked={formData.es_prestable === true} 
                        onChange={() => setFormData({ ...formData, es_prestable: true })} 
                        className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-slate-700 font-medium">Prestable (Se devuelve)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="radio" 
                        name="es_prestable" 
                        checked={formData.es_prestable === false} 
                        onChange={() => setFormData({ ...formData, es_prestable: false })} 
                        className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-slate-700 font-medium">Consumible (Se gasta)</span>
                </label>
            </div>
          </div>

          <div className="flex gap-4 mt-4">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => setIsModalOpen(false)}
              className="flex-1 min-h-[48px] text-slate-700 font-bold"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="flex-1 min-h-[48px] bg-blue-700 hover:bg-blue-800 font-bold shadow-md shadow-blue-100 disabled:opacity-50" 
              disabled={isCreateSaveDisabled || isSaving}
            >
              {isSaving ? 'Guardando...' : 'Guardar Insumo'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Edición */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={() => {
          setEditModal({ isOpen: false, insumo: null });
          setEditBaseline(null);
          setIsEditSaving(false);
          editSubmitLockRef.current = false;
        }}
        title="Editar Insumo"
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-5 max-h-[85vh] overflow-y-auto px-1 pb-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="edit_nombre" className="font-bold text-slate-700 text-lg">
              Nombre
            </label>
            <Input
              id="edit_nombre"
              value={editFormData.nombre}
              onChange={(e) => setEditFormData({ ...editFormData, nombre: e.target.value })}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_descripcion" className="font-bold text-slate-700 text-lg">
              Descripción
            </label>
            <Input
              id="edit_descripcion"
              value={editFormData.descripcion}
              onChange={(e) => setEditFormData({ ...editFormData, descripcion: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
                <label htmlFor="edit_stock_total" className="font-bold text-slate-700 text-lg">
                Stock Total
                </label>
                <Input
                id="edit_stock_total"
                type="number"
                min="0"
                value={editFormData.stock_total}
                onChange={(e) => setEditFormData({ ...editFormData, stock_total: e.target.value })}
                required
                />
            </div>
            <div className="flex flex-col gap-2">
                <label htmlFor="edit_stock_disponible" className="font-bold text-slate-700 text-lg">
                Stock Disponible
                </label>
                <Input
                id="edit_stock_disponible"
                type="number"
                min="0"
                value={editFormData.stock_disponible}
                onChange={(e) => setEditFormData({ ...editFormData, stock_disponible: e.target.value })}
                required
                />
            </div>
          </div>

          {editFormData.es_prestable === false && (
            <div className="flex flex-col gap-2">
              <label htmlFor="edit_precio_venta" className="font-bold text-slate-700 text-lg">
              Precio de Venta ($) <span className="text-red-500">*</span>
              </label>
              <Input 
              id="edit_precio_venta"
              type="number"
              min="0"
              step="0.01"
              value={editFormData.precio_venta}
              onChange={(e) => setEditFormData({ ...editFormData, precio_venta: e.target.value })}
              placeholder="Ej: 500"
              required
              />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="font-bold text-slate-700 text-lg">
              Tipo de Insumo
            </label>
            <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="radio" 
                        name="edit_es_prestable" 
                        checked={editFormData.es_prestable === true} 
                        onChange={() => setEditFormData({ ...editFormData, es_prestable: true })} 
                        className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-slate-700 font-medium">Prestable</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="radio" 
                        name="edit_es_prestable" 
                        checked={editFormData.es_prestable === false} 
                        onChange={() => setEditFormData({ ...editFormData, es_prestable: false })} 
                        className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-slate-700 font-medium">Consumible</span>
                </label>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditModal({ isOpen: false, insumo: null });
                setEditBaseline(null);
                setIsEditSaving(false);
                editSubmitLockRef.current = false;
              }}
              className="flex-1 min-h-[48px] text-slate-700 font-bold"
              disabled={isEditSaving}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 min-h-[48px] bg-blue-700 hover:bg-blue-800 font-bold shadow-md shadow-blue-100 disabled:opacity-50"
              disabled={isEditSaveDisabled}
            >
              {isEditSaving ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
