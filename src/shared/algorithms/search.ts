// src/shared/algorithms/search.ts

/**
 * Quita tildes, pasa a minúsculas y quita espacios extra
 * para que "pabellon" encuentre "Pabellón criollo".
 */
export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Búsqueda por texto mientras el usuario escribe.
 * Devuelve las recetas que coinciden y cuánto tiempo tardó en ms.
 */
export function buscarPorTexto<T>(
  lista: readonly T[],
  consulta: string,
  obtenerTexto: (item: T) => string
): { resultados: T[]; duracionMs: number } {
  const inicio = performance.now();
  const q = normalizarTexto(consulta);

  const resultados = q
    ? lista.filter((item) => normalizarTexto(obtenerTexto(item)).includes(q))
    : lista.slice();

  const duracionMs = performance.now() - inicio;
  return { resultados, duracionMs };
}

/**
 * Búsqueda binaria por prefijo (O(log n) para encontrar el inicio).
 * Requiere que la lista ya esté ordenada alfabéticamente.
 */
export function buscarPorPrefijoBinario<T>(
  listaOrdenada: readonly T[],
  prefijo: string,
  obtenerTexto: (item: T) => string
): T[] {
  const p = normalizarTexto(prefijo);
  if (!p) return listaOrdenada.slice();

  let izq = 0;
  let der = listaOrdenada.length;

  while (izq < der) {
    const medio = Math.floor((izq + der) / 2);
    if (normalizarTexto(obtenerTexto(listaOrdenada[medio])) < p) {
      izq = medio + 1;
    } else {
      der = medio;
    }
  }

  const resultados: T[] = [];
  for (let i = izq; i < listaOrdenada.length; i++) {
    if (normalizarTexto(obtenerTexto(listaOrdenada[i])).startsWith(p)) {
      resultados.push(listaOrdenada[i]);
    } else {
      break;
    }
  }

  return resultados;
}