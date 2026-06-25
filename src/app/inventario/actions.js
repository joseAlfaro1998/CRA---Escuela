'use server';

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function agregarLibroAction(libro) {
  const supabase = await createClient();

  const stockTotal = parseInt(libro.stock_total);

  const fullPayload = {
    p_isbn: libro.isbn,
    p_titulo: libro.titulo,
    p_autor: libro.autor,
    p_materia: libro.materia || null,
    p_editorial: libro.editorial || null,
    p_ubicacion: libro.ubicacion,
    p_stock_total: stockTotal,
  };

  const legacyPayload = {
    p_isbn: libro.isbn,
    p_titulo: libro.titulo,
    p_autor: libro.autor,
    p_ubicacion: libro.ubicacion,
    p_stock_total: stockTotal,
  };

  const isMissingFunctionError = (msg) => {
    const m = String(msg ?? "");
    return (
      m.includes("Could not find the function") ||
      m.includes("schema cache") ||
      m.includes("function agregar_libro")
    );
  };

  const normalizeDbError = (msg) => {
    const m = String(msg ?? "");
    if (m.toLowerCase().includes("duplicate") && m.toLowerCase().includes("isbn")) {
      return "Ya existe un libro con ese ISBN.";
    }
    return m || "Error al agregar el libro.";
  };

  const { error: rpcErrorFull } = await supabase.rpc("agregar_libro", fullPayload);
  if (rpcErrorFull) {
    const msg = String(rpcErrorFull.message ?? "");
    if (!isMissingFunctionError(msg)) {
      throw new Error(normalizeDbError(msg));
    }

    const { error: rpcErrorLegacy } = await supabase.rpc("agregar_libro", legacyPayload);
    if (rpcErrorLegacy) {
      const legacyMsg = String(rpcErrorLegacy.message ?? "");
      if (!isMissingFunctionError(legacyMsg)) {
        throw new Error(normalizeDbError(legacyMsg));
      }

      const insertPayload = {
        isbn: libro.isbn,
        titulo: libro.titulo,
        autor: libro.autor,
        materia: libro.materia || null,
        editorial: libro.editorial || null,
        ubicacion: libro.ubicacion,
        stock_total: stockTotal,
        stock_disponible: stockTotal,
      };

      const { error: insertError } = await supabase.from("libros").insert(insertPayload);
      if (insertError) {
        throw new Error(normalizeDbError(insertError.message));
      }
    }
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
    const clean = String(isbn ?? "").replace(/[^0-9Xx]/g, "").toUpperCase();
    if (!clean) {
      return { exito: false, mensaje: "ISBN inválido." };
    }

    let hadServiceIssue = false;

    const fetchWithTimeout = async (url, timeoutMs) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        return await fetch(url, {
          signal: controller.signal,
          headers: {
            accept: "application/json",
            "user-agent": "CRA-Escuela/1.0 (ISBN lookup)",
          },
        });
      } finally {
        clearTimeout(timer);
      }
    };

    // Reducido a 3500ms como se solicitó para no bloquear la UI de creación
    const timeoutMs = parseInt(process.env.BOOK_LOOKUP_TIMEOUT_MS || "3500", 10); 

    const safeFetchJson = async (url) => {
      try {
        const res = await fetchWithTimeout(url, timeoutMs);
        if (!res.ok) {
          if (res.status >= 500 || res.status === 429) hadServiceIssue = true;
          return null;
        }
        return await res.json();
      } catch (e) {
        hadServiceIssue = true;
        return null;
      }
    };

    const queryOpenLibrary = async (isbnValue) => {
      // Uso de la API pública en lugar de depender de variable de entorno que puede fallar
      const publicApiUrl = "https://openlibrary.org/api/books";
      
      const data = await safeFetchJson(`${publicApiUrl}?bibkeys=ISBN:${isbnValue}&format=json&jscmd=data`);
      const key = `ISBN:${isbnValue}`;
      if (data && data[key]) {
        const bookData = data[key];
        const titulo = bookData.title || "";
        const autores = bookData.authors ? bookData.authors.map((a) => a.name).join(", ") : "";
        if (titulo || autores) return { titulo, autor: autores, fuente: "open_library" };
      }

      // Fallback a Search API de Open Library
      const searchData = await safeFetchJson(`https://openlibrary.org/search.json?isbn=${encodeURIComponent(isbnValue)}`);
      const doc = searchData?.docs?.[0];
      if (!doc) return null;
      const titulo = doc.title || "";
      const autores = Array.isArray(doc.author_name) ? doc.author_name.join(", ") : "";
      if (!titulo && !autores) return null;
      return { titulo, autor: autores, fuente: "open_library" };
    };

    const computeIsbn10 = (isbn13) => {
      const v = String(isbn13 ?? "").replace(/[^0-9]/g, "");
      if (v.length !== 13) return "";
      if (!v.startsWith("978")) return "";
      const core9 = v.slice(3, 12);
      let sum = 0;
      for (let i = 0; i < 9; i += 1) sum += (10 - i) * parseInt(core9[i], 10);
      const mod = sum % 11;
      const check = (11 - mod) % 11;
      const dv = check === 10 ? "X" : String(check);
      return `${core9}${dv}`;
    };

    const tryIsbns = [];
    tryIsbns.push(clean);
    if (clean.length === 12) tryIsbns.push(`0${clean}`);
    if (clean.length >= 13 && (clean.startsWith("978") || clean.startsWith("979"))) tryIsbns.push(clean.slice(0, 13));
    const as13 = tryIsbns.find((v) => v.length === 13) || "";
    const isbn10 = computeIsbn10(as13);
    if (isbn10) tryIsbns.push(isbn10);

    const unique = Array.from(new Set(tryIsbns.filter(Boolean)));

    const queryGoogleBooks = async (isbnValue) => {
      // Intentar sin API key si no está configurada (Google Books permite algunas requests sin key)
      // Buscamos NEXT_PUBLIC_GOOGLE_BOOKS_API_KEY o GOOGLE_BOOKS_API_KEY, quitando comillas
      const apiKeyRaw = process.env.NEXT_PUBLIC_GOOGLE_BOOKS_API_KEY || process.env.GOOGLE_BOOKS_API_KEY;
      const apiKey = String(apiKeyRaw ?? "").replace(/^"+|"+$/g, "").trim();
      
      let url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbnValue)}`;
      if (apiKey) {
        url += `&key=${encodeURIComponent(apiKey)}`;
      }

      const data = await safeFetchJson(url);
      const item = data?.items?.[0]?.volumeInfo;
      if (!item) return null;
      const titulo = item.title || "";
      const autores = Array.isArray(item.authors) ? item.authors.join(", ") : "";
      if (!titulo && !autores) return null;
      return { titulo, autor: autores, fuente: "google_books" };
    };

    // 1. Prioridad: Buscar primero en Google Books
    for (const candidate of unique) {
      const gb = await queryGoogleBooks(candidate);
      if (gb) return { exito: true, ...gb };
    }

    // 2. Fallback: Buscar en Open Library si Google Books falla o no lo encuentra
    for (const candidate of unique) {
      const ol = await queryOpenLibrary(candidate);
      if (ol) return { exito: true, ...ol };
    }

    if (hadServiceIssue) {
      return {
        exito: false,
        motivo: "service_issue",
        mensaje: "No se pudo conectar con el servicio de búsqueda (o está temporalmente limitado). Intente nuevamente o ingrese los datos manualmente.",
      };
    }

    return {
      exito: false,
      motivo: "not_found",
      mensaje: "No existe en Open Library / búsqueda automática. Ingrese el título y autor manualmente.",
    };
  } catch (error) {
    console.error("Error buscando ISBN:", error);
    return {
      exito: false,
      motivo: "service_issue",
      mensaje: "Error de conexión con el servicio de búsqueda"
    };
  }
}
