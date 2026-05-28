"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/utils/supabase/client";
import { createUserWithAuth, listUsersForAdmin, updateUserRole, updateUserStatus } from "./actions";

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "bibliotecario", label: "Bibliotecaria/o" },
];

export default function AdminPage() {
  const [tab, setTab] = useState("usuarios");
  const [loading, setLoading] = useState(true);
  const [perfiles, setPerfiles] = useState([]);
  const [bitacora, setBitacora] = useState([]);
  const [prestamosAdmin, setPrestamosAdmin] = useState([]);
  const [search, setSearch] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [draftRoles, setDraftRoles] = useState({});
  const [newUserNombreCompleto, setNewUserNombreCompleto] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("bibliotecario");
  const [isPending, startTransition] = useTransition();

  const { role: actorRol } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  // Carga la bitácora (últimos movimientos) para mostrarlos en la pestaña "Bitácora".
  const cargarBitacora = async () => {
    try {
      const { data: bitacoraData, error: bitacoraError } = await supabase
        .from("vista_bitacora_admin")
        .select("*")
        .order("fecha", { ascending: false })
        .limit(100);

      if (bitacoraError) {
        setBitacora([]);
        return;
      }

      setBitacora(bitacoraData || []);
    } catch {
      setBitacora([]);
    }
  };

  // Carga los préstamos desde la vista admin
  const cargarPrestamosAdmin = async () => {
    try {
      const { data, error } = await supabase
        .from("vista_resumen_admin")
        .select("*")
        .order("fecha", { ascending: false })
        .limit(100);

      if (error) {
        setPrestamosAdmin([]);
        return;
      }

      setPrestamosAdmin(data || []);
    } catch {
      setPrestamosAdmin([]);
    }
  };

  // Carga la lista de usuarios para la pestaña "Usuarios".
  // Nota: se usa una acción de servidor para traer emails desde Auth y mezclar rol/estado desde "perfiles".
  const cargar = async () => {
    setLoading(true);
    try {
      const res = await listUsersForAdmin();
      if (res?.error) {
        throw new Error(res.error);
      }
      setPerfiles(Array.isArray(res?.users) ? res.users : []);
    } catch (e) {
      toast.error("No se pudieron cargar los usuarios.", {
        description: e?.message,
      });
      setPerfiles([]);
    } finally {
      setLoading(false);
    }

    await cargarBitacora();
    await cargarPrestamosAdmin();
  };

  useEffect(() => {
    cargar();
    (async () => {
      const { data } = await supabase.auth.getUser();
      setCurrentUserId(data?.user?.id ?? "");
    })();
  }, []);

  // Solo Admin puede cambiar roles y crear usuarios.
  const canEditRoles = actorRol === "admin";

  const perfilesById = useMemo(() => {
    const map = new Map();
    (perfiles || []).forEach((p) => {
      const id = String(p?.id ?? "");
      if (id) map.set(id, p);
    });
    return map;
  }, [perfiles]);

  const perfilesFiltrados = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return perfiles;

    return perfiles.filter((p) => {
      const id = String(p?.id ?? "").toLowerCase();
      const rol = String(p?.rol ?? "").toLowerCase();
      const email = String(p?.email ?? "").toLowerCase();
      const nombre = String(p?.nombre_completo ?? "").toLowerCase();
      return (
        id.includes(term) ||
        rol.includes(term) ||
        email.includes(term) ||
        nombre.includes(term)
      );
    });
  }, [perfiles, search]);

  const handleRoleChange = (userId, rol) => {
    setDraftRoles((prev) => ({ ...prev, [userId]: rol }));
  };

  const handleRoleSave = (userId, rol) => {
    const fd = new FormData();
    fd.set("userId", userId);
    fd.set("rol", rol);

    const loadingToast = toast.loading("Actualizando rol...");
    startTransition(async () => {
      const res = await updateUserRole(fd);
      if (res?.error) {
        toast.error("No se pudo actualizar el rol.", {
          id: loadingToast,
          description: res.error,
        });
        return;
      }

      toast.success("Rol actualizado.", { id: loadingToast });
      setDraftRoles((prev) => {
        if (!prev || typeof prev !== "object") return {};
        const next = { ...prev };
        delete next[userId];
        return next;
      });
      await cargar();
    });
  };

  const handleStatusToggle = (userId, currentStatus) => {
    const newStatus = currentStatus === "activo" ? "inactivo" : "activo";
    const fd = new FormData();
    fd.set("userId", userId);
    fd.set("estado", newStatus);

    const actionWord = newStatus === "activo" ? "Habilitando" : "Deshabilitando";
    const loadingToast = toast.loading(`${actionWord} usuario...`);
    
    startTransition(async () => {
      const res = await updateUserStatus(fd);
      if (res?.error) {
        toast.error(`No se pudo actualizar el estado.`, {
          id: loadingToast,
          description: res.error,
        });
        return;
      }

      toast.success(`Usuario ${newStatus === "activo" ? "habilitado" : "deshabilitado"}.`, { id: loadingToast });
      await cargar();
    });
  };

  const canCreateUsers = actorRol === "admin";

  // Envía a servidor el email/contraseña/rol y crea:
  // 1) el usuario en Supabase Auth
  // 2) el perfil en la tabla "perfiles"
  const handleCreateUser = () => {
    const fd = new FormData();
    fd.set("nombre_completo", newUserNombreCompleto);
    fd.set("email", newUserEmail);
    fd.set("password", newUserPassword);
    fd.set("rol", newUserRole);

    const loadingToast = toast.loading("Creando usuario...");
    startTransition(async () => {
      const res = await createUserWithAuth(fd);
      if (res?.error) {
        toast.error("No se pudo crear el usuario.", {
          id: loadingToast,
          description: res.error,
        });
        return;
      }

      toast.success("Usuario creado.", { id: loadingToast });
      setNewUserNombreCompleto("");
      setNewUserEmail("");
      setNewUserPassword("");
      setNewUserRole("bibliotecario");
      await cargar();
    });
  };

  // Helpers de UI para mantener la bitácora clara (evitamos textos largos/JSON crudo).
  const truncate = (value, max = 140) => {
    const s = String(value ?? "").trim();
    if (!s) return "";
    if (s.length <= max) return s;
    return `${s.slice(0, max - 1)}…`;
  };

  const labelRol = (rol) => {
    const r = String(rol ?? "").trim();
    if (r === "admin") return "Admin";
    if (r === "bibliotecario") return "Bibliotecaria/o";
    return r || "—";
  };

  const getActionBadge = (accion) => {
    const act = String(accion).toUpperCase();
    const baseClasses = "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors shadow-sm";
    
    switch (act) {
      case 'INSERT':
      case 'CREAR_USUARIO':
      case 'CREAR_LIBRO':
      case 'CREAR_ACTIVO':
        return <span className={`${baseClasses} bg-emerald-50 text-emerald-700 border-emerald-200`}>Registro Creado</span>;
      case 'UPDATE':
      case 'EDITAR_LIBRO':
      case 'EDITAR_SOCIO':
      case 'EDITAR_ACTIVO':
      case 'CAMBIO_ROL':
      case 'CAMBIO_ESTADO':
        return <span className={`${baseClasses} bg-blue-50 text-blue-700 border-blue-200`}>Modificación</span>;
      case 'DELETE':
      case 'BAJA_LIBRO':
      case 'BAJA_ACTIVO':
        return <span className={`${baseClasses} bg-red-50 text-red-700 border-red-200`}>Eliminación</span>;
      case 'DEVOLUCION_RECURSO':
        return <span className={`${baseClasses} bg-teal-50 text-teal-700 border-teal-200`}>Devolución</span>;
      default:
        return <span className={`${baseClasses} bg-gray-50 text-gray-700 border-gray-200`}>{accion}</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-3xl font-bold text-gray-900">Panel Admin</h2>
        <p className="text-gray-600 text-lg mt-1">
          Gestión de usuarios, roles y revisión de bitácora.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-gray-200">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("usuarios")}
              className={`px-4 py-2 rounded-lg font-bold min-h-[44px] ${
                tab === "usuarios" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              Usuarios
            </button>
            <button
              type="button"
              onClick={() => setTab("bitacora")}
              className={`px-4 py-2 rounded-lg font-bold min-h-[44px] ${
                tab === "bitacora" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              Bitácora
            </button>
            <button
              type="button"
              onClick={() => setTab("prestamos")}
              className={`px-4 py-2 rounded-lg font-bold min-h-[44px] ${
                tab === "prestamos" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              Préstamos
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="w-full sm:w-72">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por id, rol o email..."
                aria-label="Buscar usuario"
              />
            </div>
            <Button onClick={cargar} variant="secondary" size="md" disabled={loading || isPending}>
              Actualizar
            </Button>
          </div>
        </div>

        {tab === "usuarios" && (
          <div className="p-4">
            {canCreateUsers ? (
              <div className="mb-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div className="font-bold text-gray-900 mb-3">Crear usuario</div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre Completo
                    </label>
                    <Input
                      value={newUserNombreCompleto}
                      onChange={(e) => setNewUserNombreCompleto(e.target.value)}
                      placeholder="Ej. Juan Pérez"
                      aria-label="Nombre completo del nuevo usuario"
                      disabled={isPending}
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <Input
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      aria-label="Email del nuevo usuario"
                      disabled={isPending}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contraseña
                    </label>
                    <Input
                      value={newUserPassword}
                      onChange={(e) => setNewUserPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      aria-label="Contraseña del nuevo usuario"
                      disabled={isPending}
                      type="password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rol
                    </label>
                    <select
                      className="w-full select-dark"
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value)}
                      disabled={isPending}
                      aria-label="Rol del nuevo usuario"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-3">
                  <Button
                    type="button"
                    onClick={handleCreateUser}
                    disabled={
                      isPending ||
                      !String(newUserNombreCompleto).trim() ||
                      !String(newUserEmail).trim() ||
                      !String(newUserPassword).trim() ||
                      !String(newUserRole).trim()
                    }
                  >
                    Crear
                  </Button>
                </div>
              </div>
            ) : null}
            {loading ? (
              <div className="text-gray-500">Cargando usuarios...</div>
            ) : perfilesFiltrados.length === 0 ? (
              <div className="text-gray-500">No hay usuarios para mostrar.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600 border-b border-gray-200">
                      <th className="py-3 pr-4">Usuario</th>
                      <th className="py-3 pr-4">Email</th>
                      <th className="py-3 pr-4">Rol</th>
                      <th className="py-3 pr-4">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perfilesFiltrados.map((p) => {
                      const userId = String(p?.id ?? "");
                      const rol = String(p?.rol ?? "");
                      const estado = String(p?.estado ?? "activo");
                      const email = p?.email ? String(p.email) : "";
                      const nombreCompleto = p?.nombre_completo ? String(p.nombre_completo) : "Sin nombre";
                      const isCurrent = Boolean(currentUserId) && userId === currentUserId;
                      return (
                        <tr
                          key={userId}
                          className={`border-b border-gray-100 ${isCurrent ? "bg-blue-50/40" : ""}`}
                        >
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-gray-900 flex items-center gap-2">
                              <span className="break-all">{nombreCompleto}</span>
                              {isCurrent ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-tight bg-blue-600 text-white shadow-sm">
                                  Tú
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-gray-600">
                            {email || "Sin email"}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2 min-w-[220px]">
                              <select
                                className="w-full select-dark text-sm !h-10 !py-1 !px-3"
                                value={String(draftRoles?.[userId] ?? rol)}
                                onChange={(e) => handleRoleChange(userId, e.target.value)}
                                disabled={isPending || !canEditRoles}
                                aria-label={`Cambiar rol para ${email || "usuario"}`}
                              >
                                <option value="" disabled>
                                  Seleccionar...
                                </option>
                                {ROLE_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleRoleSave(userId, String(draftRoles?.[userId] ?? rol))}
                                disabled={
                                  isPending ||
                                  !canEditRoles ||
                                  !String(draftRoles?.[userId] ?? "").trim() ||
                                  String(draftRoles?.[userId]) === rol
                                }
                              >
                                Aplicar
                              </Button>
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm transition-colors ${
                                  estado === "activo"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-red-50 text-red-700 border-red-200"
                                }`}
                              >
                                {estado}
                              </span>
                              {!isCurrent && canEditRoles && (
                                <button
                                  type="button"
                                  onClick={() => handleStatusToggle(userId, estado)}
                                  disabled={isPending}
                                  className={`text-sm font-semibold transition-colors ${
                                    estado === "activo" 
                                      ? "text-red-500 hover:text-red-700" 
                                      : "text-emerald-500 hover:text-emerald-700"
                                  }`}
                                >
                                  {estado === "activo" ? "Deshabilitar" : "Habilitar"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "bitacora" && (
          <div className="p-4">
            {bitacora.length === 0 ? (
              <div className="text-gray-500">
                No hay registros disponibles.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr className="text-left text-gray-600">
                      <th className="py-3 px-4 font-semibold">Fecha</th>
                      <th className="py-3 px-4 font-semibold">Acción</th>
                      <th className="py-3 px-4 font-semibold">Entidad</th>
                      <th className="py-3 px-4 font-semibold">Responsable</th>
                      <th className="py-3 px-4 font-semibold">Detalle/Recurso</th>
                      <th className="py-3 px-4 font-semibold">Observación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {bitacora.map((b) => {
                      const id = String(b?.id ?? `${b?.fecha}-${b?.accion ?? ""}`);
                      const fecha = b?.fecha ? new Date(b.fecha).toLocaleDateString('es-CL', { hour: '2-digit', minute: '2-digit' }) : "—";
                      const accion = String(b?.accion ?? "—");
                      const entidad = String(b?.entidad ?? "—");
                      const responsable = b?.responsable ? String(b.responsable) : "—";
                      const recursoAfectado = b?.recurso_afectado ? String(b.recurso_afectado) : "—";
                      const motivo = b?.motivo ? String(b.motivo) : "—";
                      
                      return (
                        <tr key={id} className="hover:bg-blue-50/50 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap text-gray-500">{fecha}</td>
                          <td className="py-3 px-4">{getActionBadge(accion)}</td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-gray-700">{entidad}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-gray-900">{responsable}</div>
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {recursoAfectado}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {truncate(motivo, 160)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "prestamos" && (
          <div className="p-4">
            {prestamosAdmin.length === 0 ? (
              <div className="text-gray-500">
                No hay registros disponibles.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr className="text-left text-gray-600">
                      <th className="py-3 px-4 font-semibold">Fecha de Inicio</th>
                      <th className="py-3 px-4 font-semibold">Libro o Activo</th>
                      <th className="py-3 px-4 font-semibold">Alumno / Socio</th>
                      <th className="py-3 px-4 font-semibold">Curso</th>
                      <th className="py-3 px-4 font-semibold">Encargado / Bibliotecario</th>
                      <th className="py-3 px-4 font-semibold">Estado del Préstamo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {prestamosAdmin.map((p) => {
                      const id = String(p?.prestamo_id ?? Math.random());
                      const fecha = p?.fecha ? new Date(p.fecha).toLocaleDateString('es-CL', { hour: '2-digit', minute: '2-digit' }) : "—";
                      const recurso = p?.recurso_nombre ?? "—";
                      const socio = p?.socio_nombre ?? "—";
                      const curso = p?.socio_curso ?? "—";
                      const responsable = p?.responsable ?? "—";
                      const estado = String(p?.estado ?? "—");

                      return (
                        <tr key={id} className="hover:bg-blue-50/50 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap text-gray-500">{fecha}</td>
                          <td className="py-3 px-4 font-semibold text-gray-900">{recurso}</td>
                          <td className="py-3 px-4 text-gray-700">{socio}</td>
                          <td className="py-3 px-4 text-gray-700">{curso}</td>
                          <td className="py-3 px-4 text-gray-700">{responsable}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm transition-colors ${
                                estado.toLowerCase() === "prestado" || estado.toLowerCase() === "activo"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : estado.toLowerCase() === "devuelto"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : estado.toLowerCase() === "atrasado"
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : "bg-gray-50 text-gray-700 border-gray-200"
                              }`}
                            >
                              {estado}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
