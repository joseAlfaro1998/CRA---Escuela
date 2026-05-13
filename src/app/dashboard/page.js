import { prestamosService } from "@/services/prestamosService";
import { librosService } from "@/services/librosService";
import { sociosService } from "@/services/sociosService";
import { activosService } from "@/services/activosService";
import { createClient } from "@/utils/supabase/server";
import { CalendarX, AlertTriangle, BookOpen, BookCheck, Wrench, BarChart3, Users, CheckCircle2, Zap, Handshake, ChevronRight } from "lucide-react";
import Link from "next/link";
import { DashboardClientWrapper } from "./DashboardClientWrapper";

// INTENCIÓN: Dashboard de inicio proactivo.
// POR QUÉ: Mostrar información crítica (atrasos, KPIs, popularidad) a la encargada al momento de iniciar sesión.
export default async function DashboardPage() {
  const supabase = await createClient();
  
  let prestamosActivos = [];
  let resumenInventario = { total_ejemplares: 0, disponibles_ahora: 0, en_taller: 0 };
  let librosPopulares = [];
  let sociosDeudores = [];
  let librosEnMantencion = [];
  let equiposEnMantencion = [];
  let metricasEquipos = { total_equipos_uso: 0, total_equipos_mantenimiento: 0 };

  try {
    const [prestamos, resumen, populares, deudores, inventarioCompleto, equiposMetricas, todosLosActivos] = await Promise.all([
      prestamosService.obtenerPrestamosActivos(supabase),
      librosService.obtenerResumenInventario(supabase),
      librosService.obtenerLibrosPopulares(supabase),
      sociosService.obtenerSociosDeudores(supabase),
      librosService.obtenerLibros(supabase),
      activosService.obtenerMetricasDashboard(supabase),
      activosService.obtenerActivos(supabase)
    ]);
    
    prestamosActivos = prestamos || [];
    resumenInventario = resumen;
    librosPopulares = populares || [];
    sociosDeudores = deudores || [];
    librosEnMantencion = (inventarioCompleto || []).filter(l => l.stock_en_reparacion > 0);
    equiposEnMantencion = (todosLosActivos || []).filter(a => a.estado === 'En Mantención');
    metricasEquipos = equiposMetricas || { total_equipos_uso: 0, total_equipos_mantenimiento: 0 };
  } catch (error) {
    console.error("Error al cargar datos en dashboard:", error);
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0); // Forzar recompilación de HMR

  // Calcular alertas rápidas para el panel de la izquierda
  const alertas = prestamosActivos.map(p => {
    if (!p || p.estado === 'Devuelto') return null;
    
    const recursoNombre = p.libros?.titulo || p.activos?.nombre || "Recurso";
    
    const fechaVencimiento = new Date(p.fecha_devolucion_estimada);
    fechaVencimiento.setHours(0, 0, 0, 0);

    const diferenciaTiempo = fechaVencimiento.getTime() - hoy.getTime();
    const diferenciaDias = Math.ceil(diferenciaTiempo / (1000 * 3600 * 24));

    let tipoAlerta = "";
    let colorClase = "";
    let iconoColor = "";

    if (p.estado === 'Atrasado' || diferenciaDias < 0) {
      tipoAlerta = "Atrasado";
      colorClase = "bg-red-50 border-red-200 text-red-800";
      iconoColor = "text-red-500";
    } else if (diferenciaDias === 0) {
      tipoAlerta = "Vence Hoy";
      colorClase = "bg-orange-50 border-orange-200 text-orange-800";
      iconoColor = "text-orange-500";
    } else if (diferenciaDias <= 3) {
      tipoAlerta = `Vence en ${diferenciaDias} ${diferenciaDias === 1 ? 'día' : 'días'}`;
      colorClase = "bg-yellow-50 border-yellow-200 text-yellow-800";
      iconoColor = "text-yellow-500";
    }

    return tipoAlerta ? { ...p, tipoAlerta, colorClase, iconoColor, fechaVencimiento, recursoNombre } : null;
  }).filter(Boolean);

  // Calcular porcentaje de disponibilidad (Protección contra división por cero)
  const total = resumenInventario?.total_ejemplares || 0;
  const disponibles = resumenInventario?.disponibles_ahora || 0;
  const porcentajeDisponibilidad = total > 0 
    ? Math.round((disponibles / total) * 100)
    : 0;

  return (
    <DashboardClientWrapper 
      resumenInventario={resumenInventario}
      porcentajeDisponibilidad={porcentajeDisponibilidad}
      alertas={alertas}
      librosPopulares={librosPopulares}
      sociosDeudores={sociosDeudores}
      librosEnMantencion={librosEnMantencion}
      equiposEnMantencion={equiposEnMantencion}
      metricasEquipos={metricasEquipos}
    />
  );
}
