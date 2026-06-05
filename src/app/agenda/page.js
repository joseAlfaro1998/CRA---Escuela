import { createClient } from "@/utils/supabase/server";
import AgendaClientWrapper from "./AgendaClientWrapper";

export const metadata = {
  title: "Agenda CRA | Sistema de Gestión",
  description: "Registro de ocupación de espacio y actividades en la biblioteca CRA.",
};

// INTENCIÓN: Server Component que pre-carga la agenda del día.
// POR QUÉ: Extrae la lógica pesada de lectura (RPC) al servidor. 
// Acelera el First Contentful Paint y reduce llamadas API del cliente.
export default async function AgendaPage() {
  const supabase = await createClient();
  
  // INTENCIÓN: Obtener todos los registros activos. 
  // Incluimos días anteriores para permitir que el cliente realice una "limpieza automática" 
  // de actividades que quedaron abiertas por olvido.
  const { data: ocupacionActiva, error } = await supabase
    .from('uso_espacio')
    .select('*')
    .eq('estado', 'activo')
    .order('fecha_actividad', { ascending: true })
    .order('hora_inicio', { ascending: true });

  if (error) {
    console.error("Error al cargar agenda activa:", error);
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      {/* Cabecera Estandarizada */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Agenda <span className="text-purple-600">BiblioCRA</span>
        </h1>
        <p className="text-slate-500 font-medium mt-1">
          Gestión de ocupación de sala, clases y evaluaciones del Programa PIE.
        </p>
      </div>

      <AgendaClientWrapper ocupacionActiva={ocupacionActiva || []} />
    </div>
  );
}
