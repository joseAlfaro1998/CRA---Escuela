"use client";

import { useState, useEffect, useRef } from "react";
import { PlusCircle, Search, AlertTriangle, CheckCircle2, XCircle, Pencil, Wrench, Trash2, Camera, Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { useAuth } from "@/context/AuthContext";
import { activosService } from "@/services/activosService";
import { normalizeString } from "@/utils/helpers";

// INTENCIÓN: Vista de Inventario de Activos (Equipos) para listar y agregar.
// POR QUÉ: Se separan los activos de los libros porque su gestión de stock es atómica (1 a 1) y tienen números de serie.
export default function ActivosPage() {
  const { user, loading: authLoading } = useAuth();
  const [activos, setActivos] = useState([]);
  const [activosFiltrados, setActivosFiltrados] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editModal, setEditModal] = useState({ isOpen: false, activo: null });
  const [editBaseline, setEditBaseline] = useState(null);
  const [bajaModal, setBajaModal] = useState({ isOpen: false, activo: null, motivo: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState("Todos"); // "Todos", "Disponible", "Prestado", "En Mantención"
  const [isEditSaving, setIsEditSaving] = useState(false);
  const createSubmitLockRef = useRef(false);
  const editSubmitLockRef = useRef(false);

  // Estado para el formulario
  const [formData, setFormData] = useState({ 
    nombre: "", 
    tipo: "", 
    numero_serie: "",
    descripcion: "",
    estado: "Disponible" 
  });

  const [editFormData, setEditFormData] = useState({
    id: "",
    nombre: "",
    tipo: "Data",
    numero_serie: "",
    descripcion: "",
  });

  const normalizeText = (value) => String(value ?? "").trim();

  useEffect(() => {
    if (!authLoading && user) {
      cargarActivos();
    }
  }, [authLoading, user]);

  useEffect(() => {
    aplicarFiltros();
  }, [searchTerm, filtroEstado, activos]);

  const cargarActivos = async () => {
    setIsLoading(true);
    try {
      const data = await activosService.obtenerActivos();
      setActivos(data || []); 
    } catch (error) {
      console.error("Error al cargar activos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const aplicarFiltros = () => {
    let filtrados = [...activos];

    if (searchTerm.trim() !== "") {
      const normalizedTerm = normalizeString(searchTerm);
      filtrados = filtrados.filter(activo => 
        normalizeString(activo.nombre).includes(normalizedTerm) || 
        normalizeString(activo.numero_serie || "").includes(normalizedTerm) ||
        normalizeString(activo.tipo).includes(normalizedTerm)
      );
    }

    if (filtroEstado !== "Todos") {
      if (filtroEstado === "Mantenimiento") {
        // INTENCIÓN: Unificar estados técnicos.
        // POR QUÉ: 'Mantenimiento' y 'En Reparación' son semánticamente iguales para la gestión.
        filtrados = filtrados.filter(activo => activo.estado === "Mantenimiento" || activo.estado === "En Reparación");
      } else {
        filtrados = filtrados.filter(activo => activo.estado === filtroEstado);
      }
    } else {
      // INTENCIÓN: Limpiar el inventario activo.
      // POR QUÉ: Los equipos 'De Baja' no deben ocupar espacio visual en la vista general
      // ya que no están operativos para préstamos.
      filtrados = filtrados.filter(activo => activo.estado !== "De Baja");
    }

    setActivosFiltrados(filtrados);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (createSubmitLockRef.current || isSaving) return;
    const nombre = normalizeText(formData.nombre);
    const tipo = normalizeText(formData.tipo);

    if (!nombre || !tipo) {
      toast.error("Completa los campos obligatorios.", {
        description: "Debes ingresar un nombre y seleccionar un tipo.",
      });
      return;
    }

    createSubmitLockRef.current = true;
    const loadingToast = toast.loading("Registrando equipo...");
    setIsSaving(true);
    try {
      await activosService.agregarActivo(formData);
      toast.success("Equipo registrado.", { id: loadingToast });
      await cargarActivos();
      setIsModalOpen(false);
      setFormData({ nombre: "", tipo: "", numero_serie: "", descripcion: "", estado: "Disponible" });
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

  const openEdit = (activo) => {
    setEditBaseline({
      id: String(activo?.id ?? ""),
      nombre: normalizeText(activo?.nombre),
      tipo: normalizeText(activo?.tipo),
      numero_serie: normalizeText(activo?.numero_serie),
      descripcion: normalizeText(activo?.descripcion),
    });
    setEditFormData({
      id: String(activo?.id ?? ""),
      nombre: String(activo?.nombre ?? ""),
      tipo: String(activo?.tipo ?? "Data"),
      numero_serie: String(activo?.numero_serie ?? ""),
      descripcion: String(activo?.descripcion ?? ""),
    });
    setEditModal({ isOpen: true, activo });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (editSubmitLockRef.current || isEditSaving) return;
    editSubmitLockRef.current = true;
    const loadingToast = toast.loading("Guardando cambios...");
    setIsEditSaving(true);
    try {
      await activosService.editarActivo({
        id: editFormData.id,
        nombre: editFormData.nombre,
        tipo: editFormData.tipo,
        numero_serie: editFormData.numero_serie,
        descripcion: editFormData.descripcion,
      });

      toast.success("Equipo actualizado.", { id: loadingToast });
      setEditModal({ isOpen: false, activo: null });
      setEditBaseline(null);
      await cargarActivos();
    } catch (error) {
      toast.error("No se pudo actualizar el equipo.", {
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
      normalizeText(editFormData.tipo) !== editBaseline.tipo ||
      normalizeText(editFormData.numero_serie) !== editBaseline.numero_serie ||
      normalizeText(editFormData.descripcion) !== editBaseline.descripcion
    );
  })();
  const isEditSaveDisabled =
    isEditSaving ||
    !hasEditChanges ||
    !normalizeText(editFormData.nombre) ||
    !normalizeText(editFormData.tipo);

  const isCreateSaveDisabled = !normalizeText(formData.nombre) || !normalizeText(formData.tipo);

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto p-4 md:p-0">
      {/* Cabecera de la sección (Light Mode Refactored) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Gestión de <span className="text-blue-700">Equipos</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            Control de inventario tecnológico y activos del establecimiento.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" aria-hidden="true" />
              </div>
              <Input
                type="text"
                placeholder="Buscar equipo o serie..."
                className="pl-10 w-full"
                value={searchTerm}
                onChange={handleSearch}
                aria-label="Buscar equipos"
              />
            </div>

            <select 
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              aria-label="Filtrar por estado"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Disponible">Disponibles</option>
              <option value="Prestado">Prestados</option>
              <option value="Mantenimiento">En Mantenimiento 🛠️</option>
              <option value="De Baja">Fuera de Servicio ❌</option>
            </select>
          </div>
          
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto shadow-md bg-blue-700 hover:bg-blue-800 font-bold h-10 px-6"
          >
            <PlusCircle className="mr-2" size={20} />
            Agregar Activo
          </Button>
        </div>
      </div>

      {/* Vista en Tabla (Desktop) y Cards (Mobile) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Vista Mobile (Cards) */}
        <div className="md:hidden flex flex-col divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={5} /></div>
          ) : activosFiltrados.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-medium bg-slate-50/50">
              <Search className="mx-auto mb-3 opacity-20" size={48} />
              No se encontraron equipos registrados.
            </div>
          ) : (
            activosFiltrados.map((activo) => (
              <div
                key={activo.id}
                className="p-5 flex flex-col gap-4 hover:bg-slate-50 active:bg-slate-100 transition-colors"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-slate-900 text-lg leading-tight break-words">
                      {activo.nombre}
                    </span>
                    <span className="text-xs font-mono text-slate-500 mt-1 uppercase tracking-tighter bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 w-fit">
                      SN: {activo.numero_serie || "N/A"}
                    </span>
                    <span className="text-sm text-slate-500 font-medium mt-1">
                      {activo.tipo}
                    </span>
                  </div>
                  {(() => {
                    let label = activo.estado;
                    let style = "bg-emerald-50 text-emerald-700 border-emerald-200";
                    let Icon = CheckCircle2;

                    if (label === 'Prestado') {
                      style = "bg-blue-50 text-blue-700 border-blue-200";
                      Icon = PlusCircle;
                    } else if (label === 'Mantenimiento' || label === 'En Reparación') {
                      style = "bg-amber-50 text-amber-700 border-amber-200";
                      Icon = AlertTriangle;
                      label = 'Mantenimiento'; // Unificar etiqueta visual
                    } else if (label === 'De Baja') {
                      style = "bg-slate-100 text-slate-600 border-slate-300";
                      Icon = XCircle;
                    }

                    return (
                      <span
                        className={`py-1.5 px-2.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 shrink-0 border shadow-sm ${style}`}
                      >
                        <Icon size={12} />
                        {label}
                      </span>
                    );
                  })()}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 h-11 rounded-xl border-slate-200 text-slate-700 font-bold active:scale-95 shadow-sm disabled:opacity-50"
                    onClick={() => openEdit(activo)}
                    disabled={activo.estado === 'De Baja'}
                  >
                    <Pencil size={18} className="mr-2" /> 
                    {activo.estado === 'De Baja' ? 'Equipo de Baja' : 'Editar Equipo'}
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
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider">Equipo</th>
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider">Tipo / Serie</th>
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider">Estado</th>
                <th scope="col" className="px-6 py-4 font-bold text-sm uppercase tracking-wider text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="4" className="p-0">
                    <TableSkeleton rows={8} />
                  </td>
                </tr>
              ) : activosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-500 font-medium">
                    <div className="flex flex-col items-center gap-2">
                      <Search size={40} className="opacity-20" />
                      No se encontraron equipos registrados.
                    </div>
                  </td>
                </tr>
              ) : (
                activosFiltrados.map((activo) => (
                  <tr key={activo.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">{activo.nombre}</span>
                        <span className="text-sm text-slate-500 font-medium truncate max-w-xs">{activo.descripcion || "Sin descripción"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-bold text-slate-700">{activo.tipo}</span>
                        <span className="text-xs font-mono text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200 w-fit">
                          {activo.numero_serie || "S/N"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {(() => {
                        let label = activo.estado;
                        let style = "bg-emerald-50 text-emerald-700 border-emerald-200";
                        let Icon = CheckCircle2;

                        if (label === 'Prestado') {
                          style = "bg-blue-50 text-blue-700 border-blue-200";
                          Icon = PlusCircle;
                        } else if (label === 'Mantenimiento' || label === 'En Reparación') {
                          style = "bg-amber-50 text-amber-700 border-amber-200";
                          Icon = AlertTriangle;
                          label = 'Mantenimiento'; // Unificar etiqueta visual
                        } else if (label === 'De Baja') {
                          style = "bg-slate-100 text-slate-600 border-slate-300";
                          Icon = XCircle;
                        }

                        return (
                          <span className={`py-1 px-3 rounded-full text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1 border shadow-sm ${style}`}>
                            <Icon size={12} />
                            {label}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(activo)}
                          disabled={activo.estado === 'De Baja'}
                          className="text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-full h-10 w-10 p-0 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                          title={activo.estado === 'De Baja' ? "No se puede editar un equipo de baja" : "Editar Equipo"}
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

      {/* Modal de Creación (Prioridad SN + Scanning UI) */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setIsSaving(false);
          createSubmitLockRef.current = false;
        }}
        title="Registrar Nuevo Activo"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-h-[85vh] overflow-y-auto px-1 pb-4">
          {/* Prioridad: Nº Serie */}
          <div className="flex flex-col gap-2">
            <label htmlFor="numero_serie" className="font-bold text-slate-700 text-lg flex items-center justify-between">
              <span>Nº de Serie / Activo</span>
            </label>
            <Input 
              id="numero_serie"
              value={formData.numero_serie}
              onChange={(e) => setFormData({ ...formData, numero_serie: e.target.value })}
              placeholder="Ej. SN-123456789"
              className="text-lg"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="nombre" className="font-bold text-slate-700 text-lg">
              Nombre del Equipo
            </label>
            <Input 
              id="nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required 
              placeholder="Ej. Proyector Epson Sala 1"
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label htmlFor="tipo" className="font-bold text-slate-700 text-lg">
              Tipo de Activo
            </label>
            <select 
              id="tipo"
              className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none h-11 font-medium transition-all"
              value={formData.tipo}
              onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
              required
            >
              <option value="" disabled>Seleccionar tipo...</option>
              <option value="Data">Data Proyector</option>
              <option value="Notebook">Notebook</option>
              <option value="Tablet">Tablet / iPad</option>
              <option value="Parlante">Parlante / Audio</option>
              <option value="Microscopio">Microscopio</option>
              <option value="Otro">Otro Activo</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="descripcion" className="font-bold text-slate-700 text-lg">
              Descripción / Detalles
            </label>
            <Input 
              id="descripcion"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              placeholder="Ej. Incluye bolso, control remoto y cable HDMI."
            />
          </div>

          <div className="flex gap-4 mt-4">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => {
                setIsModalOpen(false);
                setIsSaving(false);
                createSubmitLockRef.current = false;
              }}
              className="flex-1 min-h-[48px] text-slate-700 font-bold"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="flex-1 min-h-[48px] bg-blue-700 hover:bg-blue-800 font-bold shadow-md shadow-blue-100 disabled:opacity-50 disabled:cursor-not-allowed" 
              disabled={isCreateSaveDisabled || isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 size={20} className="animate-spin mr-2" />
                  <span>Guardando...</span>
                </>
              ) : (
                'Guardar Equipo'
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Edición */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={() => {
          setEditModal({ isOpen: false, activo: null });
          setEditBaseline(null);
          setIsEditSaving(false);
          editSubmitLockRef.current = false;
        }}
        title="Editar Información de Equipo"
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-5 max-h-[85vh] overflow-y-auto px-1 pb-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="edit_numero_serie" className="font-bold text-slate-700 text-lg">
              Número de Serie
            </label>
            <Input
              id="edit_numero_serie"
              value={editFormData.numero_serie}
              onChange={(e) => setEditFormData({ ...editFormData, numero_serie: e.target.value })}
              className="font-mono"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_nombre" className="font-bold text-slate-700 text-lg">
              Nombre del Equipo
            </label>
            <Input
              id="edit_nombre"
              value={editFormData.nombre}
              onChange={(e) => setEditFormData({ ...editFormData, nombre: e.target.value })}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_tipo" className="font-bold text-slate-700 text-lg">
              Tipo
            </label>
            <select
              id="edit_tipo"
              className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none h-11 font-medium transition-all"
              value={editFormData.tipo}
              onChange={(e) => setEditFormData({ ...editFormData, tipo: e.target.value })}
              required
            >
              <option value="Data">Data Proyector</option>
              <option value="Notebook">Notebook</option>
              <option value="Tablet">Tablet / iPad</option>
              <option value="Parlante">Parlante / Audio</option>
              <option value="Microscopio">Microscopio</option>
              <option value="Otro">Otro Activo</option>
            </select>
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

          <div className="flex gap-4 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditModal({ isOpen: false, activo: null });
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
              className="flex-1 min-h-[48px] bg-blue-700 hover:bg-blue-800 font-bold shadow-md shadow-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isEditSaveDisabled}
            >
              {isEditSaving ? (
                <>
                  <Loader2 size={20} className="animate-spin mr-2" />
                  <span>Actualizando...</span>
                </>
              ) : (
                'Guardar Cambios'
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
