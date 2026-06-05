import { createClient } from "@/utils/supabase/server";
import CajaClientWrapper from "./CajaClientWrapper";

export const metadata = {
  title: "Caja CRA | Sistema de Gestión",
  description: "Gestión financiera de insumos y servicios del CRA",
};

// INTENCIÓN: Server Component que pre-carga el resumen diario para el módulo de Caja.
// POR QUÉ: Evita un renderizado inicial vacío (skeleton) en dispositivos lentos y 
// reduce las llamadas desde el cliente a la base de datos, usando SSR de Next.js.
export default async function CajaPage() {
  const supabase = await createClient();
  
  // INTENCIÓN: Definir el rango de "hoy" exacto para Chile (Santiago) en formato ISO UTC.
  // POR QUÉ: La base de datos guarda 'created_at' en UTC. Si no ajustamos el rango,
  // las transacciones de la noche (20:00 - 23:59) se registrarían como el día siguiente en UTC.
  const ahora = new Date();
  const opcionesTZ = { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' };
  const fechaChileStr = ahora.toLocaleDateString('en-CA', opcionesTZ); // "YYYY-MM-DD"
  
  // Crear objetos de fecha para el inicio y fin del día en Chile
  const inicioDiaChile = new Date(`${fechaChileStr}T00:00:00-04:00`); // Ajuste manual o dinámico según temporada
  const finDiaChile = new Date(`${fechaChileStr}T23:59:59-04:00`);

  // 1. Consulta directa para el resumen (más robusta que la RPC si hay problemas de TZ)
  const { data: transacciones, error } = await supabase
    .from('transacciones_caja')
    .select('concepto, monto')
    .gte('created_at', inicioDiaChile.toISOString())
    .lte('created_at', finDiaChile.toISOString());

  // 2. Agrupar datos para el componente cliente
  let resumenDiario = [];
  if (transacciones && transacciones.length > 0) {
    const agrupado = transacciones.reduce((acc, curr) => {
      const conceptoNormalizado = curr.concepto?.trim();
      acc[conceptoNormalizado] = (acc[conceptoNormalizado] || 0) + Number(curr.monto || 0);
      return acc;
    }, {});
    
    resumenDiario = Object.entries(agrupado).map(([concepto, total]) => ({
      concepto,
      total_monto: total
    }));
  }

  if (error) {
    console.error("Error cargando transacciones de caja:", error);
  }

  return (
    <div className="container mx-auto p-4 max-w-7xl">
      {/* Cabecera Estandarizada */}
      <header className="mb-6">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Caja <span className="text-blue-700">CRA</span>
        </h1>
        <p className="text-slate-500 font-medium mt-1">
          Gestión de ingresos por insumos, impresiones y fotocopias.
        </p>
      </header>

      <CajaClientWrapper resumenDiario={resumenDiario} />
    </div>
  );
}
