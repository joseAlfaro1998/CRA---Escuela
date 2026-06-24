import { prestamosService } from "@/services/prestamosService";
import { librosService } from "@/services/librosService";
import { sociosService } from "@/services/sociosService";
import { activosService } from "@/services/activosService";
import { insumosService } from "@/services/insumosService";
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
  let registrosTaller = []; // Nueva lista unificada
  let metricasEquipos = { total_equipos_uso: 0, total_equipos_mantenimiento: 0 };
  let insumosAlerta = [];
  let totalesInventario = { libros: 0, equipos: 0, insumos: 0 };

  try {
    const [prestamos, resumen, populares, deudores, equiposMetricas, tallerData, insumos] = await Promise.all([
      prestamosService.obtenerPrestamosActivos(supabase),
      librosService.obtenerResumenInventario(supabase),
      librosService.obtenerLibrosPopulares(supabase),
      sociosService.obtenerSociosDeudores(supabase),
      activosService.obtenerMetricasDashboard(supabase),
      supabase
        .from("taller_reparacion")
        .select(`
          *,
          libros (titulo, autor),
          activos (nombre),
          insumos (nombre)
        `)
        .eq("estado", "En Reparación")
        .order("fecha_ingreso", { ascending: false }),
      insumosService.obtenerInsumos(supabase)
    ]);
    
    prestamosActivos = prestamos || [];
    resumenInventario = resumen;
    librosPopulares = populares || [];
    sociosDeudores = deudores || [];
    registrosTaller = tallerData?.data || [];
    metricasEquipos = equiposMetricas || { total_equipos_uso: 0, total_equipos_mantenimiento: 0, total_equipos_activos: 0 };
    
    // Insumos en alerta de stock (<= 3)
    insumosAlerta = (insumos || []).filter(i => i.stock_disponible <= 3);

    // Totales para gráfico de distribución
    totalesInventario = {
      libros: resumenInventario?.total_ejemplares || 0,
      equipos: metricasEquipos?.total_equipos_activos || 0,
      insumos: (insumos || []).reduce((acc, curr) => acc + (curr.stock_total || 0), 0)
    };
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
  // INTENCIÓN: Asegurar que la disponibilidad reste los préstamos activos de libros.
  // POR QUÉ: Para que el KPI sea sensible a cada préstamo realizado y no solo a cambios en el taller.
  const total = resumenInventario?.total_ejemplares || 0;
  
  const totalLibrosPrestados = (prestamosActivos || [])
    .filter(p => !!p.libro_id && p.estado !== 'Devuelto')
    .reduce((acc, p) => acc + (p.cantidad || 1), 0);

  const disponiblesReales = Math.max(0, total - totalLibrosPrestados - (resumenInventario?.en_taller || 0));

  // Usamos Math.floor para que si falta aunque sea 1 libro de 200+, baje a 99% y el usuario vea actividad.
  const porcentajeDisponibilidad = total > 0 
    ? Math.floor((disponiblesReales / total) * 100)
    : 0;

  return (
    <DashboardClientWrapper 
      resumenInventario={{
        ...resumenInventario,
        disponibles_ahora: disponiblesReales // Actualizamos el valor para el widget
      }}
      porcentajeDisponibilidad={porcentajeDisponibilidad}
      alertas={alertas}
      librosPopulares={librosPopulares}
      sociosDeudores={sociosDeudores}
      registrosTaller={registrosTaller}
      metricasEquipos={metricasEquipos}
      insumosAlerta={insumosAlerta}
      totalesInventario={totalesInventario}
    />
  );
}
