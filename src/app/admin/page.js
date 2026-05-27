"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/utils/supabase/client";
import { createUserWithAuth, listUsersForAdmin, updateUserRole } from "./actions";

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "bibliotecario", label: "Bibliotecaria/o" },
  { value: "profesor", label: "Profesor/a" },
  { value: "estudiante", label: "Estudiante" },
];

export default function AdminPage() {
  const [tab, setTab] = useState("usuarios");
  const [loading, setLoading] = useState(true);
  const [perfiles, setPerfiles] = useState([]);
  const [bitacora, setBitacora] = useState([]);
  const [search, setSearch] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [draftRoles, setDraftRoles] = useState({});
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("estudiante");
  const [isPending, startTransition] = useTransition();

  const { role: actorRol } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  const cargarBitacora = async () => {
    try {
      const { data: bitacoraData, error: bitacoraError } = await supabase
        .from("bitacora")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (bitacoraError) {
        setBitacora([]);
        return;
      }

      setBitacora(bitacoraData || []);
    } catch {
      setBitacora([]);
    }
  };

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
  };

  useEffect(() => {
    cargar();
    (async () => {
      const { data } = await supabase.auth.getUser();
      setCurrentUserId(data?.user?.id ?? "");
    })();
  }, []);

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
      return (
        id.includes(term) ||
        rol.includes(term) ||
        email.includes(term)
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

  const canCreateUsers = actorRol === "admin";

  const handleCreateUser = () => {
    const fd = new FormData();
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
      setNewUserEmail("");
      setNewUserPassword("");
      setNewUserRole("estudiante");
      await cargar();
    });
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
                tab === "usuarios" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-900"
              }`}
            >
              Usuarios
            </button>
            <button
              type="button"
              onClick={() => setTab("bitacora")}
              className={`px-4 py-2 rounded-lg font-bold min-h-[44px] ${
                tab === "bitacora" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-900"
              }`}
            >
              Bitácora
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

        {tab === "usuarios" ? (
          <div className="p-4">
            {canCreateUsers ? (
              <div className="mb-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div className="font-bold text-gray-900 mb-3">Crear usuario</div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                  <div className="md:col-span-2">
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
                      className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                      const isCurrent = Boolean(currentUserId) && userId === currentUserId;
                      return (
                        <tr
                          key={userId}
                          className={`border-b border-gray-100 ${isCurrent ? "bg-blue-50/40" : ""}`}
                        >
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-gray-900 flex items-center gap-2">
                              <span className="break-all">{email || "Sin email"}</span>
                              {isCurrent ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                                  Tú
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2 min-w-[220px]">
                              <select
                                className="h-10 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                                estado === "activo"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-gray-100 text-gray-700"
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
        ) : (
          <div className="p-4">
            {bitacora.length === 0 ? (
              <div className="text-gray-500">
                No hay registros de bitácora disponibles.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600 border-b border-gray-200">
                      <th className="py-3 pr-4">Fecha</th>
                      <th className="py-3 pr-4">Actor</th>
                      <th className="py-3 pr-4">Acción</th>
                      <th className="py-3 pr-4">Entidad</th>
                      <th className="py-3 pr-4">Motivo / Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bitacora.map((b) => {
                      const id = String(b?.id ?? `${b?.created_at}-${b?.accion ?? ""}`);
                      const fecha = b?.created_at ? new Date(b.created_at).toLocaleString() : "—";
                      const actorId = b?.actor_id ? String(b.actor_id) : "";
                      const actorPerfil = actorId ? perfilesById.get(actorId) : null;
                      const actorNombre = actorPerfil?.email ? String(actorPerfil.email) : "";
                      const accion = String(b?.accion ?? "—");
                      const entidad = String(b?.entidad ?? "—");
                      const entidadId = b?.entidad_id ? String(b.entidad_id) : "";
                      const motivo = b?.motivo ? String(b.motivo) : "";
                      const detalle =
                        b?.detalle && typeof b.detalle === "object"
                          ? JSON.stringify(b.detalle)
                          : b?.detalle
                            ? String(b.detalle)
                            : "";
                      return (
                        <tr key={id} className="border-b border-gray-100">
                          <td className="py-3 pr-4 whitespace-nowrap">{fecha}</td>
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-gray-900">{actorNombre || "—"}</div>
                          </td>
                          <td className="py-3 pr-4">{accion}</td>
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-gray-900">{entidad}</div>
                          </td>
                          <td className="py-3 pr-4">
                            {motivo ? <div className="text-gray-900">{motivo}</div> : <div className="text-gray-400">—</div>}
                            {detalle ? <div className="text-gray-500 break-all mt-1">{detalle}</div> : null}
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
