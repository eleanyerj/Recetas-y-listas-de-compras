import { TablaHash } from '../structures/hash-table.ts';

interface RecetaMini {
  id: number;
  titulo: string;
}

const TOTAL = 10_000;
const CONSULTAS = 1_000;

const lista: RecetaMini[] = Array.from({ length: TOTAL }, (_, i) => ({
  id: i + 1,
  titulo: `Receta criolla #${i + 1}`,
}));

const tabla = new TablaHash<RecetaMini>(TOTAL);
for (const r of lista) {
  tabla.set(r.titulo, r);
}

// Claves a buscar (mezcla de inicio, medio, final y una inexistente)
const objetivos = Array.from({ length: CONSULTAS }, (_, i) =>
  i % 5 === 0 ? 'Receta inexistente' : `Receta criolla #${((i * 13) % TOTAL) + 1}`,
);

// 1. Búsqueda lineal en arreglo — O(n)
const t1 = performance.now();
for (const obj of objetivos) {
  lista.find((r) => r.titulo === obj);
}
const linealMs = performance.now() - t1;

// 2. Búsqueda en TablaHash — O(1) promedio
const t2 = performance.now();
for (const obj of objetivos) {
  tabla.get(obj);
}
const hashMs = performance.now() - t2;

console.table({
  'Arreglo lineal — O(n)': {
    '1.000 búsquedas (ms)': `${linealMs.toFixed(3)} ms`,
    'Promedio por búsqueda': `${(linealMs / CONSULTAS).toFixed(5)} ms`,
  },
  'TablaHash — O(1) promedio': {
    '1.000 búsquedas (ms)': `${hashMs.toFixed(3)} ms`,
    'Promedio por búsqueda': `${(hashMs / CONSULTAS).toFixed(5)} ms`,
  },
});

console.log(`Mejora aproximada: ${(linealMs / Math.max(hashMs, 0.001)).toFixed(1)}x más rápido con TablaHash`);