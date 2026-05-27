"use client";

import { useState, useEffect } from "react";
import { PlusCircle, Search, AlertTriangle, CheckCircle2, XCircle, Pencil, Wrench, Trash2 } from "lucide-react";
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
  const [filtroEstado, setFiltroEstado] = useState("Todos"); // "Todos", "Disponible", "Prestado", "En Mantención"
  const [isEditSaving, setIsEditSaving] = useState(false);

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
      filtrados = filtrados.filter(activo => activo.estado === filtroEstado);
    }

    setActivosFiltrados(filtrados);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nombre = normalizeText(formData.nombre);
    const tipo = normalizeText(formData.tipo);

    if (!nombre || !tipo) {
      toast.error("Completa los campos obligatorios.", {
        description: "Debes ingresar un nombre y seleccionar un tipo.",
      });
      return;
    }

    const loadingToast = toast.loading("Guardando equipo...");
    try {
      await activosService.agregarActivo(formData);
      toast.success("¡Equipo agregado correctamente!", { id: loadingToast });
      await cargarActivos();
      setIsModalOpen(false);
      setFormData({ nombre: "", tipo: "", numero_serie: "", descripcion: "", estado: "Disponible" });
    } catch (error) {
      toast.error("Error al guardar", {
        id: loadingToast,
        description: error.message || "No se pudo conectar con la base de datos.",
      });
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
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto p-4 md:p-0">
      {/* Cabecera de la sección */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            Inventario de Equipos
          </h2>
          <p className="text-gray-600 text-lg mt-1">
            Gestiona datas, notebooks y otros activos tecnológicos.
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
                placeholder="Buscar por nombre o serie..."
                className="pl-10 w-full"
                value={searchTerm}
                onChange={handleSearch}
                aria-label="Buscar equipos"
              />
            </div>

            <select 
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              aria-label="Filtrar por estado"
            >
              <option value="Todos">Todos los equipos</option>
              <option value="Disponible">Solo Disponibles</option>
              <option value="Prestado">Prestados</option>
              <option value="En Mantención">En Mantención ⚠️</option>
              <option value="De Baja">Dados de Baja ❌</option>
            </select>
          </div>
          
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto shadow-md bg-blue-700 hover:bg-blue-800"
          >
            <PlusCircle className="mr-2" size={24} aria-hidden="true" />
            Agregar Activo
          </Button>
        </div>
      </div>

      {/* Vista en Tabla (Desktop) y Cards (Mobile) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Vista Mobile (Cards) */}
        <div className="md:hidden bg-gray-50 p-3 flex flex-col gap-3">
          {isLoading ? (
            <div className="bg-white rounded-xl border border-gray-200 p-4"><TableSkeleton rows={5} /></div>
          ) : activosFiltrados.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
              No hay equipos registrados con los filtros seleccionados.
            </div>
          ) : (
            activosFiltrados.map((activo) => (
              <div
                key={activo.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col gap-4"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-gray-900 text-base leading-snug break-words">
                      {activo.nombre}
                    </span>
                    <span className="text-sm text-gray-500 break-all">
                      Serie: {activo.numero_serie || "N/A"}
                    </span>
                  </div>
                  {(() => {
                    let label = activo.estado;
                    let style = "bg-green-100 text-green-800";
                    let Icon = CheckCircle2;

                    if (label === 'Prestado') {
                      style = "bg-blue-100 text-blue-800";
                      Icon = PlusCircle; // Reemplazo visual
                    } else if (label === 'En Mantención') {
                      style = "bg-yellow-100 text-yellow-800";
                      Icon = AlertTriangle;
                    } else if (label === 'De Baja') {
                      style = "bg-gray-100 text-gray-800";
                      Icon = XCircle;
                    }

                    return (
                      <span
                        className={`py-1.5 px-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 shrink-0 ${style}`}
                      >
                        <Icon size={12} />
                        {label}
                      </span>
                    );
                  })()}
                </div>

                {/* Las acciones de mantención se movieron al Dashboard */}
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 h-12 rounded-xl border-gray-200 text-gray-900 font-bold active:scale-95"
                    onClick={() => openEdit(activo)}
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
                <th scope="col" className="px-6 py-4 font-bold">Equipo</th>
                <th scope="col" className="px-6 py-4 font-bold">Tipo</th>
                <th scope="col" className="px-6 py-4 font-bold">Nº Serie</th>
                <th scope="col" className="px-6 py-4 font-bold">Estado</th>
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
              ) : activosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No hay equipos registrados con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                activosFiltrados.map((activo) => (
                  <tr key={activo.id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{activo.nombre}</span>
                        <span className="text-sm text-gray-500">{activo.descripcion || "-"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{activo.tipo}</td>
                    <td className="px-6 py-4 text-gray-700 font-mono text-sm">{activo.numero_serie || "-"}</td>
                    <td className="px-6 py-4">
                      {(() => {
                        let label = activo.estado;
                        let style = "bg-green-100 text-green-800";
                        let Icon = CheckCircle2;

                        if (label === 'Prestado') {
                          style = "bg-blue-100 text-blue-800";
                          Icon = PlusCircle; // Reemplazo visual simple
                        } else if (label === 'En Mantención') {
                          style = "bg-amber-100 text-amber-800";
                          Icon = AlertTriangle;
                        } else if (label === 'De Baja') {
                          style = "bg-gray-100 text-gray-800";
                          Icon = XCircle;
                        }

                        return (
                          <span className={`py-1 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1 ${style}`}>
                            <Icon size={12} />
                            {label}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2 min-w-[60px]">
                        <div className="w-10 h-10 flex items-center justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(activo)}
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

      {/* Modal accesible para agregar equipo */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Registrar Nuevo Equipo"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="nombre" className="font-bold text-gray-700 text-lg">
              Nombre del Equipo
            </label>
            <Input 
              id="nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required 
              placeholder="Ej. Data Proyector Epson Sala 1"
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="tipo" className="font-bold text-gray-700 text-lg">
                Tipo
              </label>
              <select 
                id="tipo"
                className="flex h-12 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.tipo}
                onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                required
              >
                <option value="" disabled>
                  Seleccionar...
                </option>
                <option value="Data">Data Proyector</option>
                <option value="Notebook">Notebook</option>
                <option value="Parlante">Parlante / Audio</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="numero_serie" className="font-bold text-gray-700 text-lg">
                Número de Serie
              </label>
              <Input 
                id="numero_serie"
                value={formData.numero_serie}
                onChange={(e) => setFormData({ ...formData, numero_serie: e.target.value })}
                placeholder="Ej. SN-12345"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="descripcion" className="font-bold text-gray-700 text-lg">
              Descripción / Detalles
            </label>
            <Input 
              id="descripcion"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              placeholder="Ej. Incluye bolso y cable HDMI"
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
            <Button type="submit" className="flex-1" disabled={isCreateSaveDisabled}>
              Guardar Equipo
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={editModal.isOpen}
        onClose={() => {
          setEditModal({ isOpen: false, activo: null });
          setEditBaseline(null);
          setIsEditSaving(false);
        }}
        title="Editar Equipo"
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="edit_nombre" className="font-bold text-gray-700 text-lg">
              Nombre del Equipo
            </label>
            <Input
              id="edit_nombre"
              value={editFormData.nombre}
              onChange={(e) => setEditFormData({ ...editFormData, nombre: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="edit_tipo" className="font-bold text-gray-700 text-lg">
                Tipo
              </label>
              <select
                id="edit_tipo"
                className="flex h-12 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={editFormData.tipo}
                onChange={(e) => setEditFormData({ ...editFormData, tipo: e.target.value })}
              >
                <option value="Data">Data Proyector</option>
                <option value="Notebook">Notebook</option>
                <option value="Parlante">Parlante / Audio</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="edit_numero_serie" className="font-bold text-gray-700 text-lg">
                Número de Serie
              </label>
              <Input
                id="edit_numero_serie"
                value={editFormData.numero_serie}
                onChange={(e) => setEditFormData({ ...editFormData, numero_serie: e.target.value })}
                placeholder="Ej. SN-12345"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_descripcion" className="font-bold text-gray-700 text-lg">
              Descripción / Detalles
            </label>
            <Input
              id="edit_descripcion"
              value={editFormData.descripcion}
              onChange={(e) => setEditFormData({ ...editFormData, descripcion: e.target.value })}
              placeholder="Ej. Incluye bolso y cable HDMI"
            />
            {!hasEditChanges ? (
              <div className="text-sm text-gray-500">No hay cambios para guardar.</div>
            ) : null}
          </div>

          <div className="flex gap-4 mt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditModal({ isOpen: false, activo: null });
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
    </div>
  );
}
