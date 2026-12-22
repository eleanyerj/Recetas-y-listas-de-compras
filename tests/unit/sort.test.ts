import { describe, it, expect } from 'vitest';
import {
  mergeSort,
  quickSort,
  crearComparadorRecetas,
  type RecetaOrdenable,
} from '../../src/shared/algorithms/sort.js'

const recetasEjemplo: RecetaOrdenable[] = [
  { id: 1, nombre: 'Pabellón criollo', tiempo_preparacion: 90, porciones: 6 },
  { id: 2, nombre: 'Arepa rellena', tiempo_preparacion: 20, porciones: 2 },
  { id: 3, nombre: 'Cachapa con queso', tiempo_preparacion: 30, porciones: 4 },
];

describe('H4.1 - Mergesort y Quicksort', () => {
  it('ordena por nombre ascendente con Mergesort', () => {
    const res = mergeSort(recetasEjemplo, crearComparadorRecetas('nombre', true));
    expect(res.map((r) => r.nombre)).toEqual([
      'Arepa rellena',
      'Cachapa con queso',
      'Pabellón criollo',
    ]);
  });

  it('ordena por tiempo ascendente con Quicksort', () => {
    const res = quickSort(recetasEjemplo, crearComparadorRecetas('tiempo', true));
    expect(res.map((r) => r.tiempo_preparacion)).toEqual([20, 30, 90]);
  });

  it('ordena por porciones descendente con Mergesort', () => {
    const res = mergeSort(recetasEjemplo, crearComparadorRecetas('porciones', false));
    expect(res.map((r) => r.porciones)).toEqual([6, 4, 2]);
  });
});