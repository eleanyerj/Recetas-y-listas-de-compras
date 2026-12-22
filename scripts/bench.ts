// scripts/bench.ts
import {
  mergeSort,
  quickSort,
  binarySearch,
  crearComparadorRecetas,
  type RecetaOrdenable,
} from '../src/shared/algorithms/sort.js';
import { buscarPorTexto } from '../src/shared/algorithms/search.js';

const tamanos = [100, 1000, 10000];
const nombresBase = [
  'Arepa rellena',
  'Pabellón criollo',
  'Cachapa con queso',
  'Asado negro',
  'Hallaca',
];

function generarRecetas(n: number): RecetaOrdenable[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    nombre: `${nombresBase[i % nombresBase.length]} #${String(i + 1).padStart(5, '0')}`,
    tiempo_preparacion: ((i * 17) % 120) + 10,
    porciones: (i % 8) + 1,
  }));
}

const cmpNombre = crearComparadorRecetas('nombre', true);

console.log('| n | Mergesort (ms) | Quicksort (ms) | Búsqueda texto (ms) | Búsqueda binaria (ms) |');
console.log('|---:|---:|---:|---:|---:|');

for (const n of tamanos) {
  const datos = generarRecetas(n);

  const t1 = performance.now();
  const ordenadoMerge = mergeSort(datos, cmpNombre);
  const mergeMs = performance.now() - t1;

  const t2 = performance.now();
  quickSort(datos, cmpNombre);
  const quickMs = performance.now() - t2;

  const { duracionMs: textoMs } = buscarPorTexto(datos, 'cachapa', (r) => r.nombre);

  const objetivo = ordenadoMerge[Math.floor(n / 2)];
  const t3 = performance.now();
  for (let k = 0; k < 1000; k++) {
    binarySearch(ordenadoMerge, objetivo, cmpNombre);
  }
  const binariaMs = (performance.now() - t3) / 1000;

  console.log(
    `| ${n} | ${mergeMs.toFixed(3)} | ${quickMs.toFixed(3)} | ${textoMs.toFixed(3)} | ${binariaMs.toFixed(5)} |`
  );
}