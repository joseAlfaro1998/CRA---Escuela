import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const supabase = await createClient();

    // 1. Verificación de Seguridad: Asegurar que quien llama a esta API sea Admin
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { data: perfil } = await supabase
      .from('perfiles')
      .select('rol')
      .eq('id', user.id)
      .single();

    if (perfil?.rol !== 'admin') {
      return NextResponse.json({ error: "Privilegios insuficientes" }, { status: 403 });
    }

    // 2. Obtener libros que necesitan enriquecimiento
    // Buscamos libros que tengan ISBN válido pero que les falte descripción o portada
    const { data: libros, error: dbError } = await supabase
      .from('libros')
      .select('id, isbn')
      .not('isbn', 'is', null)
      .neq('isbn', '')
      .or('descripcion.is.null,descripcion.eq."",portada_url.is.null,portada_url.eq.""');

    if (dbError) {
      console.error("Error obteniendo libros a sincronizar:", dbError);
      return NextResponse.json({ error: "Error de base de datos" }, { status: 500 });
    }

    if (!libros || libros.length === 0) {
      return NextResponse.json({ 
        mensaje: "No hay libros pendientes de sincronización.",
        estadisticas: { procesados: 0, exitososGoogle: 0, exitososOpenLibrary: 0, fallidos: 0 }
      });
    }

    let stats = { procesados: 0, exitososGoogle: 0, exitososOpenLibrary: 0, fallidos: 0 };
    const googleApiKey = process.env.NEXT_PUBLIC_GOOGLE_BOOKS_API_KEY;

    // 3. Procesamiento en Lote (Batch) con retraso para respetar Rate Limits
    for (const libro of libros) {
      stats.procesados++;
      const cleanIsbn = libro.isbn.replace(/[^0-9Xx]/g, "").toUpperCase();
      let metadata = null;
      let fuente = null;

      try {
        // INSTANCIA 1: Google Books API
        if (googleApiKey) {
          const googleRes = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${cleanIsbn}&key=${googleApiKey}`);
          if (googleRes.ok) {
            const googleData = await googleRes.json();
            if (googleData.totalItems > 0 && googleData.items[0]?.volumeInfo) {
              const info = googleData.items[0].volumeInfo;
              if (info.description || info.imageLinks?.thumbnail) {
                metadata = {
                  descripcion: info.description || null,
                  portada_url: info.imageLinks?.thumbnail ? info.imageLinks.thumbnail.replace('http://', 'https://') : null,
                  paginas: info.pageCount || null,
                  anio_publicacion: info.publishedDate || null
                };
                fuente = 'google';
              }
            }
          }
        }

        // INSTANCIA 2: Open Library (Fallback)
        if (!metadata) {
          const olRes = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${cleanIsbn}&jscmd=data&format=json`);
          if (olRes.ok) {
            const olData = await olRes.json();
            const bookKey = `ISBN:${cleanIsbn}`;
            if (olData && olData[bookKey]) {
              const info = olData[bookKey];
              metadata = {
                descripcion: info.excerpts?.[0]?.text || info.notes || null,
                portada_url: info.cover?.medium || null,
                paginas: info.number_of_pages || null,
                anio_publicacion: info.publish_date || null
              };
              fuente = 'openlibrary';
            }
          }
        }

        // INSTANCIA 3: Actualizar Supabase si encontramos datos
        if (metadata && (metadata.descripcion || metadata.portada_url)) {
          const { error: updateError } = await supabase
            .from('libros')
            .update(metadata)
            .eq('id', libro.id);

          if (!updateError) {
            if (fuente === 'google') stats.exitososGoogle++;
            if (fuente === 'openlibrary') stats.exitososOpenLibrary++;
          } else {
            console.error(`Error actualizando libro ${libro.id}:`, updateError);
            stats.fallidos++;
          }
        } else {
          // No se encontró info en ninguna API
          stats.fallidos++;
        }

      } catch (err) {
        console.error(`Excepción procesando ISBN ${cleanIsbn}:`, err);
        stats.fallidos++;
      }

      // Delay de 500ms para no saturar las APIs (Rate Limiting)
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Opcional: Registrar en bitácora el proceso masivo
    await supabase.from("bitacora").insert({
      actor_id: user.id,
      accion: "sincronizacion_masiva_api",
      entidad: "libros",
      detalle: stats
    });

    return NextResponse.json({ 
      mensaje: "Sincronización completada",
      estadisticas: stats 
    });

  } catch (error) {
    console.error("Error crítico en ruta de sincronización:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}