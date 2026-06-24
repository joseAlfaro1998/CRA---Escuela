"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { UserPlus, Users, Search, Pencil, GraduationCap, Building2, SlidersHorizontal, Check, AlertCircle, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { useAuth } from "@/context/AuthContext";
import { sociosService } from "@/services/sociosService";
import { validarRut, normalizeString, capitalizeFirstLetter, formatRut } from "@/utils/helpers";
import { CURSOS_MARTA_BRUNET, DEPARTAMENTOS_MARTA_BRUNET } from "@/utils/constants";

// INTENCIÓN: Vista principal de Socios para buscar y agregar alumnos/profesores.
// POR QUÉ: Reutiliza patrones de Inventario, pero añade un buscador en tiempo real
// para que la encargada no tenga que scrollear para encontrar un RUT o nombre.

export default function SociosPage() {
  const { user, loading: authLoading } = useAuth();
  const [socios, setSocios] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("Todos");
  const [filtroCurso, setFiltroCurso] = useState("Todos");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef(null);

  // Lista de socios filtrada por búsqueda, tipo y curso.
  const sociosFiltrados = useMemo(() => {
    const term = normalizeString(searchTerm);
    const termTipo = String(filtroTipo || "").trim().toLowerCase();
    const termCurso = String(filtroCurso || "").trim().toLowerCase();

    return (socios || []).filter((s) => {
      const matchesSearch = normalizeString(s.nombre_completo).includes(term) || 
                            normalizeString(s.rut).includes(term);
      
      const tipoSocio = String(s?.tipo ?? "").trim().toLowerCase();
      const cursoSocio = String(s?.curso ?? "").trim().toLowerCase();

      const matchesTipo = !termTipo || termTipo === "todos" || tipoSocio === termTipo;
      const matchesCurso = !termCurso || termCurso === "todos" || cursoSocio === termCurso;

      return matchesSearch && matchesTipo && matchesCurso;
    });
  }, [socios, searchTerm, filtroTipo, filtroCurso]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editModal, setEditModal] = useState({ isOpen: false, socio: null });
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    socio: null,
    resumen: null,
  });
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [editBaseline, setEditBaseline] = useState(null);
  const [editFormData, setEditFormData] = useState({
    id: "",
    rut: "",
    nombre_completo: "",
    tipo: "Estudiante",
    curso: "",
  });
  const [isEditSaving, setIsEditSaving] = useState(false);
  const [isDeleteChecking, setIsDeleteChecking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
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
    } catch (error) {
      console.error("Error al cargar:", error);
      toast.error("Error de conexión", {
        description: "No se pudieron cargar los socios desde el servidor."
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Cerrar popover al hacer clic afuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setIsFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    const rawValue = e.target.value;
    
    // Lógica: Si parece un RUT (empieza con número), aplicamos máscara.
    // Si contiene letras (más allá de la K), lo tratamos como nombre y no aplicamos máscara.
    const looksLikeRut = /^[0-9.]/.test(rawValue);
    const hasNameLetters = /[a-jl-zA-JL-Z]/.test(rawValue);
    
    const value = (looksLikeRut && !hasNameLetters) ? formatRut(rawValue) : rawValue;
    
    setSearchTerm(value);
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

  const openDeleteModal = async (socio) => {
    setConfirmDeleteOpen(false);
    setIsDeleteChecking(true);
    setDeleteModal({
      isOpen: true,
      socio,
      resumen: null,
    });

    try {
      const resumen = await sociosService.obtenerResumenEliminacionSocio(socio.id);
      setDeleteModal({
        isOpen: true,
        socio,
        resumen,
      });
    } catch (error) {
      toast.error("No se pudo revisar la baja", {
        description: error.message || "Error al validar préstamos asociados.",
      });
      setDeleteModal({ isOpen: false, socio: null, resumen: null });
    } finally {
      setIsDeleteChecking(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal?.socio?.id || isDeleting || isDeleteChecking) return;

    setIsDeleting(true);
    const loadingToast = toast.loading("Procesando baja del socio...");
    try {
      const result = await sociosService.eliminarSocio(deleteModal.socio);
      toast.success(
        result?.mode === "soft_delete"
          ? "Socio dado de baja correctamente. El historial se conserva."
          : "Socio eliminado correctamente.",
        { id: loadingToast }
      );
      setDeleteModal({ isOpen: false, socio: null, resumen: null });
      await cargarSocios();
    } catch (error) {
      toast.error("No se pudo eliminar el socio.", {
        id: loadingToast,
        description: error.message || "Error al dar de baja el socio.",
      });
    } finally {
      setIsDeleting(false);
      setConfirmDeleteOpen(false);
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
      {/* Cabecera Estandarizada */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Gestión de <span className="text-blue-700">Socios</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            Administra alumnos, profesores y personal de la escuela.
          </p>
        </div>
        
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto shadow-lg bg-blue-700 hover:bg-blue-800 text-white font-bold h-11 px-6 rounded-xl transition-all"
          aria-haspopup="dialog"
        >
          <UserPlus className="mr-2" size={20} aria-hidden="true" />
          Inscribir Socio
        </Button>
      </div>

      {/* Buscador Inteligente y Filtros */}
      <div className="flex flex-col gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4 items-center w-full">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar por nombre o RUT..."
              className="w-full h-12 pl-10 pr-12 bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
              value={searchTerm}
              onChange={handleSearch}
              aria-label="Buscar socios"
            />
            
            {/* Botón Minimalista de Filtro */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2" ref={filterRef}>
              <button
                type="button"
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`p-2 rounded-lg transition-all ${
                  filtroTipo !== "Todos" || filtroCurso !== "Todos" 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-100" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                }`}
              >
                <SlidersHorizontal size={18} />
                {(filtroTipo !== "Todos" || filtroCurso !== "Todos") && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
                )}
              </button>

              {isFilterOpen && (
                <div className="absolute top-full right-0 mt-2 w-72 bg-white border border-gray-200 rounded-xl shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
                  <div className="p-3 border-b border-gray-100 bg-gray-50/50">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Filtrar Socios</p>
                  </div>
                  
                  <div className="p-1">
                    {/* Selector de Tipo */}
                    <div className="grid grid-cols-3 gap-1 p-1 mb-1">
                      {[
                        { value: "Todos", label: "Todos" },
                        { value: "Profesor", label: "Prof" },
                        { value: "Estudiante", label: "Alum" },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setFiltroTipo(opt.value);
                            if (opt.value !== "Estudiante") setFiltroCurso("Todos");
                          }}
                          className={`px-2 py-2 text-xs font-bold rounded-md transition-all ${
                            filtroTipo === opt.value ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="h-px bg-gray-100 my-1 mx-2" />

                    {/* Selector de Curso (Solo Alumnos) */}
                    <div className="p-1">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest px-2 mb-1">Curso</p>
                      <select
                        disabled={filtroTipo !== "Estudiante"}
                        className={`w-full h-10 px-3 text-sm border-none bg-transparent focus:ring-0 cursor-pointer ${
                          filtroTipo !== "Estudiante" ? "opacity-30 grayscale" : "text-gray-800 font-medium"
                        }`}
                        value={filtroCurso}
                        onChange={(e) => {
                          setFiltroCurso(e.target.value);
                          setIsFilterOpen(false);
                        }}
                      >
                        <option value="Todos">Todos los cursos</option>
                        {CURSOS_MARTA_BRUNET.map(curso => (
                          <option key={curso} value={curso}>{curso}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="p-2 border-t border-gray-100 bg-gray-50/50 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setFiltroTipo("Todos");
                        setFiltroCurso("Todos");
                      }}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 uppercase"
                    >
                      Limpiar Filtros
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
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
              <div key={socio.id} className="p-4 flex flex-col gap-5 hover:bg-gray-50 active:bg-gray-100 transition-colors">
                <div className="flex justify-between items-start gap-4">
                  {/* Izquierda: Nombre y RUT */}
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-bold text-gray-900 text-lg leading-tight truncate">{socio.nombre_completo}</span>
                    <span className="font-mono text-sm text-gray-500">{socio.rut}</span>
                  </div>
                  
                  {/* Derecha: Tipo y Curso */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className={`py-1 px-2 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                      socio.tipo === 'Estudiante' ? 'bg-green-50 text-green-700 border-green-200' :
                      socio.tipo === 'Profesor' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      'bg-gray-50 text-gray-700 border-gray-200'
                    }`}>
                      {socio.tipo}
                    </span>
                    <span className="font-medium bg-slate-100 px-3 py-1 rounded-full text-[11px] text-slate-700 border border-slate-200 whitespace-nowrap">
                      {socio.curso || "Sin Curso"}
                    </span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEdit(socio)}
                  className="w-full bg-white border-gray-200 text-gray-700 font-bold h-11 flex items-center justify-center gap-2 shadow-sm"
                >
                  <Pencil size={18} />
                  Editar Socio
                </Button>

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => openDeleteModal(socio)}
                  className="w-full font-bold h-11 flex items-center justify-center gap-2 shadow-sm"
                  disabled={isDeleteChecking || isDeleting}
                >
                  {isDeleteChecking && deleteModal?.socio?.id === socio.id ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Trash2 size={18} />
                  )}
                  Eliminar Socio
                </Button>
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
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(socio)}
                          className="text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-full h-10 w-10 p-0"
                          title="Editar"
                        >
                          <Pencil size={20} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDeleteModal(socio)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full h-10 w-10 p-0"
                          title="Eliminar"
                          disabled={isDeleteChecking || isDeleting}
                        >
                          {isDeleteChecking && deleteModal?.socio?.id === socio.id ? (
                            <Loader2 size={18} className="animate-spin" />
                          ) : (
                            <Trash2 size={20} />
                          )}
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
                className="w-full select-dark"
                value={formData.tipo}
                onChange={(e) => {
                  const nuevoTipo = e.target.value;
                  setFormData({ 
                    ...formData, 
                    tipo: nuevoTipo,
                    curso: "" // Limpiar curso al cambiar tipo para evitar inconsistencias
                  });
                }}
                required
              >
                <option value="Estudiante">Estudiante</option>
                <option value="Profesor">Profesor</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="curso" className="font-bold text-gray-700 text-lg flex items-center gap-2">
                {formData.tipo === "Estudiante" ? (
                  <><GraduationCap size={18} className="text-blue-600" /> Curso</>
                ) : (
                  <><Building2 size={18} className="text-purple-600" /> Departamento</>
                )}
              </label>
              <select
                id="curso"
                className="w-full select-dark"
                value={formData.curso}
                onChange={(e) => setFormData({ ...formData, curso: e.target.value })}
                required
              >
                <option value="">-- Seleccionar {formData.tipo === "Estudiante" ? "Curso" : "Depto"} --</option>
                {formData.tipo === "Estudiante" ? (
                  CURSOS_MARTA_BRUNET.map(curso => (
                    <option key={curso} value={curso}>{curso}</option>
                  ))
                ) : (
                  DEPARTAMENTOS_MARTA_BRUNET.map(depto => (
                    <option key={depto} value={depto}>{depto}</option>
                  ))
                )}
              </select>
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
                className="w-full select-dark"
                value={editFormData.tipo}
                onChange={(e) => {
                  const nuevoTipo = e.target.value;
                  setEditFormData({ 
                    ...editFormData, 
                    tipo: nuevoTipo,
                    curso: "" 
                  });
                }}
                required
                disabled={isEditSaving}
              >
                <option value="Estudiante">Estudiante</option>
                <option value="Profesor">Profesor</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="edit_curso" className="font-bold text-gray-700 text-lg flex items-center gap-2">
                {editFormData.tipo === "Estudiante" ? (
                  <><GraduationCap size={18} className="text-blue-600" /> Curso</>
                ) : (
                  <><Building2 size={18} className="text-purple-600" /> Departamento</>
                )}
              </label>
              <select
                id="edit_curso"
                className="w-full select-dark"
                value={editFormData.curso}
                onChange={(e) => setEditFormData({ ...editFormData, curso: e.target.value })}
                required
                disabled={isEditSaving}
              >
                <option value="">-- Seleccionar {editFormData.tipo === "Estudiante" ? "Curso" : "Depto"} --</option>
                {editFormData.tipo === "Estudiante" ? (
                  CURSOS_MARTA_BRUNET.map(curso => (
                    <option key={curso} value={curso}>{curso}</option>
                  ))
                ) : (
                  DEPARTAMENTOS_MARTA_BRUNET.map(depto => (
                    <option key={depto} value={depto}>{depto}</option>
                  ))
                )}
              </select>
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

      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => {
          if (isDeleting) return;
          setConfirmDeleteOpen(false);
          setDeleteModal({ isOpen: false, socio: null, resumen: null });
        }}
        title="Dar de Baja Socio"
        showCloseButton={!isDeleting}
      >
        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-bold">Esta acción da de baja al socio del registro operativo.</p>
            <p className="mt-1">
              Si no tiene historial, se elimina definitivamente. Si tiene historial previo, se da de baja sin romper préstamos antiguos.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Socio seleccionado</p>
            <p className="text-lg font-bold text-gray-900">{deleteModal.socio?.nombre_completo || "—"}</p>
            <p className="text-sm font-mono text-gray-600">{deleteModal.socio?.rut || "—"}</p>
          </div>

          {isDeleteChecking ? (
            <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-700">
              <Loader2 size={18} className="animate-spin" />
              <span className="font-medium">Revisando préstamos e historial del socio...</span>
            </div>
          ) : deleteModal.resumen ? (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Préstamos activos</p>
                  <p className="mt-1 text-2xl font-black text-gray-900">{deleteModal.resumen.activeCount}</p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Préstamos registrados</p>
                  <p className="mt-1 text-2xl font-black text-gray-900">{deleteModal.resumen.totalCount}</p>
                </div>
              </div>

              {deleteModal.resumen.canDelete ? (
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
                  <Check size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold">
                      {deleteModal.resumen.shouldSoftDelete ? "Se puede dar de baja conservando historial." : "Se puede eliminar definitivamente."}
                    </p>
                    <p className="text-sm">
                      {deleteModal.resumen.shouldSoftDelete
                        ? "El socio no tiene préstamos activos. Sus préstamos antiguos seguirán visibles en el historial."
                        : "El socio no tiene préstamos ni historial asociado."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold">No se puede eliminar por seguridad.</p>
                    <p className="text-sm">
                      Este socio tiene préstamos activos o atrasados. Primero deben devolverse o cerrarse.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          <div className="flex gap-4 mt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setConfirmDeleteOpen(false);
                setDeleteModal({ isOpen: false, socio: null, resumen: null });
              }}
              className="flex-1"
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => setConfirmDeleteOpen(true)}
              className="flex-1"
              disabled={isDeleting || isDeleteChecking || !deleteModal.resumen?.canDelete}
            >
              {deleteModal.resumen?.shouldSoftDelete ? "Dar de Baja" : "Eliminar Socio"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={confirmDeleteOpen}
        onClose={() => {
          if (isDeleting) return;
          setConfirmDeleteOpen(false);
        }}
        title={deleteModal.resumen?.shouldSoftDelete ? "Confirmar Baja" : "Confirmar Eliminación"}
        showCloseButton={!isDeleting}
      >
        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-bold">
              {deleteModal.resumen?.shouldSoftDelete
                ? "Esta baja ocultará al socio de los listados activos."
                : "Esta eliminación borrará definitivamente al socio del sistema."}
            </p>
            <p className="mt-1">
              {deleteModal.resumen?.shouldSoftDelete
                ? "El historial anterior se conservará, pero el socio ya no podrá usarse en nuevos préstamos."
                : "Esta acción no se puede deshacer una vez confirmada."}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Confirma la acción para</p>
            <p className="text-lg font-bold text-gray-900">{deleteModal.socio?.nombre_completo || "—"}</p>
            <p className="text-sm font-mono text-gray-600">{deleteModal.socio?.rut || "—"}</p>
          </div>

          <p className="text-sm text-gray-700">
            ¿Estás seguro de que deseas{" "}
            <span className="font-bold">
              {deleteModal.resumen?.shouldSoftDelete ? "dar de baja" : "eliminar"}
            </span>{" "}
            a este socio?
          </p>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConfirmDeleteOpen(false)}
              className="flex-1"
              disabled={isDeleting}
            >
              Volver
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleDeleteConfirm}
              className="flex-1"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  Procesando...
                </>
              ) : (
                deleteModal.resumen?.shouldSoftDelete ? "Sí, Dar de Baja" : "Sí, Eliminar"
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
