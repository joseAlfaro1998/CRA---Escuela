"use client";

import { useState, useEffect } from "react";
import { UserPlus, Users, Search, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { useAuth } from "@/context/AuthContext";
import { sociosService } from "@/services/sociosService";
import { validarRut, normalizeString, capitalizeFirstLetter, formatRut } from "@/utils/helpers";

// INTENCIÓN: Vista principal de Socios para buscar y agregar alumnos/profesores.
// POR QUÉ: Reutiliza patrones de Inventario, pero añade un buscador en tiempo real
// para que la encargada no tenga que scrollear para encontrar un RUT o nombre.

export default function SociosPage() {
  const { user, loading: authLoading } = useAuth();
  const [socios, setSocios] = useState([]);
  const [sociosFiltrados, setSociosFiltrados] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editModal, setEditModal] = useState({ isOpen: false, socio: null });
  const [editBaseline, setEditBaseline] = useState(null);
  const [editFormData, setEditFormData] = useState({
    id: "",
    rut: "",
    nombre_completo: "",
    tipo: "Estudiante",
    curso: "",
  });
  const [isEditSaving, setIsEditSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Estado para el formulario adaptado al esquema SQL
  const [formData, setFormData] = useState({ 
    rut: "", 
    nombre_completo: "", 
    tipo: "Estudiante",
    curso: "" 
  });

  const normalizeText = (value) => String(value ?? "").trim();

  useEffect(() => {
    if (!authLoading && user) {
      cargarSocios();
    }
  }, [authLoading, user]);

  const cargarSocios = async () => {
    setIsLoading(true);
    try {
      const data = await sociosService.obtenerSocios();
      setSocios(data || []); 
      setSociosFiltrados(data || []);
    } catch (error) {
      console.error("Error al cargar:", error);
      toast.error("Error de conexión", {
        description: "No se pudieron cargar los socios desde el servidor."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    const rawValue = e.target.value;
    
    // Lógica: Si parece un RUT (empieza con número), aplicamos máscara.
    // Si contiene letras (más allá de la K), lo tratamos como nombre y no aplicamos máscara.
    const looksLikeRut = /^[0-9.]/.test(rawValue);
    const hasNameLetters = /[a-jl-zA-JL-Z]/.test(rawValue);
    
    const value = (looksLikeRut && !hasNameLetters) ? formatRut(rawValue) : rawValue;
    
    setSearchTerm(value);
    
    if (value.trim() === "") {
      setSociosFiltrados(socios);
      return;
    }
    
    const normalizedTerm = normalizeString(value);
    const filtrados = socios.filter(socio => 
      normalizeString(socio.nombre_completo).includes(normalizedTerm) || 
      normalizeString(socio.rut).includes(normalizedTerm) ||
      normalizeString(socio.curso || "").includes(normalizedTerm)
    );
    
    setSociosFiltrados(filtrados);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validarRut(formData.rut)) {
      toast.error("RUT Inválido", {
        description: "Por favor, verifica que el RUT y su dígito verificador sean correctos."
      });
      return;
    }

    if (!['Estudiante', 'Profesor'].includes(formData.tipo)) {
      toast.error("Tipo de Socio inválido", {
        description: "Por favor, selecciona entre Estudiante o Profesor."
      });
      return;
    }
    
    const loadingToast = toast.loading("Registrando socio...");
    try {
      // Normalización antes de enviar a DB para coincidir con CHECK constraints
      const socioNormalizado = {
        ...formData,
        tipo: capitalizeFirstLetter(formData.tipo),
      };
      
      await sociosService.agregarSocio(socioNormalizado);
      toast.success("¡Socio registrado con éxito!", {
        id: loadingToast,
      });
      await cargarSocios();
      setIsModalOpen(false);
      setFormData({ rut: "", nombre_completo: "", tipo: "Estudiante", curso: "" });
    } catch (error) {
      toast.error("Error al registrar", {
        id: loadingToast,
        description: error.message || "No se pudo guardar el registro.",
      });
    }
  };

  const openEdit = (socio) => {
    // Abre el modal de edición y toma una "foto" del estado original
    // para saber si el usuario realmente cambió algo.
    setEditBaseline({
      id: String(socio?.id ?? ""),
      rut: normalizeText(socio?.rut),
      nombre_completo: normalizeText(socio?.nombre_completo),
      tipo: normalizeText(socio?.tipo),
      curso: normalizeText(socio?.curso),
    });

    setEditFormData({
      id: String(socio?.id ?? ""),
      rut: String(socio?.rut ?? ""),
      nombre_completo: String(socio?.nombre_completo ?? ""),
      tipo: String(socio?.tipo ?? "Estudiante"),
      curso: String(socio?.curso ?? ""),
    });

    setEditModal({ isOpen: true, socio });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    // Nota: el RUT se mantiene solo lectura porque suele usarse como identificador
    // y cambiarlo puede romper referencias en préstamos/historial.
    const id = String(editFormData.id ?? "").trim();
    const nombre = normalizeText(editFormData.nombre_completo);
    const tipo = normalizeText(editFormData.tipo);
    const curso = normalizeText(editFormData.curso);

    if (!id) {
      toast.error("No se pudo editar", { description: "Falta el ID del socio." });
      return;
    }

    if (!nombre) {
      toast.error("Campo obligatorio", { description: "El nombre completo es obligatorio." });
      return;
    }

    if (!["Estudiante", "Profesor"].includes(tipo)) {
      toast.error("Tipo inválido", { description: "Selecciona Estudiante o Profesor." });
      return;
    }

    const loadingToast = toast.loading("Guardando cambios...");
    setIsEditSaving(true);
    try {
      await sociosService.editarSocio({
        id,
        nombre_completo: nombre,
        tipo,
        curso,
      });

      toast.success("Socio actualizado.", { id: loadingToast });
      setEditModal({ isOpen: false, socio: null });
      setEditBaseline(null);
      await cargarSocios();
    } catch (error) {
      toast.error("No se pudo actualizar el socio.", {
        id: loadingToast,
        description: error.message || "Error al guardar cambios.",
      });
    } finally {
      setIsEditSaving(false);
    }
  };

  const hasEditChanges = (() => {
    // Detecta cambios reales para no guardar "lo mismo" y evitar clicks innecesarios.
    if (!editBaseline || !editModal.isOpen) return false;
    return (
      String(editFormData.id ?? "") !== editBaseline.id ||
      normalizeText(editFormData.rut) !== editBaseline.rut ||
      normalizeText(editFormData.nombre_completo) !== editBaseline.nombre_completo ||
      normalizeText(editFormData.tipo) !== editBaseline.tipo ||
      normalizeText(editFormData.curso) !== editBaseline.curso
    );
  })();

  const isEditSaveDisabled =
    isEditSaving ||
    !hasEditChanges ||
    !normalizeText(editFormData.nombre_completo) ||
    !["Estudiante", "Profesor"].includes(normalizeText(editFormData.tipo));

  return (
    <div className="flex flex-col gap-6">
      {/* Cabecera y buscador */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Users className="text-blue-700" size={32} aria-hidden="true" />
            Gestión de Socios
          </h2>
          <p className="text-gray-600 text-lg mt-1">
            Administra alumnos y profesores de la escuela.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-4">
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </div>
            <Input
              type="text"
              placeholder="Buscar por RUT o Nombre..."
              className="pl-10 w-full"
              value={searchTerm}
              onChange={handleSearch}
              aria-label="Buscar socios"
            />
          </div>
          
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto shadow-md"
            aria-haspopup="dialog"
          >
            <UserPlus className="mr-2" size={24} aria-hidden="true" />
            Inscribir Socio
          </Button>
        </div>
      </div>

      {/* Tabla de Socios */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Vista Mobile (Cards) */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rows={5} />
            </div>
          ) : sociosFiltrados.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No se encontraron socios registrados.
            </div>
          ) : (
            sociosFiltrados.map((socio) => (
              <div key={socio.id} className="p-4 flex flex-col gap-2 hover:bg-gray-50 active:bg-gray-100 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-gray-900 text-lg leading-tight">{socio.nombre_completo}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(socio)}
                    className="h-10 w-10 inline-flex items-center justify-center rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                    aria-label="Editar socio"
                    title="Editar"
                  >
                    <Pencil size={18} />
                  </button>
                  <span className={`py-1 px-2 rounded-lg text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                    socio.tipo === 'Estudiante' ? 'bg-green-100 text-green-800' :
                    socio.tipo === 'Profesor' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {socio.tipo}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-600 mt-1">
                  <span className="font-mono">{socio.rut}</span>
                  <span className="font-medium bg-gray-100 px-2 py-0.5 rounded text-gray-700">
                    {socio.curso || "Sin Curso"}
                  </span>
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
                <th scope="col" className="px-6 py-4 font-bold">RUT</th>
                <th scope="col" className="px-6 py-4 font-bold">Nombre Completo</th>
                <th scope="col" className="px-6 py-4 font-bold">Tipo</th>
                <th scope="col" className="px-6 py-4 font-bold">Curso/Depto</th>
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
              ) : sociosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No se encontraron socios registrados.
                  </td>
                </tr>
              ) : (
                sociosFiltrados.map((socio) => (
                  <tr key={socio.id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-gray-700">{socio.rut}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{socio.nombre_completo}</td>
                    <td className="px-6 py-4">
                      <span className={`py-1 px-3 rounded-full text-sm font-bold inline-block ${
                        socio.tipo === 'Estudiante' ? 'bg-green-100 text-green-800' :
                        socio.tipo === 'Profesor' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {socio.tipo}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{socio.curso || "-"}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(socio)}
                          className="text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-full h-10 w-10 p-0"
                          title="Editar"
                        >
                          <Pencil size={20} />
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

      {/* Modal para Inscribir Socio */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Inscribir Nuevo Socio"
        showCloseButton={false}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="rut" className="font-bold text-gray-700 text-lg">
              RUT
            </label>
            <Input 
              id="rut"
              value={formData.rut}
              onChange={(e) => setFormData({ ...formData, rut: formatRut(e.target.value) })}
              required 
              placeholder="Ej. 12.345.678-9"
              maxLength={12}
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label htmlFor="nombre_completo" className="font-bold text-gray-700 text-lg">
              Nombre Completo
            </label>
            <Input 
              id="nombre_completo"
              value={formData.nombre_completo}
              onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
              required 
              placeholder="Ej. Juan Pérez"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="tipo" className="font-bold text-gray-700 text-lg">
                Tipo de Socio
              </label>
              <select 
                id="tipo"
                className="flex h-12 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.tipo}
                onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                required
              >
                <option value="Estudiante">Estudiante</option>
                <option value="Profesor">Profesor</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="curso" className="font-bold text-gray-700 text-lg">
                Curso / Departamento
              </label>
              <Input 
                id="curso"
                value={formData.curso}
                onChange={(e) => setFormData({ ...formData, curso: e.target.value })}
                placeholder="Ej. 7mo Básico o Depto. Ciencias"
              />
            </div>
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
            <Button type="submit" className="flex-1">
              Guardar Socio
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={editModal.isOpen}
        onClose={() => {
          setEditModal({ isOpen: false, socio: null });
          setEditBaseline(null);
        }}
        title="Editar Socio"
        showCloseButton={false}
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="edit_rut" className="font-bold text-gray-700 text-lg">
              RUT
            </label>
            <Input
              id="edit_rut"
              value={editFormData.rut}
              disabled
              placeholder="—"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="edit_nombre_completo" className="font-bold text-gray-700 text-lg">
              Nombre Completo
            </label>
            <Input
              id="edit_nombre_completo"
              value={editFormData.nombre_completo}
              onChange={(e) => setEditFormData({ ...editFormData, nombre_completo: e.target.value })}
              required
              placeholder="Ej. Juan Pérez"
              disabled={isEditSaving}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="edit_tipo" className="font-bold text-gray-700 text-lg">
                Tipo de Socio
              </label>
              <select
                id="edit_tipo"
                className="flex h-12 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={editFormData.tipo}
                onChange={(e) => setEditFormData({ ...editFormData, tipo: e.target.value })}
                required
                disabled={isEditSaving}
              >
                <option value="Estudiante">Estudiante</option>
                <option value="Profesor">Profesor</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="edit_curso" className="font-bold text-gray-700 text-lg">
                Curso / Departamento
              </label>
              <Input
                id="edit_curso"
                value={editFormData.curso}
                onChange={(e) => setEditFormData({ ...editFormData, curso: e.target.value })}
                placeholder="Ej. 7mo Básico o Depto. Ciencias"
                disabled={isEditSaving}
              />
            </div>
          </div>

          <div className="flex gap-4 mt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditModal({ isOpen: false, socio: null });
                setEditBaseline(null);
              }}
              className="flex-1"
              disabled={isEditSaving}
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
