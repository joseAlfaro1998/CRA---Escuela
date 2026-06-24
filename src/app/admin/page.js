"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Eye, EyeOff, KeyRound, DatabaseZap, Loader2, FileSpreadsheet, Download, Trash2, Printer } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/utils/supabase/client";
import { parseCajaDetalle } from "@/utils/caja";
import * as XLSX from "xlsx";
import { createUserWithAuth, listUsersForAdmin, updateUserPassword, updateUserRole, updateUserStatus } from "./actions";

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "bibliotecario", label: "Bibliotecaria/o" },
];

function Label({ className = "", ...props }) {
  return (
    <label
      className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
      {...props}
    />
  );
}

function Switch({ checked, onCheckedChange, disabled, className = "", ...props }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      onClick={() => {
        if (disabled) return;
        onCheckedChange?.(!checked);
      }}
      disabled={disabled}
      className={`peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-purple-600 border-purple-600 focus-visible:ring-purple-500" : "bg-slate-200 border-slate-300 focus-visible:ring-slate-300"
      } ${className}`}
      {...props}
    >
      <span
        className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState("usuarios");
  const [loading, setLoading] = useState(true);
  const [perfiles, setPerfiles] = useState([]);
  const [bitacora, setBitacora] = useState([]);
  const [prestamosAdmin, setPrestamosAdmin] = useState([]);
  const [historialCaja, setHistorialCaja] = useState([]);
  const [metricasEspacio, setMetricasEspacio] = useState([]);
  const [search, setSearch] = useState("");
  const [draftRoles, setDraftRoles] = useState({});
  const [newUserNombreCompleto, setNewUserNombreCompleto] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("bibliotecario");
  const [isPending, startTransition] = useTransition();
  const [selectedCard, setSelectedCard] = useState(null);
  const [passwordModal, setPasswordModal] = useState({ isOpen: false, userId: "", email: "", nombre: "" });
  const [passwordValue, setPasswordValue] = useState("");
  const [passwordConfirmValue, setPasswordConfirmValue] = useState("");
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExportingCaja, setIsExportingCaja] = useState(false);
  const [isExportingAgenda, setIsExportingAgenda] = useState(false);
  const [isExportingBajas, setIsExportingBajas] = useState(false);
  const passwordSubmitLockRef = useRef(false);

  const { user, role: actorRol } = useAuth();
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

  const cargarHistorialCaja = async () => {
    try {
      const { data, error } = await supabase
        .from("transacciones_caja")
        .select(`
          id,
          created_at,
          concepto,
          monto,
          cantidad,
          detalle,
          perfiles:perfil_id (nombre_completo)
        `)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) {
        setHistorialCaja([]);
        return;
      }

      setHistorialCaja(
        (data || []).map((tx) => {
          const parsed = parseCajaDetalle(tx.detalle);
          return {
            ...tx,
            nombre_caja: parsed.nombre || "",
            curso_caja: parsed.curso || "",
            detalle_limpio: parsed.detalle || "",
          };
        })
      );
    } catch {
      setHistorialCaja([]);
    }
  };

  // Carga los préstamos desde la vista admin
  const cargarMetricasEspacio = async () => {
    try {
      const { data, error } = await supabase
        .from("uso_espacio")
        .select(`
          id,
          fecha_actividad,
          hora_inicio,
          hora_fin_real,
          tipo_uso,
          profesor,
          curso,
          es_pie,
          estado,
          perfiles:perfil_id (nombre_completo)
        `)
        .order("fecha_actividad", { ascending: false })
        .order("hora_inicio", { ascending: false })
        .limit(100);

      if (error) {
        setMetricasEspacio([]);
        return;
      }

      setMetricasEspacio(data || []);
    } catch {
      setMetricasEspacio([]);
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
    await cargarHistorialCaja();
    await cargarMetricasEspacio();
  };

  useEffect(() => {
    cargar();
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

  const closeModal = () => setSelectedCard(null);
  const closePasswordModal = () => {
    setPasswordModal({ isOpen: false, userId: "", email: "", nombre: "" });
    setPasswordValue("");
    setPasswordConfirmValue("");
    setIsPasswordSaving(false);
    setShowPassword(false);
    setShowPasswordConfirm(false);
    passwordSubmitLockRef.current = false;
  };

  const openPasswordModal = (p) => {
    const userId = String(p?.id ?? "");
    const email = p?.email ? String(p.email) : "";
    const nombre = p?.nombre_completo ? String(p.nombre_completo) : "";
    setPasswordModal({ isOpen: true, userId, email, nombre });
    setPasswordValue("");
    setPasswordConfirmValue("");
    setIsPasswordSaving(false);
    setShowPassword(false);
    setShowPasswordConfirm(false);
    passwordSubmitLockRef.current = false;
  };

  const handlePasswordSave = async () => {
    if (!canEditRoles) return;
    if (passwordSubmitLockRef.current || isPasswordSaving) return;

    const userId = String(passwordModal?.userId ?? "");
    const pass1 = String(passwordValue ?? "");
    const pass2 = String(passwordConfirmValue ?? "");

    if (!userId) {
      toast.error("Datos incompletos.");
      return;
    }
    if (!pass1 || pass1.length < 6) {
      toast.error("Contraseña inválida", { description: "La contraseña debe tener al menos 6 caracteres." });
      return;
    }
    if (pass1 !== pass2) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }

    const fd = new FormData();
    fd.set("userId", userId);
    fd.set("password", pass1);

    const loadingToast = toast.loading("Actualizando contraseña...");
    passwordSubmitLockRef.current = true;
    setIsPasswordSaving(true);
    try {
      const res = await updateUserPassword(fd);
      if (res?.error) {
        toast.error("No se pudo actualizar la contraseña.", { id: loadingToast, description: res.error });
        return;
      }
      toast.success("Contraseña actualizada.", { id: loadingToast });
      closePasswordModal();
    } catch (e) {
      toast.error("No se pudo actualizar la contraseña.", {
        id: loadingToast,
        description: e?.message || "Error inesperado.",
      });
    } finally {
      setIsPasswordSaving(false);
      passwordSubmitLockRef.current = false;
    }
  };

  const passwordsMismatch =
    Boolean(String(passwordValue ?? "")) &&
    Boolean(String(passwordConfirmValue ?? "")) &&
    String(passwordValue) !== String(passwordConfirmValue);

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
      case 'SINCRONIZACION_MASIVA_API':
        return <span className={`${baseClasses} bg-purple-50 text-purple-700 border-purple-200`}>Sync Masiva</span>;
      default:
        return <span className={`${baseClasses} bg-gray-50 text-gray-700 border-gray-200`}>{accion}</span>;
    }
  };

  const handleSyncBooks = async () => {
    if (isSyncing) return;
    
    setIsSyncing(true);
    const loadingToast = toast.loading("Iniciando sincronización masiva...", {
      description: "Esto puede tardar varios minutos dependiendo de la cantidad de libros."
    });

    try {
      const response = await fetch('/api/admin/sync-books', {
        method: 'POST',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Error al sincronizar");
      }

      if (result.estadisticas.procesados === 0) {
        toast.info("Catálogo al día", {
          id: loadingToast,
          description: "Todos los libros ya tienen descripción o portada."
        });
      } else {
        toast.success("¡Sincronización completada!", {
          id: loadingToast,
          description: `${result.estadisticas.exitososGoogle + result.estadisticas.exitososOpenLibrary} libros actualizados con portadas HD y descripciones.`
        });
      }
      
      // Recargar bitácora para mostrar el nuevo log
      await cargarBitacora();
    } catch (error) {
      toast.error("Error de Sincronización", {
        id: loadingToast,
        description: error.message || "Ocurrió un error inesperado al conectar con el servidor."
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExportHistoricoCaja = async () => {
    if (isExportingCaja) return;
    
    setIsExportingCaja(true);
    const loadingToast = toast.loading("Generando reporte histórico de caja...");

    try {
      const hoy = new Date();
      const fechaActual = `${String(hoy.getDate()).padStart(2, '0')}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${hoy.getFullYear()}`;

      const { data: transacciones, error } = await supabase
        .from('transacciones_caja')
        .select(`
          created_at, 
          concepto, 
          detalle, 
          cantidad, 
          monto,
          perfiles:perfil_id (nombre_completo)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (!transacciones || transacciones.length === 0) {
        toast.info("No hay registros en el historial de caja.", { id: loadingToast });
        return;
      }

      // Preparar datos para Excel
      const cabeceras = ["Fecha/Hora", "Nombre", "Curso", "Categoría", "Insumo/Servicio", "Unidades", "Monto ($)", "Registrado por"];
      const ws_data = transacciones.map(t => {
        const meta = parseCajaDetalle(t.detalle);
        return [
          new Date(t.created_at).toLocaleString('es-CL'),
          meta.nombre || "—",
          meta.curso || "—",
          t.concepto || "",
          meta.insumo_nombre || t.concepto || "—",
          t.cantidad || 0,
          t.monto || 0,
          t.perfiles?.nombre_completo || "Sistema"
        ];
      });

      const final_data = [cabeceras, ...ws_data];
      const ws = XLSX.utils.aoa_to_sheet(final_data);
      
      // Estilo básico (ancho de columnas)
      ws['!cols'] = [
        { wch: 20 }, // Fecha
        { wch: 28 }, // Nombre
        { wch: 14 }, // Curso
        { wch: 15 }, // Categoría
        { wch: 25 }, // Insumo/Servicio
        { wch: 10 }, // Unidades
        { wch: 12 }, // Monto
        { wch: 20 }  // Usuario
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Historial Completo");

      XLSX.writeFile(wb, `Historial_Completo_Caja_${fechaActual}.xlsx`);
      
      toast.success("Historial exportado con éxito", { id: loadingToast });
    } catch (error) {
      console.error("Error al exportar histórico de caja:", error);
      toast.error("No se pudo generar el reporte.", { id: loadingToast });
    } finally {
      setIsExportingCaja(false);
    }
  };

  const exportarHistorialCajaPDF = async () => {
    setIsExportingCaja(true);
    const loadingToast = toast.loading("Generando plantilla PDF del historial completo...");

    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginX = 10;
      const marginY = 10;
      const headerBlockHeight = 14;
      const tableX = marginX;
      const tableY = marginY + headerBlockHeight;
      const tableWidth = pageWidth - marginX * 2;
      const tableHeight = pageHeight - tableY - marginY;
      const headerHeight = 9;
      
      const FILAS_PLANTILLA = 40;
      const rowHeight = (tableHeight - headerHeight) / FILAS_PLANTILLA;

      const COLUMNAS_PLANTILLA = [
        { label: "FECHA", width: 30 },
        { label: "NOMBRE Y APELLIDO", width: 60 },
        { label: "CURSO", width: 35 },
        { label: "INSUMO / SERVICIO", width: 45 },
        { label: "CANTIDAD", width: 20 }
      ];

      doc.setTextColor(51, 65, 85);
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.2);

      doc.circle(marginX + 4.5, marginY + 4.5, 3.8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("HISTORIAL COMPLETO DE VENTAS Y SERVICIOS CRA", marginX + 10, marginY + 5);
      doc.line(marginX + 10, marginY + 5.8, pageWidth - marginX, marginY + 5.8);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const fechaActual = new Date().toLocaleDateString("es-CL");
      doc.text(`Generado: ${fechaActual}`, pageWidth - marginX, marginY + 5, { align: "right" });

      doc.rect(tableX, tableY, tableWidth, tableHeight);

      let cursorX = tableX;
      COLUMNAS_PLANTILLA.forEach((col, index) => {
        if (index > 0) {
          doc.line(cursorX, tableY, cursorX, tableY + tableHeight);
        }
        const centerX = cursorX + col.width / 2;
        const centerY = tableY + headerHeight / 2;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text(col.label, centerX, centerY + 1, { align: "center" });
        cursorX += col.width;
      });

      doc.line(tableX, tableY + headerHeight, tableX + tableWidth, tableY + headerHeight);
      for (let i = 1; i < FILAS_PLANTILLA; i += 1) {
        const y = tableY + headerHeight + rowHeight * i;
        doc.line(tableX, y, tableX + tableWidth, y);
      }

      historialCaja.slice(0, FILAS_PLANTILLA).forEach((fila, index) => {
        const y = tableY + headerHeight + rowHeight * index + rowHeight / 2 + 1;
        let textX = tableX + 1.8;
        const meta = parseCajaDetalle(fila.detalle);

        const truncateText = (text, maxLength) => {
          if (!text) return "";
          const str = String(text);
          return str.length > maxLength ? str.substring(0, maxLength - 1) + "…" : str;
        };

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(new Date(fila.created_at).toLocaleDateString('es-CL'), textX, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[0].width;
        doc.text(truncateText(meta.nombre || fila.nombre_caja || "", 35), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[1].width;
        doc.text(truncateText(meta.curso || fila.curso_caja || "", 18), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[2].width;
        doc.text(truncateText(meta.insumo_nombre || fila.detalle_limpio || fila.concepto || "", 25), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[3].width;
        doc.text(String(fila.cantidad || ""), textX + COLUMNAS_PLANTILLA[4].width / 2, y, {
          baseline: "middle",
          align: "center",
        });
      });

      const nombreArchivo = `Plantilla_Historial_Caja_${fechaActual.replace(/\//g, '-')}.pdf`;
      doc.save(nombreArchivo);
      toast.success("Plantilla PDF generada con éxito.", { id: loadingToast });
    } catch (error) {
      console.error("Error al generar plantilla PDF:", error);
      toast.error("No se pudo generar la plantilla PDF.", { id: loadingToast });
    } finally {
      setIsExportingCaja(false);
    }
  };

  const handleExportHistoricoAgenda = async () => {
    if (isExportingAgenda) return;
    
    setIsExportingAgenda(true);
    const loadingToast = toast.loading("Generando reporte histórico de agendamientos...");

    try {
      const hoy = new Date();
      const fechaActual = `${String(hoy.getDate()).padStart(2, '0')}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${hoy.getFullYear()}`;

      const { data: agendamientos, error } = await supabase
        .from('uso_espacio')
        .select('*')
        .order('fecha_actividad', { ascending: false })
        .order('hora_inicio', { ascending: false });

      if (error) throw error;

      if (!agendamientos || agendamientos.length === 0) {
        toast.info("No hay registros en el historial de agenda.", { id: loadingToast });
        return;
      }

      // Preparar datos para Excel
      const cabeceras = ["Fecha", "Hora Inicio", "Hora Fin Real", "Estado", "Profesor", "Curso", "Actividad", "Es PIE"];
      const ws_data = agendamientos.map(a => [
        a.fecha_actividad,
        a.hora_inicio?.substring(0, 5) || "",
        a.hora_fin_real?.substring(0, 5) || "",
        a.estado === 'activo' ? 'En curso' : 'Finalizado',
        a.profesor || "",
        a.curso || "",
        a.tipo_uso || "",
        a.es_pie ? "SÍ" : "NO"
      ]);

      const final_data = [cabeceras, ...ws_data];
      const ws = XLSX.utils.aoa_to_sheet(final_data);
      
      ws['!cols'] = [
        { wch: 12 }, // Fecha
        { wch: 12 }, // Inicio
        { wch: 12 }, // Fin
        { wch: 12 }, // Estado
        { wch: 25 }, // Profesor
        { wch: 20 }, // Curso
        { wch: 30 }, // Actividad
        { wch: 8 }   // PIE
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Historial Agenda");

      XLSX.writeFile(wb, `Historial_Agendamientos_${fechaActual}.xlsx`);
      
      toast.success("Historial de agenda exportado con éxito", { id: loadingToast });
    } catch (error) {
      console.error("Error al exportar histórico de agenda:", error);
      toast.error("No se pudo generar el reporte.", { id: loadingToast });
    } finally {
      setIsExportingAgenda(false);
    }
  };

  const exportarHistorialAgendaPDF = async () => {
    setIsExportingAgenda(true);
    const loadingToast = toast.loading("Generando plantilla PDF del historial de agendamientos...");

    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const { data: agendamientos, error } = await supabase
        .from('uso_espacio')
        .select('*')
        .order('fecha_actividad', { ascending: false })
        .order('hora_inicio', { ascending: false })
        .limit(40); // Limit to fit on one page for simplicity

      if (error) throw error;

      if (!agendamientos || agendamientos.length === 0) {
        toast.info("No hay registros en el historial de agenda.", { id: loadingToast });
        return;
      }

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginX = 10;
      const marginY = 10;
      const headerBlockHeight = 14;
      const tableX = marginX;
      const tableY = marginY + headerBlockHeight;
      const tableWidth = pageWidth - marginX * 2;
      const tableHeight = pageHeight - tableY - marginY;
      const headerHeight = 9;
      
      const FILAS_PLANTILLA = 40;
      const rowHeight = (tableHeight - headerHeight) / FILAS_PLANTILLA;

      const COLUMNAS_PLANTILLA = [
        { label: "FECHA Y HORA", width: 35 },
        { label: "ACTIVIDAD", width: 45 },
        { label: "PROFESOR", width: 40 },
        { label: "CURSO", width: 35 },
        { label: "ESTADO", width: 35 }
      ];

      doc.setTextColor(51, 65, 85);
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.2);

      doc.circle(marginX + 4.5, marginY + 4.5, 3.8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("HISTORIAL COMPLETO DE AGENDAMIENTOS CRA", marginX + 10, marginY + 5);
      doc.line(marginX + 10, marginY + 5.8, pageWidth - marginX, marginY + 5.8);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const fechaActual = new Date().toLocaleDateString("es-CL");
      doc.text(`Generado: ${fechaActual}`, pageWidth - marginX, marginY + 5, { align: "right" });

      doc.rect(tableX, tableY, tableWidth, tableHeight);

      let cursorX = tableX;
      COLUMNAS_PLANTILLA.forEach((col, index) => {
        if (index > 0) {
          doc.line(cursorX, tableY, cursorX, tableY + tableHeight);
        }
        const centerX = cursorX + col.width / 2;
        const centerY = tableY + headerHeight / 2;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text(col.label, centerX, centerY + 1, { align: "center" });
        cursorX += col.width;
      });

      doc.line(tableX, tableY + headerHeight, tableX + tableWidth, tableY + headerHeight);
      for (let i = 1; i < FILAS_PLANTILLA; i += 1) {
        const y = tableY + headerHeight + rowHeight * i;
        doc.line(tableX, y, tableX + tableWidth, y);
      }

      agendamientos.slice(0, FILAS_PLANTILLA).forEach((fila, index) => {
        const y = tableY + headerHeight + rowHeight * index + rowHeight / 2 + 1;
        let textX = tableX + 1.8;

        const horaTexto = `${fila.hora_inicio?.substring(0, 5) || ""} - ${fila.estado === 'activo' ? 'En curso' : (fila.hora_fin_real?.substring(0, 5) || "")}`;

        const truncateText = (text, maxLength) => {
          if (!text) return "";
          const str = String(text);
          return str.length > maxLength ? str.substring(0, maxLength - 1) + "…" : str;
        };

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(truncateText(`${fila.fecha_actividad} / ${horaTexto}`, 22), textX, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[0].width;
        doc.text(truncateText(fila.tipo_uso, 25), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[1].width;
        doc.text(truncateText(fila.profesor, 22), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[2].width;
        doc.text(truncateText(fila.curso, 18), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[3].width;
        doc.text(truncateText(fila.estado === 'activo' ? 'En curso' : 'Finalizado', 18), textX + 1.5, y, { baseline: "middle" });
      });

      const nombreArchivo = `Plantilla_Historial_Agenda_${fechaActual.replace(/\//g, '-')}.pdf`;
      doc.save(nombreArchivo);
      toast.success("Plantilla PDF generada con éxito.", { id: loadingToast });
    } catch (error) {
      console.error("Error al generar plantilla PDF:", error);
      toast.error("No se pudo generar la plantilla PDF.", { id: loadingToast });
    } finally {
      setIsExportingAgenda(false);
    }
  };

  // INTENCIÓN: Exportar el historial de mermas y bajas en formato Excel.
  // POR QUÉ: Permite al administrador tener un acta física y auditable de los recursos eliminados del inventario.
  const handleExportHistoricoBajas = async () => {
    if (isExportingBajas) return;
    
    setIsExportingBajas(true);
    const loadingToast = toast.loading("Generando reporte de bajas e inventario mermado...");

    try {
      const hoy = new Date();
      const fechaActual = `${String(hoy.getDate()).padStart(2, '0')}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${hoy.getFullYear()}`;

      // 1. Consulta enriquecida con relación a perfiles
      const { data: bajas, error } = await supabase
        .from('bajas_inventario')
        .select(`
          id,
          fecha_baja,
          tipo_recurso,
          identificador,
          nombre_recurso,
          cantidad,
          motivo,
          detalles,
          perfiles:procesado_por (nombre_completo)
        `)
        .order('fecha_baja', { ascending: false });

      if (error) throw error;

      if (!bajas || bajas.length === 0) {
        toast.info("No se registran bajas en el historial del sistema.", { id: loadingToast });
        return;
      }

      // 2. Preparar cabeceras y datos para la hoja de cálculo
      const cabeceras = [
        "Código Operación", 
        "Fecha de Registro", 
        "Tipo de Recurso", 
        "Identificador Único", 
        "Nombre del Elemento", 
        "Cantidad Mermada", 
        "Motivo de la Baja", 
        "Observaciones Especiales", 
        "Autorizado Por"
      ];

      const ws_data = bajas.map(b => [
        b.id,
        new Date(b.fecha_baja).toLocaleString('es-CL', { 
          day: '2-digit', 
          month: '2-digit', 
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        b.tipo_recurso || "N/A",
        b.identificador || "N/A",
        b.nombre_recurso || "Desconocido",
        b.cantidad || 0,
        b.motivo || "No especificado",
        b.detalles || "Sin detalles",
        b.perfiles?.nombre_completo || "Sistema"
      ]);

      // 3. Crear libro y hoja con XLSX
      const final_data = [cabeceras, ...ws_data];
      const ws = XLSX.utils.aoa_to_sheet(final_data);
      
      // 4. Estilo de Hoja Profesional: Auto-ajuste de columnas
      ws['!cols'] = [
        { wch: 20 }, // ID
        { wch: 20 }, // Fecha
        { wch: 15 }, // Tipo
        { wch: 20 }, // Identificador
        { wch: 35 }, // Nombre
        { wch: 15 }, // Cantidad
        { wch: 25 }, // Motivo
        { wch: 40 }, // Detalles
        { wch: 25 }  // Autorizado por
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Historial de Bajas");

      // 5. Descarga del archivo
      XLSX.writeFile(wb, `Reporte_Bajas_Inventario_CRA_${fechaActual}.xlsx`);
      
      toast.success("Reporte de bajas exportado con éxito", { id: loadingToast });
    } catch (error) {
      console.error("Error al exportar bajas:", error);
      toast.error("No se pudo generar el reporte de bajas.", { id: loadingToast });
    } finally {
      setIsExportingBajas(false);
    }
  };

  const exportarHistorialBajasPDF = async () => {
    setIsExportingBajas(true);
    const loadingToast = toast.loading("Generando plantilla PDF del reporte de bajas...");

    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const { data: bajas, error } = await supabase
        .from('bajas_inventario')
        .select(`
          id,
          fecha_baja,
          tipo_recurso,
          identificador,
          nombre_recurso,
          cantidad,
          motivo,
          detalles,
          perfiles:procesado_por (nombre_completo)
        `)
        .order('fecha_baja', { ascending: false })
        .limit(25); // Limit to fit on one landscape page

      if (error) throw error;

      if (!bajas || bajas.length === 0) {
        toast.info("No se registran bajas en el historial del sistema.", { id: loadingToast });
        return;
      }

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginX = 10;
      const marginY = 10;
      const headerBlockHeight = 14;
      const tableX = marginX;
      const tableY = marginY + headerBlockHeight;
      const tableWidth = pageWidth - marginX * 2;
      const tableHeight = pageHeight - tableY - marginY;
      const headerHeight = 9;
      
      const FILAS_PLANTILLA = 25;
      const rowHeight = (tableHeight - headerHeight) / FILAS_PLANTILLA;

      const COLUMNAS_PLANTILLA = [
        { label: "FECHA", width: 25 },
        { label: "TIPO", width: 25 },
        { label: "NOMBRE DEL RECURSO", width: 60 },
        { label: "CANTIDAD", width: 25 },
        { label: "MOTIVO", width: 45 },
        { label: "AUTORIZADO POR", width: 45 },
        { label: "FIRMA", width: 52 }
      ];

      doc.setTextColor(51, 65, 85);
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.2);

      doc.circle(marginX + 4.5, marginY + 4.5, 3.8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("REPORTE MAESTRO DE BAJAS Y MERMAS CRA", marginX + 10, marginY + 5);
      doc.line(marginX + 10, marginY + 5.8, pageWidth - marginX, marginY + 5.8);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const fechaActual = new Date().toLocaleDateString("es-CL");
      doc.text(`Generado: ${fechaActual}`, pageWidth - marginX, marginY + 5, { align: "right" });

      doc.rect(tableX, tableY, tableWidth, tableHeight);

      let cursorX = tableX;
      COLUMNAS_PLANTILLA.forEach((col, index) => {
        if (index > 0) {
          doc.line(cursorX, tableY, cursorX, tableY + tableHeight);
        }
        const centerX = cursorX + col.width / 2;
        const centerY = tableY + headerHeight / 2;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text(col.label, centerX, centerY + 1, { align: "center" });
        cursorX += col.width;
      });

      doc.line(tableX, tableY + headerHeight, tableX + tableWidth, tableY + headerHeight);
      for (let i = 1; i < FILAS_PLANTILLA; i += 1) {
        const y = tableY + headerHeight + rowHeight * i;
        doc.line(tableX, y, tableX + tableWidth, y);
      }

      bajas.slice(0, FILAS_PLANTILLA).forEach((fila, index) => {
        const y = tableY + headerHeight + rowHeight * index + rowHeight / 2 + 1;
        let textX = tableX + 1.8;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(new Date(fila.fecha_baja).toLocaleDateString('es-CL'), textX, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[0].width;
        doc.text(String(fila.tipo_recurso || "N/A"), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[1].width;
        doc.text(String(fila.nombre_recurso || "Desconocido").substring(0, 40), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[2].width;
        doc.text(String(fila.cantidad || 0), textX + COLUMNAS_PLANTILLA[3].width / 2, y, {
          baseline: "middle",
          align: "center",
        });
        textX += COLUMNAS_PLANTILLA[3].width;
        doc.text(String(fila.motivo || "No especificado").substring(0, 30), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[4].width;
        doc.text(String(fila.perfiles?.nombre_completo || "Sistema").substring(0, 25), textX + 1.5, y, { baseline: "middle" });
        textX += COLUMNAS_PLANTILLA[5].width;
        // Firma area is left blank intentionally
      });

      const nombreArchivo = `Plantilla_Reporte_Bajas_${fechaActual.replace(/\//g, '-')}.pdf`;
      doc.save(nombreArchivo);
      toast.success("Plantilla PDF generada con éxito.", { id: loadingToast });
    } catch (error) {
      console.error("Error al generar plantilla PDF:", error);
      toast.error("No se pudo generar la plantilla PDF.", { id: loadingToast });
    } finally {
      setIsExportingBajas(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto">
      {/* Cabecera Estandarizada */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Panel de <span className="text-blue-700">Administración</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            Gestión de usuarios, roles y auditoría del sistema.
          </p>
        </div>
        
        {actorRol === 'admin' && (
          <div className="flex flex-col items-end gap-2">
            <Button
              onClick={handleSyncBooks}
              disabled={isSyncing}
              className={`shadow-lg transition-all h-11 px-6 rounded-xl font-bold ${isSyncing ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}
            >
              {isSyncing ? (
                <>
                  <Loader2 size={20} className="mr-2 animate-spin" />
                  Sincronizando...
                </>
              ) : (
                <>
                  <DatabaseZap size={20} className="mr-2" />
                  Sincronizar Catálogo de Metadatos
                </>
              )}
            </Button>
            <p className="text-[8px] text-gray-400 font-medium max-w-[300px] text-right leading-tight uppercase tracking-wider">
              Completa automáticamente sinopsis y portadas faltantes usando bases de datos internacionales.
            </p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-gray-200">
          <div className="flex flex-wrap gap-2">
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
            <button
              type="button"
              onClick={() => setTab("caja")}
              className={`px-4 py-2 rounded-lg font-bold min-h-[44px] ${
                tab === "caja" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              Historial Caja
            </button>
            <button
              type="button"
              onClick={() => setTab("espacio")}
              className={`px-4 py-2 rounded-lg font-bold min-h-[44px] ${
                tab === "espacio" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              Métricas Espacio
            </button>
            <button
              type="button"
              onClick={() => setTab("bajas")}
              className={`px-4 py-2 rounded-lg font-bold min-h-[44px] ${
                tab === "bajas" ? "bg-red-700 text-white" : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              Bajas / Mermas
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
          <div className="p-4 md:p-4 px-4 pb-24 md:pb-4">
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
              <>
                <div className="overflow-x-auto hidden md:block">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-600 border-b border-gray-200">
                        <th className="py-3 pr-4">Usuario</th>
                        <th className="py-3 pr-4">Email</th>
                        <th className="py-3 pr-4">Rol</th>
                        <th className="py-3 pr-4">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {perfilesFiltrados.map((p) => {
                        const userId = String(p?.id ?? "");
                        const rol = String(p?.rol ?? "");
                        const estado = String(p?.estado ?? "activo");
                        const email = p?.email ? String(p.email) : "";
                        const nombreCompleto = p?.nombre_completo ? String(p.nombre_completo) : "Sin nombre";
                        const isCurrent = Boolean(user?.id) && userId === user.id;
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
                              </div>
                            </td>
                            <td className="py-3 pr-4">
                              <div className="flex items-center justify-between gap-4 min-w-[420px]">
                                <div className="flex items-center gap-3">
                                  <Switch
                                    checked={estado === "activo"}
                                    onCheckedChange={() => handleStatusToggle(userId, estado)}
                                    disabled={isPending || !canEditRoles || isCurrent}
                                  />
                                  <Label className={estado === "activo" ? "text-emerald-700" : "text-slate-600"}>
                                    Estado: {estado === "activo" ? "Activo" : "Inactivo"}
                                  </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => openPasswordModal(p)}
                                    disabled={isPending || !canEditRoles}
                                    className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                                  >
                                    <KeyRound size={16} />
                                    Contraseña
                                  </Button>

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
                                    className="bg-purple-600 hover:bg-purple-700 focus:ring-purple-500"
                                  >
                                    Aplicar
                                  </Button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="block md:hidden space-y-3">
                  {perfilesFiltrados.map((p) => {
                    const userId = String(p?.id ?? "");
                    const rol = String(p?.rol ?? "");
                    const estado = String(p?.estado ?? "activo");
                    const email = p?.email ? String(p.email) : "";
                    const nombreCompleto = p?.nombre_completo ? String(p.nombre_completo) : "Sin nombre";
                    const isCurrent = Boolean(user?.id) && userId === user.id;

                    return (
                        <div key={userId} className={`bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-3 ${isCurrent ? "bg-blue-50/20" : ""}`}>
                          <div 
                            className="flex justify-between items-start gap-2 cursor-pointer"
                            onClick={() => setSelectedCard({ type: 'usuario', data: p, isCurrent })}
                          >
                            <div>
                              <div className="font-semibold text-gray-900 flex items-center gap-2">
                                <span className="break-all">{nombreCompleto}</span>
                                {isCurrent ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-tight bg-blue-600 text-white shadow-sm">
                                    Tú
                                  </span>
                                ) : null}
                              </div>
                              <div className="text-xs text-gray-500 mt-0.5 break-all">{email || "Sin email"}</div>
                            </div>
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm transition-colors shrink-0 ${
                                estado === "activo"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-red-50 text-red-700 border-red-200"
                              }`}
                            >
                              {estado}
                            </span>
                          </div>
  
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
                          <div className="col-span-2">
                            <select
                              className="w-full select-dark text-sm !h-10 !py-1 !px-3 rounded-lg border-gray-300 bg-white"
                              value={String(draftRoles?.[userId] ?? rol)}
                              onChange={(e) => handleRoleChange(userId, e.target.value)}
                              disabled={isPending || !canEditRoles}
                            >
                              <option value="" disabled>Seleccionar...</option>
                              {ROLE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                          </div>
                          
                          <Button
                            type="button"
                            className="w-full py-2 h-auto"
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

                          {!isCurrent && canEditRoles ? (
                            <div className="col-span-2 flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50">
                              <div className="flex items-center gap-3">
                                <Switch
                                  checked={estado === "activo"}
                                  onCheckedChange={() => handleStatusToggle(userId, estado)}
                                  disabled={isPending || !canEditRoles || isCurrent}
                                />
                                <Label className={estado === "activo" ? "text-emerald-700" : "text-slate-600"}>
                                  Estado: {estado === "activo" ? "Activo" : "Inactivo"}
                                </Label>
                              </div>
                            </div>
                          ) : (
                             <div className="w-full"></div>
                          )}
                          {canEditRoles ? (
                            <Button
                              type="button"
                              variant="outline"
                              className="w-full py-2 h-auto col-span-2 flex items-center justify-center gap-2 border-slate-200 text-slate-700 hover:bg-slate-50"
                              onClick={() => openPasswordModal(p)}
                              disabled={isPending}
                            >
                              <KeyRound size={16} />
                              Cambiar contraseña
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {tab === "bitacora" && (
          <div className="p-4 md:p-4 px-4 pb-24 md:pb-4">
            {bitacora.length === 0 ? (
              <div className="text-gray-500">
                No hay registros disponibles.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto hidden md:block">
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
                      {bitacora.map((b, idx) => {
                        const id = String(b?.id ?? `${b?.fecha}-${b?.accion ?? ""}-${idx}`);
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

                <div className="block md:hidden space-y-3">
                  {bitacora.map((b, idx) => {
                    const id = String(b?.id ?? `${b?.fecha}-${b?.accion ?? ""}-${idx}`);
                    const fecha = b?.fecha ? new Date(b.fecha).toLocaleDateString('es-CL', { hour: '2-digit', minute: '2-digit' }) : "—";
                    const accion = String(b?.accion ?? "—");
                    const responsable = b?.responsable ? String(b.responsable) : "—";
                    const recursoAfectado = b?.recurso_afectado ? String(b.recurso_afectado) : "—";
                    const motivo = b?.motivo ? String(b.motivo) : "—";
                    
                    return (
                      <div 
                        key={id} 
                        className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-2 cursor-pointer active:bg-gray-50"
                        onClick={() => setSelectedCard({ type: 'bitacora', data: b, id, fecha, accion, responsable, recursoAfectado, motivo })}
                      >
                        <div className="flex justify-between items-start gap-2 mb-1">
                          {getActionBadge(accion)}
                          <span className="text-xs font-medium text-gray-400 shrink-0">{fecha}</span>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 text-sm">{recursoAfectado}</div>
                          <div className="text-sm text-gray-600 mt-1">{truncate(motivo, 160)}</div>
                        </div>
                        <div className="pt-2 border-t border-gray-50 mt-2">
                          <span className="text-xs text-gray-400">Operado por: </span>
                          <span className="text-xs font-medium text-gray-700">{responsable}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {tab === "prestamos" && (
          <div className="p-4 md:p-4 px-4 pb-24 md:pb-4">
            {prestamosAdmin.length === 0 ? (
              <div className="text-gray-500">
                No hay registros disponibles.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto hidden md:block">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr className="text-left text-gray-600">
                        <th className="py-3 px-4 font-semibold">Fecha de Inicio</th>
                        <th className="py-3 px-4 font-semibold">Recurso Prestado</th>
                        <th className="py-3 px-4 font-semibold">Alumno / Socio</th>
                        <th className="py-3 px-4 font-semibold">Curso</th>
                        <th className="py-3 px-4 font-semibold">Encargado / Bibliotecario</th>
                        <th className="py-3 px-4 font-semibold">Estado del Préstamo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {prestamosAdmin.map((p, idx) => {
                        const id = String(p?.prestamo_id ?? `p-${idx}`);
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
                                  estado.toLowerCase() === "atrasado"
                                    ? "bg-red-50 text-red-700 border-red-200"
                                    : "bg-blue-50 text-blue-700 border-blue-200"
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

                <div className="block md:hidden space-y-3">
                  {prestamosAdmin.map((p, idx) => {
                    const id = String(p?.prestamo_id ?? `p-mobile-${idx}`);
                    const fecha = p?.fecha ? new Date(p.fecha).toLocaleDateString('es-CL', { hour: '2-digit', minute: '2-digit' }) : "—";
                    const entrega = p?.fecha_devolucion_estimada ? new Date(p.fecha_devolucion_estimada).toLocaleDateString('es-CL') : fecha; 
                    const recurso = p?.recurso_nombre ?? "—";
                    const socio = p?.socio_nombre ?? "—";
                    const curso = p?.socio_curso ?? "—";
                    const responsable = p?.responsable ?? "—";
                    const estado = String(p?.estado ?? "—");
                    
                    const isVencido = estado.toLowerCase() === "atrasado";

                    return (
                      <div 
                        key={id} 
                        className="bg-white text-gray-900 border border-gray-200 rounded-xl p-4 shadow-sm space-y-3 cursor-pointer active:bg-gray-50"
                        onClick={() => setSelectedCard({ type: 'prestamo', data: p, id, fecha, entrega, recurso, socio, curso, responsable, estado, isVencido })}
                      >
                        <div className="flex justify-between items-start gap-2 border-b border-gray-100 pb-2">
                          <div className="font-bold text-lg text-gray-900">{socio}</div>
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm transition-colors shrink-0 ${
                              isVencido
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : "bg-blue-50 text-blue-700 border border-blue-200"
                            }`}
                          >
                            {estado}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex flex-col">
                            <span className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Recurso</span>
                            <span className="text-gray-900 font-medium">{recurso}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex flex-col">
                              <span className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Curso</span>
                              <span className="text-gray-700">{curso}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Entrega</span>
                              <span className={`font-medium ${isVencido ? 'text-red-600' : 'text-gray-700'}`}>{entrega}</span>
                            </div>
                          </div>
                          <div className="flex flex-col pt-1 border-t border-gray-50 mt-1">
                            <span className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Responsable</span>
                            <span className="text-gray-700">{responsable}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* PESTAÑA HISTORIAL DE CAJA */}
        {tab === "caja" && (
          <div className="p-4 md:p-4 px-4 pb-24 md:pb-4 space-y-4">
            {/* Tarjetas Resumen */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
              <h3 className="text-lg font-bold text-slate-800">Resumen de Transacciones</h3>
              <div className="flex gap-2">
                <Button
                  onClick={handleExportHistoricoCaja}
                  disabled={isExportingCaja || !historialCaja.length}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-2 shadow-sm transition-all h-11"
                >
                  {isExportingCaja ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Download size={18} />
                  )}
                  Descargar Historial
                </Button>
                <Button
                  onClick={exportarHistorialCajaPDF}
                  disabled={isExportingCaja || !historialCaja.length}
                  variant="outline"
                  className="border-emerald-200 text-emerald-700 hover:bg-emerald-100 font-bold flex items-center gap-2 shadow-sm transition-all h-11"
                >
                  {isExportingCaja ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Printer size={18} />
                  )}
                  Plantilla PDF
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Ingresos Totales en Caja</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">
                    ${historialCaja.reduce((acc, curr) => acc + Number(curr.monto || 0), 0).toLocaleString("es-CL")}
                  </p>
                </div>
                <div className="bg-emerald-100 p-3 rounded-lg text-emerald-700">
                  <span className="font-bold text-xl">$</span>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Transacciones Registradas</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">
                    {historialCaja.length}
                  </p>
                </div>
                <div className="bg-blue-100 p-3 rounded-lg text-blue-700">
                  <span className="font-bold text-xl">#</span>
                </div>
              </div>
            </div>

            {historialCaja.length === 0 ? (
              <div className="text-slate-500 text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No hay transacciones registradas.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto hidden md:block">
                  <table className="min-w-full text-sm text-left">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="py-3 px-4 font-semibold rounded-tl-lg">Fecha</th>
                        <th className="py-3 px-4 font-semibold">Concepto</th>
                        <th className="py-3 px-4 font-semibold text-right">Cant.</th>
                        <th className="py-3 px-4 font-semibold text-right">Monto</th>
                        <th className="py-3 px-4 font-semibold rounded-tr-lg">Responsable</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {historialCaja.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                            {new Date(tx.created_at).toLocaleString("es-CL")}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900">{tx.concepto}</td>
                          <td className="py-3 px-4 text-right text-slate-700">{tx.cantidad}</td>
                          <td className="py-3 px-4 text-right font-bold text-emerald-700">
                            ${Number(tx.monto || 0).toLocaleString("es-CL")}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{tx.perfiles?.nombre_completo || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="block md:hidden space-y-3">
                  {historialCaja.map((tx) => (
                    <div key={tx.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                          <span className="font-bold text-slate-900">{tx.concepto}</span>
                          <span className="font-black text-emerald-700">${Number(tx.monto || 0).toLocaleString("es-CL")}</span>
                        </div>
                      {tx.nombre_caja && <p className="text-sm font-medium text-slate-700">{tx.nombre_caja}</p>}
                      {tx.curso_caja && <p className="text-xs text-slate-500">{tx.curso_caja}</p>}
                      {tx.detalle_limpio && <p className="text-sm text-slate-600">{tx.detalle_limpio}</p>}
                      <div className="flex justify-between items-center text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                        <span>{new Date(tx.created_at).toLocaleString("es-CL")}</span>
                        <span>{tx.perfiles?.nombre_completo || "—"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* PESTAÑA MÉTRICAS ESPACIO */}
        {tab === "espacio" && (
          <div className="p-4 md:p-4 px-4 pb-24 md:pb-4 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2 px-1">
              <h3 className="text-lg font-bold text-slate-800">Uso de Dependencias CRA</h3>
              <div className="flex gap-2">
                <Button
                  onClick={handleExportHistoricoAgenda}
                  disabled={isExportingAgenda}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-2 shadow-sm transition-all"
                >
                  {isExportingAgenda ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Download size={18} />
                  )}
                  Descargar Historial de Agendamientos
                </Button>
                <Button
                  onClick={exportarHistorialAgendaPDF}
                  disabled={isExportingAgenda}
                  variant="outline"
                  className="border-emerald-200 text-emerald-700 hover:bg-emerald-100 font-bold flex items-center gap-2 shadow-sm transition-all"
                >
                  {isExportingAgenda ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Printer size={18} />
                  )}
                  Plantilla PDF
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Bloques Agendados Totales</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">
                    {metricasEspacio.length}
                  </p>
                </div>
                <div className="bg-purple-100 p-3 rounded-lg text-purple-700">
                  <span className="font-bold text-xl">📅</span>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Actividades PIE</p>
                  <p className="text-2xl font-black text-purple-700 mt-1">
                    {metricasEspacio.filter(m => m.es_pie).length}
                  </p>
                </div>
                <div className="bg-purple-100 p-3 rounded-lg text-purple-700">
                  <span className="font-bold text-xl">✨</span>
                </div>
              </div>
            </div>

            {metricasEspacio.length === 0 ? (
              <div className="text-slate-500 text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No hay ocupaciones registradas.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto hidden md:block">
                  <table className="min-w-full text-sm text-left">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="py-3 px-4 font-semibold rounded-tl-lg">Fecha y Hora</th>
                        <th className="py-3 px-4 font-semibold">Tipo</th>
                        <th className="py-3 px-4 font-semibold">Profesor</th>
                        <th className="py-3 px-4 font-semibold">Curso</th>
                        <th className="py-3 px-4 font-semibold">Programa PIE</th>
                        <th className="py-3 px-4 font-semibold rounded-tr-lg">Registrado por</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {metricasEspacio.map((req) => (
                        <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                            <span className="font-medium">{req.fecha_actividad}</span> <br/>
                            <span className="text-xs">
                              {req.hora_inicio?.substring(0, 5) || "--:--"} - {
                                req.estado === 'activo' ? 'En curso...' : (req.hora_fin_real?.substring(0, 5) || "--:--")
                              }
                            </span>
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {req.tipo_uso}
                            {req.estado === 'finalizado' && (
                              <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-tighter">
                                Finalizado
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-700">{req.profesor}</td>
                          <td className="py-3 px-4 text-slate-700">{req.curso}</td>
                          <td className="py-3 px-4">
                            {req.es_pie ? (
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-md text-xs font-bold">PIE</span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{req.perfiles?.nombre_completo || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="block md:hidden space-y-3">
                  {metricasEspacio.map((req) => (
                    <div key={req.id} className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col gap-2 ${req.es_pie ? 'border-purple-200' : 'border-slate-200'}`}>
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">
                            {req.tipo_uso}
                            {req.estado === 'finalizado' && (
                              <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-tighter">
                                Finalizado
                              </span>
                            )}
                          </span>
                          <span className="text-sm font-medium text-slate-600">
                            {req.hora_inicio?.substring(0, 5) || "--:--"} - {
                              req.estado === 'activo' ? 'En curso...' : (req.hora_fin_real?.substring(0, 5) || "--:--")
                            }
                          </span>
                        </div>
                        {req.es_pie && <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-md text-xs font-bold">PIE</span>}
                      </div>
                      <div className="text-sm text-slate-700 mt-1">
                        <p>🧑‍🏫 {req.profesor}</p>
                        <p>🎓 {req.curso}</p>
                      </div>
                      <div className="flex justify-between items-center text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                        <span>{req.fecha_actividad}</span>
                        <span>{req.perfiles?.nombre_completo || "—"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* PESTAÑA BAJAS / MERMAS */}
        {tab === "bajas" && (
          <div className="p-4 md:p-8 space-y-8 min-h-[400px] flex flex-col items-center justify-center text-center">
            <div className="bg-red-50 p-8 rounded-3xl border border-red-100 max-w-2xl w-full shadow-sm">
              <div className="bg-red-600 w-16 h-16 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-lg shadow-red-200">
                <Trash2 size={32} />
              </div>
              
              <h3 className="text-2xl font-black text-slate-900 mb-2">Reporte Maestro de Bajas</h3>
              <p className="text-slate-600 text-lg mb-8">
                Genera un acta oficial en formato Excel con el historial completo de mermas, 
                recursos dañados y salidas definitivas del inventario.
              </p>

              <div className="mt-8 pt-6 border-t border-red-100 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm font-bold text-slate-400">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  Formato .xlsx
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  Formato .pdf
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                  Auditoría Completa
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full max-w-2xl justify-center">
                <Button
                  onClick={handleExportHistoricoBajas}
                  disabled={isExportingBajas}
                  variant="outline"
                  className="w-full sm:w-auto px-6 h-12 border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-xl flex items-center justify-center gap-2"
                >
                  {isExportingBajas ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <FileSpreadsheet size={20} />
                  )}
                  {isExportingBajas ? "Exportando..." : "Descargar Excel (.xlsx)"}
                </Button>
                
                <Button
                  onClick={exportarHistorialBajasPDF}
                  disabled={isExportingBajas}
                  className="w-full sm:w-auto px-6 h-12 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md"
                >
                  {isExportingBajas ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Printer size={20} />
                  )}
                  {isExportingBajas ? "Generando..." : "Imprimir Acta PDF"}
                </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modal / Dialog para mostrar detalles en móviles */}
      <Modal 
        isOpen={!!selectedCard} 
        onClose={closeModal} 
        title={
          selectedCard?.type === 'usuario' ? 'Detalle de Usuario' :
          selectedCard?.type === 'bitacora' ? 'Registro de Bitácora' :
          selectedCard?.type === 'prestamo' ? 'Detalle de Préstamo' : 'Detalles'
        }
      >
        <div className="space-y-4">
          {selectedCard?.type === 'usuario' && (
            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Nombre Completo</div>
                <div className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  {selectedCard.data.nombre_completo || "Sin nombre"}
                  {selectedCard.isCurrent && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-tight bg-blue-600 text-white shadow-sm">
                      Tú
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Correo Electrónico</div>
                <div className="text-base text-gray-700 break-all">{selectedCard.data.email || "Sin email"}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Rol</div>
                  <div className="text-base text-gray-700 capitalize">{selectedCard.data.rol}</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Estado</div>
                  <div>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm transition-colors ${
                        selectedCard.data.estado === "activo"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }`}
                    >
                      {selectedCard.data.estado}
                    </span>
                  </div>
                </div>
              </div>
              {canEditRoles ? (
                <div className="pt-2 border-t border-gray-100">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => openPasswordModal(selectedCard?.data)}
                    disabled={isPending}
                  >
                    Cambiar contraseña
                  </Button>
                </div>
              ) : null}
            </div>
          )}

          {selectedCard?.type === 'bitacora' && (
            <div className="space-y-5">
              <div className="flex justify-between items-start gap-4">
                <div className="text-sm font-medium text-gray-500">{selectedCard.fecha}</div>
                {getActionBadge(selectedCard.accion)}
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Recurso Afectado</div>
                <div className="text-base font-medium text-gray-900">{selectedCard.recursoAfectado}</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Observación / Motivo</div>
                <div className="text-base text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-wrap">
                  {selectedCard.data.motivo || "Sin observación"}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Entidad</div>
                  <div className="text-base text-gray-700 capitalize">{selectedCard.data.entidad}</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Operado Por</div>
                  <div className="text-base text-gray-900 font-medium">{selectedCard.responsable}</div>
                </div>
              </div>
            </div>
          )}

          {selectedCard?.type === 'prestamo' && (
            <div className="space-y-5">
              <div className="flex justify-between items-start gap-4">
                <div className="text-sm font-medium text-gray-500">Inicio: {selectedCard.fecha}</div>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm shrink-0 ${
                    selectedCard.isVencido
                      ? "bg-red-100 text-red-700 border border-red-200"
                      : "bg-blue-100 text-blue-700 border border-blue-200"
                  }`}
                >
                  {selectedCard.estado}
                </span>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Recurso</div>
                <div className="text-lg font-medium text-gray-900">{selectedCard.recurso}</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Alumno / Socio</div>
                  <div className="text-base text-gray-900">{selectedCard.socio}</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Curso</div>
                  <div className="text-base text-gray-900">{selectedCard.curso}</div>
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Fecha Estimada de Entrega</div>
                <div className={`text-base font-medium ${selectedCard.isVencido ? 'text-red-600' : 'text-gray-900'}`}>
                  {selectedCard.entrega}
                  {selectedCard.isVencido && <span className="ml-2 text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full border border-red-200">Atrasado</span>}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Encargado / Bibliotecario</div>
                <div className="text-base text-gray-900">{selectedCard.responsable}</div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={passwordModal.isOpen}
        onClose={closePasswordModal}
        title="Cambiar contraseña"
      >
        <div className="flex flex-col gap-4">
          <div className="text-sm text-gray-600 break-words">
            {passwordModal.nombre ? passwordModal.nombre : "Usuario"} {passwordModal.email ? `(${passwordModal.email})` : ""}
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">Nueva contraseña</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={passwordValue}
                onChange={(e) => setPasswordValue(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                disabled={isPasswordSaving}
                className="pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                disabled={isPasswordSaving}
                className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-gray-800 disabled:opacity-50"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">Confirmar contraseña</label>
            <div className="relative">
              <Input
                type={showPasswordConfirm ? "text" : "password"}
                value={passwordConfirmValue}
                onChange={(e) => setPasswordConfirmValue(e.target.value)}
                placeholder="Repite la contraseña"
                disabled={isPasswordSaving}
                className={`pr-12 ${passwordsMismatch ? "border-red-500 focus-visible:ring-red-600 focus-visible:border-red-600" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowPasswordConfirm((v) => !v)}
                disabled={isPasswordSaving}
                className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-gray-800 disabled:opacity-50"
                aria-label={showPasswordConfirm ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPasswordConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {passwordsMismatch ? (
              <div className="text-sm font-semibold text-red-700">
                Las contraseñas no coinciden.
              </div>
            ) : null}
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={closePasswordModal} disabled={isPasswordSaving}>
              Cancelar
            </Button>
            <Button
              type="button"
              className="flex-1"
              onClick={handlePasswordSave}
              disabled={
                isPasswordSaving ||
                !String(passwordValue).trim() ||
                String(passwordValue).length < 6 ||
                passwordsMismatch
              }
            >
              Guardar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
