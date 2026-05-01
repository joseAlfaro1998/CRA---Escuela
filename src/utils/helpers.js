/**
 * Formatea un RUT chileno en tiempo real (XX.XXX.XXX-X).
 * Limita a 12 caracteres y permite solo números y 'K'.
 */
export const formatRut = (value) => {
  // 1. Limpiar el valor de todo lo que no sea número o K
  let cleanValue = value.replace(/[^0-9kK]/g, "").toUpperCase();

  // 2. Limitar a un máximo de 9 caracteres de RUT (8 números + 1 DV)
  cleanValue = cleanValue.slice(0, 9);

  if (cleanValue.length <= 1) return cleanValue;

  // 3. Extraer DV y Cuerpo
  const dv = cleanValue.slice(-1);
  const body = cleanValue.slice(0, -1);

  // 4. Formatear cuerpo con puntos
  let bodyFormated = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  // 5. Unir con guion
  return `${bodyFormated}-${dv}`;
};

/**
 * Valida un RUT chileno (formato: 12345678-9 o 12.345.678-9).
 * Retorna true si es válido, false en caso contrario.
 */
export const validarRut = (rut) => {
  if (!rut || typeof rut !== 'string') return false;

  const cleanRut = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (cleanRut.length < 2) return false;

  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1);

  let sum = 0;
  let multiplier = 2;

  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i], 10) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedDv = 11 - (sum % 11);
  let calculatedDv = expectedDv === 11 ? '0' : expectedDv === 10 ? 'K' : expectedDv.toString();

  return dv === calculatedDv;
};

/**
 * Normaliza un string quitando tildes y convirtiéndolo a minúsculas.
 * Ideal para búsquedas insensibles a acentos y mayúsculas.
 */
export const normalizeString = (str) => {
  if (!str) return '';
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
};

/**
 * Capitaliza la primera letra de un string y el resto en minúsculas.
 * Útil para normalizar datos antes de enviarlos a la BD (ej. 'ESTUDIANTE' -> 'Estudiante').
 */
export const capitalizeFirstLetter = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};
