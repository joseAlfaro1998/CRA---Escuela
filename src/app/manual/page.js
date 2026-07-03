"use client";

import { useState } from "react";
import { 
  BookOpen, BookCheck, Wrench, Banknote, HelpCircle, 
  FileSpreadsheet, ChevronRight, Users, Calendar, 
  LayoutDashboard, AlertTriangle, Smartphone, Download, Monitor
} from "lucide-react";
import { Accordion } from "@/components/ui/Accordion";

// INTENCIÓN: Vista de "Manual de Usuario" para guiar a la encargada del CRA
// POR QUÉ: La app ha crecido y es necesario un espacio scannable e interactivo
// que explique los flujos de exclusión mutua, caja, taller, socios, agenda y dashboard.

export default function ManualPage() {
  const [activeSection, setActiveSection] = useState("A");

  const menuItems = [
    { id: "A", icon: <BookOpen size={18} />, label: "A. Préstamos y Recursos" },
    { id: "B", icon: <Wrench size={18} />, label: "B. Devoluciones y Taller" },
    { id: "C", icon: <Banknote size={18} />, label: "C. Caja y Ventas" },
    { id: "D", icon: <Users size={18} />, label: "D. Gestión de Socios" },
    { id: "E", icon: <Calendar size={18} />, label: "E. Agenda de Espacios" },
    { id: "F", icon: <LayoutDashboard size={18} />, label: "F. Dashboard Principal" },
    { id: "G", icon: <Smartphone size={18} />, label: "G. Instalación de la App (PWA)" },
  ];

  // Contenidos por sección usando el componente Accordion para no abrumar visualmente
  const sectionsContent = {
    A: [
      {
        title: "La Regla del Mesón (Exclusión Mutua)",
        content: (
          <>
            <p>
              El sistema de Préstamos está diseñado para ser rápido, pero cuenta con una regla estricta: <strong>solo puedes prestar un tipo de recurso por transacción</strong>.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Libros:</strong> Ideal para lectura domiciliaria o uso en sala.</li>
              <li><strong>Equipos (Activos):</strong> Proyectores, notebooks o parlantes.</li>
              <li><strong>Insumos Prestables:</strong> Materiales que se prestan y deben volver, como calculadoras o tijeras (solo aquellos marcados como "prestables" en la vista de Insumos).</li>
            </ul>
            <div className="mt-4 bg-blue-50 p-4 rounded-lg border border-blue-100 flex gap-3">
              <BookCheck className="text-blue-600 shrink-0" size={24} />
              <p className="text-sm text-blue-900">
                <strong>¿Por qué esta regla?</strong> Para evitar confusiones al momento de calcular atrasos o pérdidas. Si un socio necesita un libro y un proyector, simplemente realiza dos registros separados. ¡Toma solo unos segundos extra y mantiene el inventario perfecto!
              </p>
            </div>
          </>
        )
      }
    ],
    B: [
      {
        title: "Procesar una Devolución Normal",
        content: (
          <>
            <p>
              Cuando un socio devuelve un recurso en buen estado, el proceso es automático:
            </p>
            <ol className="list-decimal pl-5 mt-2 space-y-1">
              <li>Busca el préstamo activo en la pestaña <strong>Préstamos</strong>.</li>
              <li>Haz clic en el botón de <strong>Devolución</strong>.</li>
              <li>El sistema calculará automáticamente si hubo atraso y devolverá el recurso a su <strong>stock disponible</strong> original.</li>
            </ol>
          </>
        )
      },
      {
        title: "Flujo con Daños: ¿Qué pasa cuando va al Taller?",
        content: (
          <>
            <p>
              Si el recurso se devuelve roto, incompleto o fallando, debes enviarlo a Taller. El sistema se encarga de aislarlo para que nadie más intente pedirlo prestado.
            </p>
            <ul className="list-disc pl-5 mt-3 space-y-2">
              <li>
                <strong>Libros:</strong> Se suma 1 a <code>stock_en_reparacion</code> y se resta de los disponibles.
              </li>
              <li>
                <strong>Equipos:</strong> Su estado cambia inmediatamente a <code>Mantenimiento</code>.
              </li>
              <li>
                <strong>Insumos:</strong> Se descuentan del <code>stock_total</code> general y entran al registro de taller para mantener la trazabilidad de qué pasó con ese material.
              </li>
            </ul>
          </>
        )
      },
      {
        title: "Widget de 'Recursos en Taller' en el Dashboard",
        content: (
          <>
            <p>
              En la pantalla de <strong>Inicio (Dashboard)</strong> verás un panel consolidado con todo lo que está roto. Desde ese modal global puedes decidir el destino final del recurso:
            </p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-3 rounded border border-slate-200">
                <strong className="text-emerald-700 flex items-center gap-1"><Wrench size={16} /> Liberar</strong>
                <p className="text-sm mt-1">El recurso fue arreglado. Vuelve a estar disponible para la comunidad.</p>
              </div>
              <div className="bg-slate-50 p-3 rounded border border-slate-200">
                <strong className="text-red-700 flex items-center gap-1"><Wrench size={16} /> Dar de Baja</strong>
                <p className="text-sm mt-1">El daño es irreparable. Se retira del sistema justificando el motivo (pérdida, destrozo, etc).</p>
              </div>
            </div>
          </>
        )
      }
    ],
    C: [
      {
        title: "Registro Rápido de Transacciones",
        content: (
          <>
            <p>
              El módulo de <strong>Caja</strong> está optimizado para funcionar rápido ("Mobile-First"). Tiene botones grandes para los conceptos más comunes:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Impresiones y Fotocopias:</strong> Cobros rápidos que no requieren control de inventario de cada hoja.</li>
              <li><strong>Venta Insumo:</strong> Para materiales como cartulinas, lápices, etc.</li>
            </ul>
          </>
        )
      },
      {
        title: "Flujo Crítico: Venta de Insumos",
        content: (
          <>
            <p>
              Al seleccionar "Venta Insumo" y elegir un material del catálogo, el sistema hace el trabajo duro por ti:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Revisa en <strong>tiempo real</strong> si queda stock.</li>
              <li>No te permitirá vender algo si el <code>stock_disponible</code> es cero.</li>
              <li>Al confirmar, <strong>descuenta automáticamente</strong> las unidades vendidas del inventario general.</li>
            </ul>
            <div className="mt-4 bg-amber-50 p-4 rounded-lg border border-amber-100 flex gap-3">
              <Banknote className="text-amber-600 shrink-0" size={24} />
              <p className="text-sm text-amber-900">
                <strong>Importante:</strong> Si el sistema no te deja vender un insumo, revisa en la pestaña <em>Insumos</em> que este tenga asignado un precio de venta mayor a $0 y que quede stock físico registrado.
              </p>
            </div>
          </>
        )
      },
      {
        title: "Cierre del Día (Reportes)",
        content: (
          <>
            <p>
              Para cuadrar la caja al final de la jornada o del mes, puedes exportar todos los movimientos fácilmente:
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <FileSpreadsheet className="text-emerald-600 mt-1 shrink-0" size={18} />
                <p><strong>Exportar Excel (.xlsx):</strong> Genera una planilla detallada con todas las columnas para que puedas filtrar o hacer gráficos.</p>
              </div>
              <div className="flex items-start gap-2">
                <FileSpreadsheet className="text-red-600 mt-1 shrink-0" size={18} />
                <p><strong>Plantilla Oficial (PDF):</strong> Crea un reporte listo para imprimir y entregar a Dirección con los totales del día.</p>
              </div>
            </div>
          </>
        )
      }
    ],
    D: [
      {
        title: "Creación y Perfiles de Socios",
        content: (
          <>
            <p>
              El módulo de <strong>Socios</strong> es el padrón de usuarios (alumnos, profesores, apoderados). Es el primer paso obligatorio antes de realizar cualquier préstamo o venta a nombre de alguien.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>El RUT es la llave:</strong> Es el identificador único. El sistema valida su formato para evitar duplicados.</li>
              <li><strong>Tipos de Socio:</strong> Permite categorizar entre Alumno, Docente, Apoderado o Funcionario para futuras estadísticas.</li>
              <li><strong>Historial Integrado:</strong> Al abrir el perfil de un socio, podrás ver al instante qué tiene prestado, qué ha devuelto y si tiene multas pendientes.</li>
            </ul>
          </>
        )
      },
      {
        title: "Bloqueos y Deudores",
        content: (
          <>
            <p>
              El sistema protege el inventario alertándote sobre usuarios morosos:
            </p>
            <div className="mt-3 bg-red-50 p-4 rounded-lg border border-red-100 flex gap-3">
              <AlertTriangle className="text-red-600 shrink-0" size={24} />
              <p className="text-sm text-red-900">
                <strong>Alertas Automáticas:</strong> Si un socio tiene un libro o equipo con fecha de devolución vencida, aparecerá como <strong>Deudor</strong>. El sistema te mostrará una advertencia roja cuando intentes prestarle un nuevo recurso, dándote la opción de bloquear el préstamo hasta que regularice su situación.
              </p>
            </div>
          </>
        )
      }
    ],
    E: [
      {
        title: "Reservar la Biblioteca (Agenda)",
        content: (
          <>
            <p>
              La <strong>Agenda</strong> funciona como el calendario oficial para el uso del espacio físico (Rincón de lectura, Sala de computación, etc).
            </p>
            <ol className="list-decimal pl-5 mt-2 space-y-1">
              <li>Seleciona un tipo de actividad y la hora de inicio.</li>
              <li>Ingresa el nombre del profesor y el curso.</li>
              <li>El sistema mostrará tarjetas con información detallada de cada reserva.</li>
            </ol>
          </>
        )
      },
      {
        title: "Registro de Actividades PIE",
        content: (
          <>
            <p>
              El Programa de Integración Escolar (PIE) tiene un peso importante en las estadísticas del CRA:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Al crear una reserva, verás una casilla especial para marcar si la actividad es <strong>"Exclusiva PIE"</strong>.</li>
              <li>Estas actividades se destacan visualmente en la agenda (generalmente en color morado).</li>
              <li>A fin de año, el Panel Admin podrá generar un reporte de cuántas horas de biblioteca se dedicaron específicamente al programa PIE.</li>
            </ul>
          </>
        )
      }
    ],
    F: [
      {
        title: "Tu Centro de Mando Diario",
        content: (
          <>
            <p>
              El <strong>Dashboard</strong> está diseñado para que, apenas inicies sesión, sepas exactamente dónde está tu atención requerida. No necesitas navegar por todas las pestañas para encontrar los problemas.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Alertas de Atrasos:</strong> Te muestra inmediatamente qué préstamos vencieron hoy o días anteriores.</li>
              <li><strong>Stock Crítico:</strong> Si los insumos bajan del mínimo establecido, aparecerán aquí.</li>
              <li><strong>Accesos Rápidos:</strong> Botones grandes en la parte superior para saltar directo a Registrar Préstamo, Agenda o Caja.</li>
            </ul>
          </>
        )
      },
      {
        title: "Métricas y Gráficos",
        content: (
          <>
            <p>
              El gráfico de dona interactivo ("Distribución de Inventario") te da una vista rápida de cómo está compuesto tu catálogo entre Libros, Equipos e Insumos. Es ideal para mostrar en reuniones de coordinación cuando preguntan sobre el estado general de los recursos del colegio.
            </p>
          </>
        )
      }
    ],
    G: [
      {
        title: "¿Qué es una PWA y por qué instalarla?",
        content: (
          <>
            <p>
              Una <strong>Progressive Web App (PWA)</strong> permite que este sistema se comporte como una aplicación nativa en tu celular o computador.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Acceso Rápido:</strong> Icono directo en tu pantalla de inicio o escritorio.</li>
              <li><strong>Modo Pantalla Completa:</strong> Elimina las barras del navegador para más espacio de trabajo.</li>
              <li><strong>Mejor Rendimiento:</strong> Carga más fluida y estable.</li>
            </ul>
          </>
        )
      },
      {
        title: "Instalación en Android y Computadores (Chrome/Edge)",
        content: (
          <>
            <p>
              El proceso es automático y muy sencillo:
            </p>
            <ol className="list-decimal pl-5 mt-2 space-y-2">
              <li>Ingresa al <strong>Dashboard</strong> desde tu navegador.</li>
              <li>Verás un banner azul en la parte superior que dice <strong>"¡Instala CRA Escuela!"</strong>.</li>
              <li>Haz clic en el botón <strong>"Instalar App"</strong>.</li>
              <li>Confirma la instalación en la ventana emergente de tu navegador.</li>
            </ol>
            <div className="mt-4 bg-blue-50 p-4 rounded-lg border border-blue-100 flex gap-3">
              <Download className="text-blue-600 shrink-0" size={24} />
              <p className="text-sm text-blue-900">
                <strong>Tip:</strong> Si el banner no aparece, busca el icono de una computadora con una flecha hacia abajo en la barra de direcciones de tu navegador (lado derecho).
              </p>
            </div>
          </>
        )
      },
      {
        title: "Instalación en iPhone / iPad (iOS)",
        content: (
          <>
            <p>
              Apple no permite la instalación automática, por lo que debes hacerlo manualmente siguiendo estos pasos:
            </p>
            <ol className="list-decimal pl-5 mt-2 space-y-2">
              <li>Abre <strong>Safari</strong> e ingresa a la aplicación.</li>
              <li>Toca el botón <strong>Compartir</strong> (el icono de un cuadrado con una flecha hacia arriba).</li>
              <li>Desliza hacia abajo y selecciona <strong>"Añadir a la pantalla de inicio"</strong>.</li>
              <li>Toca <strong>"Añadir"</strong> en la esquina superior derecha.</li>
            </ol>
            <div className="mt-4 bg-slate-50 p-4 rounded-lg border border-slate-100 flex gap-3">
              <Smartphone className="text-slate-600 shrink-0" size={24} />
              <p className="text-sm text-slate-900">
                ¡Listo! Ahora tendrás el icono de <strong>CRA Escuela</strong> junto a tus otras aplicaciones.
              </p>
            </div>
          </>
        )
      }
    ]
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 md:p-6 min-h-screen">
      {/* Cabecera */}
      <div className="mb-8">
        <h1 className="text-3xl font-light text-gray-900 tracking-tight flex items-center gap-3">
          <HelpCircle className="text-blue-600" size={32} />
          Manual de <span className="font-black text-blue-700">Usuario CRA</span>
        </h1>
        <p className="text-gray-500 text-lg font-medium mt-2 max-w-2xl">
          Bienvenido a la guía rápida del sistema. Aquí encontrarás cómo funcionan los módulos principales para gestionar la biblioteca sin enredos.
        </p>
      </div>

      {/* Layout a dos columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar / Índice */}
        <div className="lg:col-span-1">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 sticky top-24">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Índice de Ayuda</h2>
            <nav className="flex flex-col gap-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left font-medium ${
                    activeSection === item.id 
                      ? "bg-blue-50 text-blue-700 border border-blue-100" 
                      : "text-slate-600 hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <span className={`${activeSection === item.id ? "text-blue-600" : "text-slate-400"}`}>
                    {item.icon}
                  </span>
                  {item.label}
                  {activeSection === item.id && <ChevronRight size={16} className="ml-auto text-blue-400" />}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Panel de Contenido Interactivo */}
        <div className="lg:col-span-3">
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4 flex items-center gap-2">
              {menuItems.find(m => m.id === activeSection)?.label}
            </h2>
            
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Accordion items={sectionsContent[activeSection]} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
