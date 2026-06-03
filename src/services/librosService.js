import { createClient } from "@/utils/supabase/client";

// INTENCIÓN: Abstraer las consultas a Supabase en una capa de servicio.
// POR QUÉ: Aislar la lógica de datos de los componentes React hace el código más 
// limpio y fácil de testear. Ahora utiliza el cliente compatible con SSR.

const clientSupabase = createClient();

async function safeLogBitacora(payload) {
  try {
    const { data } = await clientSupabase.auth.getUser();
    const actorId = data?.user?.id ?? null;

    const full = {
      actor_id: actorId,
      accion: payload.accion ?? null,
      entidad: payload.entidad ?? null,
      entidad_id: payload.entidad_id ?? null,
      motivo: payload.motivo ?? null,
      detalle: payload.detalle ?? null,
    };

    const { error: fullError } = await clientSupabase.from("bitacora").insert(full);
    if (!fullError) return;

    const msg = String(fullError?.message ?? "");
    const missingMotivo = msg.includes('column "motivo"') || msg.includes("motivo");
    const missingDetalle = msg.includes('column "detalle"') || msg.includes("detalle");

    if (missingMotivo || missingDetalle) {
      const accionConMotivo =
        payload.motivo && String(payload.motivo).trim()
          ? `${String(payload.accion ?? "")} (Motivo: ${String(payload.motivo).trim()})`
          : String(payload.accion ?? "");

      await clientSupabase.from("bitacora").insert({
        actor_id: actorId,
        accion: accionConMotivo,
        entidad: payload.entidad ?? null,
        entidad_id: payload.entidad_id ?? null,
      });
    }
  } catch {
    return;
  }
}

