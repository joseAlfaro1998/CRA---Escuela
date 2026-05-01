import { prestamosService } from "@/services/prestamosService";
import { createClient } from "@/utils/supabase/server";
import { CalendarX, AlertTriangle, BookOpen } from "lucide-react";
import Link from "next/link";

// INTENCIÓN: Dashboard de inicio proactivo.
// POR QUÉ: Mostrar información crítica (atrasos) a la encargada al momento de iniciar sesión, 
// ahorrando clics y búsqueda manual en tablas.
export default async function DashboardPage() {
  const supabase = await createClient();
  let prestamosActivos = [];
  try {
    prestamosActivos = await prestamosService.obtenerPrestamosActivos(supabase);
  } catch (error) {
    console.error("Error al cargar prestamos en dashboard:", error);
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0); // Normalizar a medianoche para comparaciones precisas

  const alertas = prestamosActivos.map(p => {
    if (p.estado === 'Devuelto') return null;
    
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

    return tipoAlerta ? { ...p, tipoAlerta, colorClase, iconoColor, fechaVencimiento } : null;
  }).filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
        <h2 className="text-4xl font-extrabold text-gray-900">Panel de Control CRA</h2>
        <p className="text-gray-600 text-xl mt-2 italic">
          Bienvenido/a. Aquí tienes lo más urgente para hoy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Panel de Alertas - Más grande y visual */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <AlertTriangle className="text-red-500" size={32} />
            <h3 className="text-2xl font-bold text-gray-900">Alertas de Devolución</h3>
          </div>
          
          {alertas.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="mx-auto text-gray-300 mb-4" size={64} />
              <p className="text-gray-500 text-xl font-medium">No hay libros por vencer pronto. ¡Todo al día!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {alertas.map(alerta => (
                <div 
                  key={alerta.id} 
                  className={`p-5 rounded-xl border-2 flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center transition-all hover:shadow-md ${alerta.colorClase}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-full bg-white shadow-sm ${alerta.iconoColor}`}>
                      <CalendarX size={28} />
                    </div>
                    <div>
                      <p className="font-black text-xl leading-tight">{alerta.socios?.nombre_completo}</p>
                      <p className="text-lg opacity-90">{alerta.libros?.titulo}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm self-end sm:self-auto">
                    <span className={`font-bold text-lg ${alerta.iconoColor}`}>
                      {alerta.tipoAlerta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Accesos Rápidos - Diseño más moderno */}
        <div className="flex flex-col gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 border-t-8 border-t-blue-600">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span>⚡</span> Acciones Rápidas
            </h3>
            <div className="flex flex-col gap-4">
              <Link href="/prestamos" className="group p-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xl font-bold transition-all shadow-lg hover:shadow-blue-200 flex items-center justify-between">
                <span>📚 Nuevo Préstamo</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <Link href="/inventario" className="p-5 bg-gray-50 hover:bg-gray-100 border-2 border-gray-100 rounded-xl text-xl font-bold text-gray-800 transition-all flex items-center gap-3">
                <BookOpen size={24} className="text-blue-600" /> 
                Ver Inventario
              </Link>
              <Link href="/socios" className="p-5 bg-gray-50 hover:bg-gray-100 border-2 border-gray-100 rounded-xl text-xl font-bold text-gray-800 transition-all flex items-center gap-3">
                <span className="text-blue-600 text-2xl">👥</span>
                Gestionar Socios
              </Link>
            </div>
          </div>

          <div className="bg-gray-900 p-6 rounded-2xl text-white shadow-xl">
            <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
              <span className="text-yellow-400">💡</span> Tip de Accesibilidad
            </h4>
            <p className="text-gray-400">
              Puedes navegar entre botones usando la tecla <kbd className="bg-gray-700 px-2 py-1 rounded">Tab</kbd> y presionar <kbd className="bg-gray-700 px-2 py-1 rounded">Enter</kbd> para seleccionar.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
