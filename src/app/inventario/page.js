"use client";

import { useState, useEffect } from "react";
import { PlusCircle, BookOpen, Search, Eye, AlertTriangle, CheckCircle2, XCircle, Info } from "lucide-react";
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

      {/* Tabla de inventario responsiva y accesible */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-lg">
            <thead className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold">Libro</th>
                <th scope="col" className="px-6 py-4 font-bold">Estado</th>
                <th scope="col" className="px-6 py-4 font-bold">Disponibilidad</th>
                <th scope="col" className="px-6 py-4 font-bold text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="4" className="p-0">
                    <TableSkeleton rows={5} />
                  </td>
                </tr>
              ) : librosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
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
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-xs font-medium text-gray-600">
                          <span>{libro.stock_disponible} de {libro.stock_total} unidades</span>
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
                    <td className="px-6 py-4 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDetalleModal({ isOpen: true, libro })}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full h-10 w-10 p-0"
                        title="Ver detalle"
                      >
                        <Eye size={20} />
                      </Button>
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
              min="1"
              value={formData.stock_total}
              onChange={(e) => setFormData({ ...formData, stock_total: Number(e.target.value) })}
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
