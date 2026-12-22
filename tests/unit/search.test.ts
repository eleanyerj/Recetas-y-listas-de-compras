import { describe, it, expect } from 'vitest';
import {
  buscarPorTexto,
  buscarPorPrefijoBinario,
} from '../../src/shared/algorithms/search.js';
import { binarySearch, mergeSort } from '../../src/shared/algorithms/sort.js';

interface RecetaSimple {
  id: number;
  nombre: string;
}

describe('H4.2 - Búsqueda binaria y búsqueda por texto', () => {
  it('encuentra recetas sin importar tildes ni mayúsculas', () => {
    const recetas: RecetaSimple[] = [
      { id: 1, nombre: 'Pabellón criollo' },
      { id: 2, nombre: 'Arepa reina pepiada' },
      { id: 3, nombre: 'Cachapa con queso' },
    ];

    const { resultados } = buscarPorTexto(recetas, 'pabellon', (r) => r.nombre);
    expect(resultados.map((r) => r.nombre)).toEqual(['Pabellón criollo']);
  });

  it('busca por texto en menos de 100 ms con 10.000 registros', () => {
    const base = ['Arepa', 'Pabellón', 'Cachapa', 'Asado negro', 'Hallaca'];
    const diezMil: RecetaSimple[] = Array.from({ length: 10000 }, (_, i) => ({
      id: i + 1,
      nombre: `${base[i % base.length]} #${i + 1}`,
    }));

    const { resultados, duracionMs } = buscarPorTexto(
      diezMil,
      'cachapa',
      (r) => r.nombre
    );

    expect(resultados.length).toBe(2000);
    expect(duracionMs).toBeLessThan(100);
  });

  it('encuentra un elemento exacto con binarySearch', () => {
    const recetas: RecetaSimple[] = [
      { id: 1, nombre: 'Pabellón' },
      { id: 2, nombre: 'Arepa' },
      { id: 3, nombre: 'Cachapa' },
    ];
    const cmp = (a: RecetaSimple, b: RecetaSimple) =>
      a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
    const ordenadas = mergeSort(recetas, cmp);

    const idx = binarySearch(ordenadas, { id: 0, nombre: 'Cachapa' }, cmp);
    expect(idx).toBe(1);
    expect(
      binarySearch(ordenadas, { id: 0, nombre: 'Tequeño' }, cmp)
    ).toBe(-1);
  });

  it('encuentra recetas por prefijo con búsqueda binaria', () => {
    const recetas: RecetaSimple[] = [
      { id: 1, nombre: 'Arepa pelúa' },
      { id: 2, nombre: 'Arepa reina' },
      { id: 3, nombre: 'Cachapa' },
    ];
    const res = buscarPorPrefijoBinario(recetas, 'are', (r) => r.nombre);
    expect(res.length).toBe(2);
  });
});