export const librosService = {
  /**
   * Obtiene la sesión actual de forma asíncrona.
   */
  async obtenerSesionActual() {
    return await clientSupabase.auth.getSession();
  },

  /**
   * Obtiene la lista de todos los libros utilizando la vista 'vista_libros'.
   * Permite pasar un cliente de supabase específico (ej: para Server Components).
   */
  async obtenerLibros(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    
    // INTENCIÓN: Consultar la nueva vista 'vista_libros' creada en la base de datos.
    // POR QUÉ: Aunque se mencionó como RPC, la estructura SQL muestra que es una VISTA (VIEW).
    // Las vistas se consultan con .from() y no con .rpc().
    const { data, error } = await supabase
      .from('vista_libros')
      .select('*')
      .order('titulo', { ascending: true });

    if (error) {
      console.error("Error obteniendo libros desde la vista vista_libros:", error);
      throw new Error(error.message);
    }

    // INTENCIÓN: Mapear nombres de columnas calculadas para compatibilidad con el frontend.
    // POR QUÉ: La vista usa 'total_prestados', pero el frontend espera 'cantidad_prestados'.
    return data?.map(libro => ({
      ...libro,
      cantidad_prestados: libro.total_prestados // Mapeo para no romper componentes existentes
    }));
  },

  /**
   * Agrega un nuevo libro al inventario usando la función RPC agregar_libro.
   */
  async agregarLibro(libro) {
    const { error } = await clientSupabase.rpc('agregar_libro', {
      p_isbn: libro.isbn,
      p_titulo: libro.titulo,
      p_autor: libro.autor,
      p_materia: libro.materia || null,
      p_editorial: libro.editorial || null,
      p_ubicacion: libro.ubicacion,
      p_stock_total: parseInt(libro.stock_total)
    });

    if (error) {
      console.error("Error agregando libro:", error);
      throw new Error(error.message);
    }
    await safeLogBitacora({
      accion: "crear_libro",
      entidad: "libros",
      entidad_id: null,
      detalle: {
        isbn: libro?.isbn ?? null,
        titulo: libro?.titulo ?? null,
        autor: libro?.autor ?? null,
      },
    });
    return true;
  },

  /**
   * Obtiene los libros más pedidos desde la vista 'vista_libros_populares'.
   */
  async obtenerLibrosPopulares(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("vista_libros_populares")
      .select("*")
      .limit(5);

    if (error) {
      console.error("Error obteniendo libros populares:", error);
      throw new Error(error.message);
    }
    return data;
  },

  /**
   * Obtiene el resumen del inventario para los KPIs del dashboard.
   */
  async obtenerResumenInventario(customSupabase) {
    const supabase = customSupabase || clientSupabase;
    const { data, error } = await supabase
      .from("vista_inventario_detallado")
      .select("stock_total, stock_disponible, stock_en_reparacion");

    if (error) {
      console.error("Error obteniendo resumen de inventario:", error);
      throw new Error(error.message);
    }

    // Calcular totales agregados
    const resumen = data.reduce((acc, curr) => ({
      total_ejemplares: acc.total_ejemplares + (curr.stock_total || 0),
      disponibles_ahora: acc.disponibles_ahora + (curr.stock_disponible || 0),
      en_taller: acc.en_taller + (curr.stock_en_reparacion || 0)
    }), { total_ejemplares: 0, disponibles_ahora: 0, en_taller: 0 });

    return resumen;
  },

  /**
   * Finaliza la mantención de una cantidad de ejemplares de un libro.
   * Llama a la función RPC 'finalizar_mantencion_libro'.
   */
  async finalizarMantencionLibro(libroId, cantidadALiberar) {
    const { error } = await clientSupabase.rpc('finalizar_mantencion_libro', {
      p_libro_id: libroId,
      p_cantidad_a_liberar: parseInt(cantidadALiberar)
    });

    if (error) {
      console.error("Error finalizando mantención:", error);
      throw new Error(error.message || "Error al procesar el alta de mantención");
    }
    return true;
  },

  /**
   * Da de baja una cantidad específica de ejemplares de un libro desde el taller.
   * Llama a la función RPC 'dar_de_baja_libro_daniado'.
   */
  async darDeBajaLibro(libroId, cantidad, motivo) {
    const { error } = await clientSupabase.rpc('dar_de_baja_libro_daniado', {
      p_libro_id: libroId,
      p_cantidad_a_eliminar: parseInt(cantidad),
      p_motivo: motivo
    });

    if (error) {
      console.error("Error dando de baja libro:", error);
      throw new Error(error.message || "Error al procesar la baja del libro.");
    }
    await safeLogBitacora({
      accion: "baja_libro",
      entidad: "libros",
      entidad_id: libroId,
      motivo,
      detalle: { cantidad: parseInt(cantidad) },
    });
    return true;
  },

  async editarLibro(libro) {
    const libroId = libro?.id;
    if (!libroId) {
      throw new Error("Datos incompletos.");
    }

    const titulo = String(libro?.titulo ?? "").trim();
    const autor = String(libro?.autor ?? "").trim();
    const isbn = String(libro?.isbn ?? "").trim();
    const materia = String(libro?.materia ?? "").trim();
    const editorial = String(libro?.editorial ?? "").trim();
    const ubicacion = String(libro?.ubicacion ?? "").trim();
    const stockTotal = parseInt(libro?.stock_total);
    const cantidadPrestados = parseInt(libro?.cantidad_prestados) || 0;
    const stockEnReparacion = parseInt(libro?.stock_en_reparacion) || 0;
    const minStock = cantidadPrestados + stockEnReparacion;

    if (!titulo) {
      throw new Error("El título es obligatorio.");
    }
    if (!autor) {
      throw new Error("El autor es obligatorio.");
    }
    if (!Number.isFinite(stockTotal) || stockTotal < 0) {
      throw new Error("El stock total debe ser un número válido.");
    }
    if (stockTotal < minStock) {
      throw new Error(
        `El stock total no puede ser menor que lo ya comprometido (prestados + mantención = ${minStock}).`
      );
    }

    if (isbn) {
      const { data: existentes, error: isbnError } = await clientSupabase
        .from("libros")
        .select("id")
        .eq("isbn", isbn)
        .neq("id", libroId)
        .limit(1);

      if (isbnError) {
        throw new Error(isbnError.message);
      }
      if (Array.isArray(existentes) && existentes.length > 0) {
        throw new Error("Ya existe otro libro con ese ISBN.");
      }
    }

    const { error: rpcError } = await clientSupabase.rpc("editar_libro", {
      p_id: libroId,
      p_isbn: isbn,
      p_titulo: titulo,
      p_autor: autor,
      p_materia: materia || null,
      p_editorial: editorial || null,
      p_ubicacion: ubicacion,
      p_stock_total: stockTotal,
    });

    if (!rpcError) {
      await safeLogBitacora({
        accion: "editar_libro",
        entidad: "libros",
        entidad_id: libroId,
        detalle: {
          titulo,
          autor,
          isbn: isbn || null,
          ubicacion: ubicacion || null,
          stock_total: stockTotal,
        },
      });
      return true;
    }

    const rpcMsg = String(rpcError?.message ?? "");
    const isMissingFunction =
      rpcMsg.includes("function editar_libro") ||
      rpcMsg.includes("Could not find the function");

    if (!isMissingFunction) {
      throw new Error(rpcMsg);
    }

    const stockDisponible = stockTotal - minStock;
    const { error: updateError } = await clientSupabase
      .from("libros")
      .update({
        titulo,
        autor,
        isbn: isbn || null,
        materia: materia || null,
        editorial: editorial || null,
        ubicacion: ubicacion || null,
        stock_total: stockTotal,
        stock_disponible: stockDisponible,
      })
      .eq("id", libroId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    await safeLogBitacora({
      accion: "editar_libro",
      entidad: "libros",
      entidad_id: libroId,
      detalle: {
        titulo,
        autor,
        isbn: isbn || null,
        ubicacion: ubicacion || null,
        stock_total: stockTotal,
      },
    });

    return true;
  },
};
