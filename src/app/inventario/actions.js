'use server';

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function agregarLibroAction(libro) {
  const supabase = await createClient();

  const { error } = await supabase.rpc('agregar_libro', {
    p_isbn: libro.isbn,
    p_titulo: libro.titulo,
    p_autor: libro.autor,
    p_ubicacion: libro.ubicacion,
    p_stock_total: parseInt(libro.stock_total)
  });

  if (error) {
    throw new Error(error.message || "Error al agregar el libro.");
  }

  // Log bitacora
  const { data: userData } = await supabase.auth.getUser();
  const actorId = userData?.user?.id ?? null;
  
  if (actorId) {
    await supabase.from("bitacora").insert({
      actor_id: actorId,
      accion: "crear_libro",
      entidad: "libros",
      entidad_id: null,
      detalle: {
        isbn: libro?.isbn ?? null,
        titulo: libro?.titulo ?? null,
        autor: libro?.autor ?? null,
      }
    });
  }

  revalidatePath('/inventario');
  revalidatePath('/dashboard');
  return { success: true };
}

export async function buscarLibroPorIsbnAction(isbn) {
  try {
    const apiUrl = process.env.OPEN_LIBRARY_API_URL;
    if (!apiUrl) throw new Error("API URL no configurada");

    // Formato de Open Library: https://openlibrary.org/api/books?bibkeys=ISBN:X&format=json&jscmd=data
    const response = await fetch(`${apiUrl}?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);
    if (!response.ok) {
      throw new Error("Error al consultar la API externa");
    }

    const data = await response.json();
    const key = `ISBN:${isbn}`;

    if (data && data[key]) {
      const bookData = data[key];
      const titulo = bookData.title || "";
      const autores = bookData.authors ? bookData.authors.map(a => a.name).join(", ") : "";

      return {
        exito: true,
        titulo,
        autor: autores
      };
    } else {
      return {
        exito: false,
        mensaje: "Libro no encontrado en la base de datos externa"
      };
    }
  } catch (error) {
    console.error("Error buscando ISBN:", error);
    return {
      exito: false,
      mensaje: "Error de conexión con el servicio de búsqueda"
    };
  }
}