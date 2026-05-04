"use client";

import { useState, useEffect } from "react";
import { PlusCircle, BookOpen, Search, Eye, AlertTriangle, CheckCircle2, XCircle, Info, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { useAuth } from "@/context/AuthContext";
import { librosService } from "@/services/librosService";
import { normalizeString } from "@/utils/helpers";

// INTENCIÓN: Vista principal de Inventario para consultar y agregar libros.
// POR QUÉ: Se implementa en el lado del cliente (use client) porque requiere 
// interactividad (Modal, Formularios) y actualización en tiempo real del estado.
export default function InventarioPage() {
  const { user, loading: authLoading } = useAuth();
  const [libros, setLibros] = useState([]);
  const [librosFiltrados, setLibrosFiltrados] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroStock, setFiltroStock] = useState("Todos"); // "Todos", "Stock Crítico", "Agotado"
  const [detalleModal, setDetalleModal] = useState({ isOpen: false, libro: null });
  
  // Estado para el modal de mantención
  const [mantencionModal, setMantencionModal] = useState({
    isOpen: false,
    libro: null,
    cantidadALiberar: 1
  });

  // Estado para el formulario adaptado al esquema SQL
  const [formData, setFormData] = useState({ 
    titulo: "", 
    autor: "", 
    isbn: "",
    ubicacion: "",
    stock_total: 1 
  });

  useEffect(() => {
    if (!authLoading && user) {
      cargarLibros();
    }
  }, [authLoading, user]);

  useEffect(() => {
    aplicarFiltros();
  }, [searchTerm, filtroStock, libros]);

  const cargarLibros = async () => {
    setIsLoading(true);
    try {
      const data = await librosService.obtenerLibros();
      setLibros(data || []); 
    } catch (error) {
      console.error("Error al cargar:", error);
      const fallback = [
        { id: 1, titulo: "Cien años de soledad", autor: "Gabriel García Márquez", stock_disponible: 3, stock_total: 3, porcentaje_disponible: 100, estado_stock: 'Disponible', cantidad_prestados: 0 },
        { id: 2, titulo: "Papelucho", autor: "Marcela Paz", stock_disponible: 0, stock_total: 5, porcentaje_disponible: 0, estado_stock: 'Agotado', cantidad_prestados: 5 },
      ];
      setLibros(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  const aplicarFiltros = () => {
    let filtrados = [...libros];

    // Filtro por término de búsqueda
    if (searchTerm.trim() !== "") {
      const normalizedTerm = normalizeString(searchTerm);
      filtrados = filtrados.filter(libro => 
        normalizeString(libro.titulo).includes(normalizedTerm) || 
        normalizeString(libro.autor).includes(normalizedTerm) ||
        normalizeString(libro.isbn || "").includes(normalizedTerm)
      );
    }

    // Filtro por estado de stock
    if (filtroStock !== "Todos") {
      filtrados = filtrados.filter(libro => {
        const pct = libro.porcentaje_disponible;
        if (filtroStock === "Agotado") return pct === 0;
        if (filtroStock === "Stock Crítico") return pct > 0 && pct <= 50;
        if (filtroStock === "Disponible") return pct > 50;
        return true;
      });
    }

    setLibrosFiltrados(filtrados);
  };

  const handleFinalizarMantencion = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading("Procesando alta de mantención...");
    try {
      await librosService.finalizarMantencionLibro(
        mantencionModal.libro.id,
        mantencionModal.cantidadALiberar
      );
      
      toast.success("¡Inventario actualizado!", {
        id: loadingToast,
        description: `${mantencionModal.cantidadALiberar} ${mantencionModal.cantidadALiberar === 1 ? 'ejemplar ha' : 'ejemplares han'} vuelto a estantería.`,
      });
      
      setMantencionModal({ isOpen: false, libro: null, cantidadALiberar: 1 });
      await cargarLibros();
    } catch (error) {
      toast.error("Error al procesar", {
        id: loadingToast,
        description: error.message,
      });
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading("Guardando libro...");
    try {
      // Mapear los datos del formulario al esquema de la BD (stock_disponible inicia igual a stock_total)
      const nuevoLibro = {
        ...formData,
        stock_disponible: formData.stock_total
      };
      
      // Intentamos guardarlo en BD. Si falla, asumimos mock para demostración.
      await librosService.agregarLibro(nuevoLibro);
      toast.success("¡Libro agregado correctamente!", {
        id: loadingToast,
      });
      await cargarLibros();
      setIsModalOpen(false);
      setFormData({ titulo: "", autor: "", isbn: "", ubicacion: "", stock_total: 1 });
    } catch (error) {
      toast.error("Error al guardar", {
        id: loadingToast,
        description: error.message || "No se pudo conectar con la base de datos.",
      });
      // Fallback local si falla BD (opcional, podrías solo mostrar error)
      // setLibros((prev) => [...prev, { ...formData, stock_disponible: formData.stock_total, id: Date.now() }]);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Cabecera de la sección con el botón grande para añadir */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BookOpen className="text-blue-700" size={32} aria-hidden="true" />
            Inventario de Libros
          </h2>
          <p className="text-gray-600 text-lg mt-1">
            Gestiona los libros disponibles en la biblioteca.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-4">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <Input
                type="text"
                placeholder="Buscar por título, autor o ISBN..."
                className="pl-10 w-full"
                value={searchTerm}
                onChange={handleSearch}
                aria-label="Buscar libros"
              />
            </div>

            <select 
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filtroStock}
              onChange={(e) => setFiltroStock(e.target.value)}
              aria-label="Filtrar por estado de stock"
            >
              <option value="Todos">Todos los libros</option>
              <option value="Disponible">Solo Disponibles</option>
              <option value="Stock Crítico">Stock Crítico ⚠️</option>
              <option value="Agotado">Agotados ❌</option>
            </select>
          </div>
          
          {/* Botón de gran tamaño para accesibilidad motriz */}
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto shadow-md"
            aria-haspopup="dialog"
          >
            <PlusCircle className="mr-2" size={24} aria-hidden="true" />
            Agregar Libro
          </Button>
        </div>
      </div>

      {/* Vista en Tabla (Desktop) y Cards (Mobile) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Vista Mobile (Cards) */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rows={5} />
            </div>
          ) : librosFiltrados.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No hay libros registrados con los filtros seleccionados.
            </div>
          ) : (
            librosFiltrados.map((libro) => (
              <div key={libro.id} className="p-4 flex flex-col gap-3 hover:bg-gray-50 active:bg-gray-100 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-900 text-lg leading-tight">{libro.titulo}</span>
                    <span className="text-sm text-gray-500">{libro.autor || "-"}</span>
                  </div>
                  {(() => {
                    const pct = libro.porcentaje_disponible;
                    let label = "Disp.";
                    let style = "bg-green-100 text-green-800";
                    let Icon = CheckCircle2;

                    if (pct === 0) {
                      label = "Agotado";
                      style = "bg-red-100 text-red-800";
                      Icon = XCircle;
                    } else if (pct <= 50) {
                      label = "Crítico";
                      style = "bg-yellow-100 text-yellow-800";
                      Icon = AlertTriangle;
                    }

                    return (
                      <span className={`py-1 px-2 rounded-lg text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 shrink-0 ${style}`}>
                        <Icon size={12} />
                        {label}
                      </span>
                    );
                  })()}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1 w-full">
                    <div className="flex justify-between text-xs font-medium text-gray-600">
                      <span>{libro.stock_disponible} / {libro.stock_total}</span>
                      <span>{libro.porcentaje_disponible}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className={`h-1.5 rounded-full transition-all duration-500 ${
                          libro.porcentaje_disponible > 50 ? 'bg-green-500' :
                          libro.porcentaje_disponible >= 20 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${libro.porcentaje_disponible}%` }}
                      />
                    </div>
                  </div>
                  
                  {libro.stock_en_reparacion > 0 && (
                    <div className="flex items-center gap-1 text-[10px] font-bold text-orange-700 bg-orange-100 px-2 py-1 rounded-md shrink-0">
                      <Wrench size={12} />
                      {libro.stock_en_reparacion} taller
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-2">
                  <Button
                    variant="outline"
                    className="flex-1 min-h-[44px] border-blue-200 text-blue-700 font-bold active:scale-95"
                    onClick={() => setDetalleModal({ isOpen: true, libro })}
                  >
                    <Eye size={18} className="mr-2" /> Detalle
                  </Button>
                  
                  {libro.stock_en_reparacion > 0 && (
                    <Button
                      variant="outline"
                      className="flex-1 min-h-[44px] border-orange-200 text-orange-700 font-bold active:scale-95"
                      onClick={() => setMantencionModal({ isOpen: true, libro, cantidadALiberar: libro.stock_en_reparacion })}
                    >
                      <Wrench size={18} className="mr-2" /> Reparado
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Vista Desktop (Table) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-lg">
            <thead className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold">Libro</th>
                <th scope="col" className="px-6 py-4 font-bold">Estado</th>
                <th scope="col" className="px-6 py-4 font-bold">En Mantención</th>
                <th scope="col" className="px-6 py-4 font-bold">Disponibilidad</th>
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
              ) : librosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No hay libros registrados con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                librosFiltrados.map((libro) => (
                  <tr key={libro.id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{libro.titulo}</span>
                        <span className="text-sm text-gray-500">{libro.autor || "-"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {(() => {
                        const pct = libro.porcentaje_disponible;
                        let label = "Disponible";
                        let style = "bg-green-100 text-green-800";
                        let Icon = CheckCircle2;

                        if (pct === 0) {
                          label = "Agotado";
                          style = "bg-red-100 text-red-800";
                          Icon = XCircle;
                        } else if (pct <= 50) {
                          label = "Stock Crítico";
                          style = "bg-yellow-100 text-yellow-800";
                          Icon = AlertTriangle;
                        }

                        return (
                          <span className={`py-1 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1 ${style}`}>
                            <Icon size={12} />
                            {label}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4">
                      {libro.stock_en_reparacion > 0 ? (
                        <div className="flex items-center gap-2 text-orange-700 font-bold bg-orange-100 px-3 py-1 rounded-lg w-fit">
                          <AlertTriangle size={16} />
                          {libro.stock_en_reparacion} {libro.stock_en_reparacion === 1 ? 'unidad' : 'unidades'}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-xs font-medium text-gray-600">
                          <div className="flex items-center gap-1 group relative">
                            <span>{libro.stock_disponible} de {libro.stock_total} unidades</span>
                            <Info size={14} className="text-blue-500 cursor-help" />
                            {/* Tooltip simple nativo CSS/Tailwind */}
                            <div className="invisible group-hover:visible absolute bottom-full left-0 mb-2 w-64 p-2 bg-gray-900 text-white text-[10px] rounded shadow-xl z-50 leading-tight">
                              Stock disponible = Total ({libro.stock_total}) - Prestados ({libro.cantidad_prestados || 0}) - En Mantención ({libro.stock_en_reparacion || 0})
                            </div>
                          </div>
                          <span>{libro.porcentaje_disponible}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-500 ${
                              libro.porcentaje_disponible > 50 ? 'bg-green-500' :
                              libro.porcentaje_disponible >= 20 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${libro.porcentaje_disponible}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2 min-w-[100px]">
                        <div className="w-10 h-10 flex items-center justify-center">
                          {libro.stock_en_reparacion > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setMantencionModal({ isOpen: true, libro, cantidadALiberar: libro.stock_en_reparacion })}
                              className="text-orange-600 hover:text-orange-800 hover:bg-orange-100 rounded-full h-10 w-10 p-0"
                              title="Finalizar reparación"
                            >
                              <Wrench size={20} />
                            </Button>
                          )}
                        </div>
                        <div className="w-10 h-10 flex items-center justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDetalleModal({ isOpen: true, libro })}
                            className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full h-10 w-10 p-0"
                            title="Ver detalle"
                          >
                            <Eye size={20} />
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal accesible para agregar libro */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Registrar Nuevo Libro"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="titulo" className="font-bold text-gray-700 text-lg">
              Título del Libro
            </label>
            <Input 
              id="titulo"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              required 
              placeholder="Ej. Papelucho"
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label htmlFor="autor" className="font-bold text-gray-700 text-lg">
              Autor
            </label>
            <Input 
              id="autor"
              value={formData.autor}
              onChange={(e) => setFormData({ ...formData, autor: e.target.value })}
              required 
              placeholder="Ej. Marcela Paz"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="isbn" className="font-bold text-gray-700 text-lg">
                ISBN
              </label>
              <Input 
                id="isbn"
                inputMode="numeric"
                value={formData.isbn}
                onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                placeholder="Ej. 9788424115005"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ubicacion" className="font-bold text-gray-700 text-lg">
                Ubicación
              </label>
              <Input 
                id="ubicacion"
                value={formData.ubicacion}
                onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                placeholder="Ej. Estante A-1"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="stock_total" className="font-bold text-gray-700 text-lg">
              Cantidad (Stock Total)
            </label>
            <Input 
              id="stock_total"
              type="number"
              inputMode="numeric"
              min="1"
              value={formData.stock_total}
              onChange={(e) => setFormData({ ...formData, stock_total: parseInt(e.target.value) || 1 })}
              required 
            />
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
              Guardar Libro
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal para finalizar mantención */}
      <Modal
        isOpen={mantencionModal.isOpen}
        onClose={() => setMantencionModal({ ...mantencionModal, isOpen: false })}
        title="Finalizar Reparación"
        showCloseButton={false}
      >
        {mantencionModal.libro && (
          <form onSubmit={handleFinalizarMantencion} className="flex flex-col gap-5">
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
              <h3 className="text-xl font-bold text-orange-900">{mantencionModal.libro.titulo}</h3>
              <p className="text-orange-700 font-medium">Ejemplares en taller: <span className="font-black">{mantencionModal.libro.stock_en_reparacion}</span></p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="cantidadALiberar" className="font-bold text-gray-700 text-lg">
                ¿Cuántos ejemplares están listos para volver a estantería?
              </label>
              <Input
                id="cantidadALiberar"
                type="number"
                inputMode="numeric"
                min="1"
                max={mantencionModal.libro.stock_en_reparacion}
                value={mantencionModal.cantidadALiberar}
                onChange={(e) => setMantencionModal({ ...mantencionModal, cantidadALiberar: parseInt(e.target.value) || 0 })}
                required
              />
              <p className="text-sm text-gray-500">
                Esta cantidad se restará de 'En Mantención' y se sumará a 'Disponible'.
              </p>
            </div>

            <div className="flex gap-4 mt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setMantencionModal({ ...mantencionModal, isOpen: false })}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold"
                disabled={mantencionModal.cantidadALiberar <= 0 || mantencionModal.cantidadALiberar > mantencionModal.libro.stock_en_reparacion}
              >
                Confirmar Alta
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal de Detalle de Libro */}
      <Modal
        isOpen={detalleModal.isOpen}
        onClose={() => setDetalleModal({ isOpen: false, libro: null })}
        title="Detalle del Libro"
        showCloseButton={false}
      >
        {detalleModal.libro && (
          <div className="flex flex-col gap-6">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <h3 className="text-xl font-bold text-blue-900">{detalleModal.libro.titulo}</h3>
              <p className="text-blue-700 font-medium">{detalleModal.libro.autor}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 p-3 bg-gray-50 rounded-md border border-gray-200">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">ISBN</span>
                <span className="text-gray-900 font-medium">{detalleModal.libro.isbn || "N/A"}</span>
              </div>
              <div className="flex flex-col gap-1 p-3 bg-gray-50 rounded-md border border-gray-200">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ubicación</span>
                <span className="text-gray-900 font-medium">{detalleModal.libro.ubicacion || "No asignada"}</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border-2 border-gray-100 flex items-start gap-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <Info className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-gray-700 leading-tight">
                  <span className="font-bold text-blue-800">Resumen de uso:</span><br />
                  Actualmente este libro ha sido prestado <span className="font-bold">{detalleModal.libro.cantidad_prestados}</span> {detalleModal.libro.cantidad_prestados === 1 ? 'vez' : 'veces'} en total.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setDetalleModal({ isOpen: false, libro: null })}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
