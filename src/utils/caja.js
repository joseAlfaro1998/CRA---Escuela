const CAJA_META_PREFIX = "__CRA_CAJA__";

export function serializeCajaDetalle({ nombre = "", curso = "", detalle = "", insumo_nombre = "" } = {}) {
  const cleanNombre = String(nombre ?? "").trim();
  const cleanCurso = String(curso ?? "").trim();
  const cleanDetalle = String(detalle ?? "").trim();
  const cleanInsumoNombre = String(insumo_nombre ?? "").trim();

  if (!cleanNombre && !cleanCurso && !cleanInsumoNombre) {
    return cleanDetalle;
  }

  return `${CAJA_META_PREFIX}${JSON.stringify({
    nombre: cleanNombre,
    curso: cleanCurso,
    detalle: cleanDetalle,
    insumo_nombre: cleanInsumoNombre,
  })}`;
}

export function parseCajaDetalle(rawDetalle) {
  const raw = String(rawDetalle ?? "").trim();

  if (!raw) {
    return { nombre: "", curso: "", detalle: "", insumo_nombre: "", raw: "" };
  }

  if (!raw.startsWith(CAJA_META_PREFIX)) {
    return { nombre: "", curso: "", detalle: raw, insumo_nombre: "", raw };
  }

  try {
    const parsed = JSON.parse(raw.slice(CAJA_META_PREFIX.length));
    return {
      nombre: String(parsed?.nombre ?? "").trim(),
      curso: String(parsed?.curso ?? "").trim(),
      detalle: String(parsed?.detalle ?? "").trim(),
      insumo_nombre: String(parsed?.insumo_nombre ?? "").trim(),
      raw,
    };
  } catch {
    return { nombre: "", curso: "", detalle: raw, insumo_nombre: "", raw };
  }
}
