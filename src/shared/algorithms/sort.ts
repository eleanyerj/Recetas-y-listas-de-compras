// src/shared/algorithms/sort.ts

export type Comparator<T> = (a: T, b: T) => number;

/**
 * Bubble Sort (ejemplo resuelto): O(n²). No modifica el arreglo original.
 */
export function bubbleSort<T>(arr: readonly T[], compare: Comparator<T>): T[] {
  const result = arr.slice();
  const n = result.length;

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (compare(result[j], result[j + 1]) > 0) {
        const temp = result[j];
        result[j] = result[j + 1];
        result[j + 1] = temp;
        swapped = true;
      }
    }
    if (!swapped) break;
  }

  return result;
}

/**
 * Mergesort (H4.1): O(n log n) siempre y ESTABLE (los iguales conservan su orden).
 * No modifica el arreglo original.
 */
export function mergeSort<T>(arr: readonly T[], compare: Comparator<T>): T[] {
  if (arr.length <= 1) return arr.slice();

  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid), compare);
  const right = mergeSort(arr.slice(mid), compare);

  return merge(left, right, compare);
}

function merge<T>(left: T[], right: T[], compare: Comparator<T>): T[] {
  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    // <= 0 garantiza estabilidad: si son iguales, toma primero el de la izquierda
    if (compare(left[i], right[j]) <= 0) {
      result.push(left[i++]);
    } else {
      result.push(right[j++]);
    }
  }

  while (i < left.length) result.push(left[i++]);
  while (j < right.length) result.push(right[j++]);

  return result;
}

/**
 * Quicksort (H4.1): O(n log n) promedio.
 * Usa mediana de tres como pivote para NO degradarse con arreglos ya ordenados.
 * No modifica el arreglo original.
 */
export function quickSort<T>(arr: readonly T[], compare: Comparator<T>): T[] {
  const copy = arr.slice();
  quickSortInPlace(copy, 0, copy.length - 1, compare);
  return copy;
}

function quickSortInPlace<T>(
  arr: T[],
  low: number,
  high: number,
  compare: Comparator<T>
): void {
  while (low < high) {
    const pivotIndex = partition(arr, low, high, compare);

    // Recurse en la partición más pequeña para evitar desbordamiento de pila
    if (pivotIndex - low < high - pivotIndex) {
      quickSortInPlace(arr, low, pivotIndex - 1, compare);
      low = pivotIndex + 1;
    } else {
      quickSortInPlace(arr, pivotIndex + 1, high, compare);
      high = pivotIndex - 1;
    }
  }
}

function partition<T>(
  arr: T[],
  low: number,
  high: number,
  compare: Comparator<T>
): number {
  const mid = Math.floor((low + high) / 2);

  // Mediana de tres: coloca el pivote en "high"
  if (compare(arr[mid], arr[low]) < 0) swap(arr, mid, low);
  if (compare(arr[high], arr[low]) < 0) swap(arr, high, low);
  if (compare(arr[mid], arr[high]) < 0) swap(arr, mid, high);

  const pivot = arr[high];
  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (compare(arr[j], pivot) <= 0) {
      i++;
      swap(arr, i, j);
    }
  }

  swap(arr, i + 1, high);
  return i + 1;
}

function swap<T>(arr: T[], i: number, j: number): void {
  const temp = arr[i];
  arr[i] = arr[j];
  arr[j] = temp;
}

/**
 * Búsqueda binaria (H4.2): O(log n).
 * Requiere un arreglo ya ordenado con el mismo comparador.
 */
export function binarySearch<T>(
  sortedArr: readonly T[],
  target: T,
  compare: Comparator<T>
): number {
  let low = 0;
  let high = sortedArr.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const cmp = compare(sortedArr[mid], target);

    if (cmp === 0) return mid;
    if (cmp < 0) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}

// --- Ayudantes para ordenar tus recetas en la interfaz ---
export interface RecetaOrdenable {
  id?: number | string;
  nombre: string;
  tiempo_preparacion?: number;
  porciones?: number;
}

export type CriterioOrden = 'nombre' | 'tiempo' | 'porciones';

export function crearComparadorRecetas(
  criterio: CriterioOrden,
  ascendente = true
): Comparator<RecetaOrdenable> {
  const factor = ascendente ? 1 : -1;

  return (a, b) => {
    let resultado = 0;
    if (criterio === 'nombre') {
      resultado = a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
    } else if (criterio === 'tiempo') {
      resultado = (a.tiempo_preparacion ?? 0) - (b.tiempo_preparacion ?? 0);
    } else if (criterio === 'porciones') {
      resultado = (a.porciones ?? 0) - (b.porciones ?? 0);
    }
    return resultado * factor;
  };
}