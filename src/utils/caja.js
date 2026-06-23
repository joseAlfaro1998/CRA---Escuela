const CAJA_META_PREFIX = "__CRA_CAJA__";

export function serializeCajaDetalle({ nombre = "", curso = "", detalle = "" } = {}) {
  const cleanNombre = String(nombre ?? "").trim();
  const cleanCurso = String(curso ?? "").trim();
  const cleanDetalle = String(detalle ?? "").trim();

  if (!cleanNombre && !cleanCurso) {
    return cleanDetalle;
  }

  return `${CAJA_META_PREFIX}${JSON.stringify({
    nombre: cleanNombre,
    curso: cleanCurso,
    detalle: cleanDetalle,
  })}`;
}

export function parseCajaDetalle(rawDetalle) {
  const raw = String(rawDetalle ?? "").trim();

  if (!raw) {
    return { nombre: "", curso: "", detalle: "", raw: "" };
  }

  if (!raw.startsWith(CAJA_META_PREFIX)) {
    return { nombre: "", curso: "", detalle: raw, raw };
  }

  try {
    const parsed = JSON.parse(raw.slice(CAJA_META_PREFIX.length));
    return {
      nombre: String(parsed?.nombre ?? "").trim(),
      curso: String(parsed?.curso ?? "").trim(),
      detalle: String(parsed?.detalle ?? "").trim(),
      raw,
    };
  } catch {
    return { nombre: "", curso: "", detalle: raw, raw };
  }
}
