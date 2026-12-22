import { describe, it, expect } from 'vitest';
import { ListaDoblementeEnlazada } from '../../src/shared/structures/linked-list.js';
import { Pila, HistorialAcciones } from '../../src/shared/structures/stack.js';
import { Cola } from '../../src/shared/structures/queue.js';
import { TablaHash } from '../../src/shared/structures/hash-table.js';

describe('H3.1 - ListaDoblementeEnlazada', () => {
  it('debe agregar al inicio y al final y recorrer en ambos sentidos', () => {
    const lista = new ListaDoblementeEnlazada<string>();
    lista.agregarAlFinal('Arepa');
    lista.agregarAlFinal('Empanada');
    lista.agregarAlInicio('Cachapa');

    expect(lista.longitud).toBe(3);
    expect(lista.obtenerTodos()).toEqual(['Cachapa', 'Arepa', 'Empanada']);
    expect(lista.obtenerTodosReversa()).toEqual(['Empanada', 'Arepa', 'Cachapa']);
  });

  it('debe eliminar elementos del medio y extremos reconectando los punteros', () => {
    const lista = new ListaDoblementeEnlazada<number>();
    lista.agregarAlFinal(10);
    lista.agregarAlFinal(20);
    lista.agregarAlFinal(30);

    expect(lista.eliminar(20)).toBe(true); // Medio
    expect(lista.eliminar(10)).toBe(true); // Cabeza
    expect(lista.eliminar(30)).toBe(true); // Cola
    expect(lista.eliminar(99)).toBe(false); // No existe

    expect(lista.estaVacia()).toBe(true);
    expect(lista.cabeza).toBeNull();
    expect(lista.cola).toBeNull();
  });
});

describe('H3.2 - Pila e HistorialAcciones (Ctrl+Z / Ctrl+Y)', () => {
  it('debe cumplir con el orden LIFO (último en entrar, primero en salir)', () => {
    const pila = new Pila<string>();
    pila.push('Paso 1');
    pila.push('Paso 2');

    expect(pila.peek()).toBe('Paso 2');
    expect(pila.pop()).toBe('Paso 2');
    expect(pila.pop()).toBe('Paso 1');
    expect(pila.estaVacia()).toBe(true);
  });

  it('debe deshacer (Ctrl+Z) y rehacer (Ctrl+Y) estados correctamente', () => {
    const historial = new HistorialAcciones<string[]>();
    let estadoActual = ['Tomate'];

    // Usuario agrega Cebolla
    historial.registrarEstado([...estadoActual]);
    estadoActual = ['Tomate', 'Cebolla'];

    // Usuario presiona Ctrl+Z
    const deshecho = historial.deshacer([...estadoActual]);
    expect(deshecho).toEqual(['Tomate']);
    estadoActual = deshecho!;

    // Usuario presiona Ctrl+Y
    const rehecho = historial.rehacer([...estadoActual]);
    expect(rehecho).toEqual(['Tomate', 'Cebolla']);
  });
});

describe('H3.3 - Cola (FIFO)', () => {
  it('debe procesar elementos en el mismo orden en que llegaron', () => {
    const cola = new Cola<string>();
    cola.encolar('Pedido #1');
    cola.encolar('Pedido #2');
    cola.encolar('Pedido #3');

    expect(cola.frente()).toBe('Pedido #1');
    expect(cola.desencolar()).toBe('Pedido #1');
    expect(cola.desencolar()).toBe('Pedido #2');
    expect(cola.tamano).toBe(1);
  });
});

describe('H3.4 - TablaHash con manejo de colisiones', () => {
  it('debe insertar, actualizar y eliminar claves sin perder datos por colisión', () => {
    // Capacidad pequeña (4) para forzar colisiones intencionales
    const tabla = new TablaHash<number>(4);
    tabla.set('harina', 10);
    tabla.set('queso', 20);
    tabla.set('mantequilla', 30);
    tabla.set('sal', 40);
    tabla.set('azucar', 50);

    // Actualizar valor existente
    tabla.set('queso', 25);

    expect(tabla.get('queso')).toBe(25);
    expect(tabla.get('azucar')).toBe(50);
    expect(tabla.delete('sal')).toBe(true);
    expect(tabla.has('sal')).toBe(false);
    expect(tabla.tamano).toBe(4);
  });

  it('debe soportar 10.000 registros sin pérdida de información', () => {
    const tabla = new TablaHash<string>(1024);
    const TOTAL = 10000;

    for (let i = 0; i < TOTAL; i++) {
      tabla.set(`receta_${i}`, `Detalle de la receta número ${i}`);
    }

    expect(tabla.tamano).toBe(TOTAL);

    // Verificar que cada uno de los 10.000 registros sigue íntegro
    for (let i = 0; i < TOTAL; i++) {
      expect(tabla.get(`receta_${i}`)).toBe(`Detalle de la receta número ${i}`);
    }
  });
});