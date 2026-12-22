import { ListaDoblementeEnlazada } from './linked-list.js';

export class Stack<T> {
  private lista = new ListaDoblementeEnlazada<T>();

  push(valor: T): void {
    this.lista.agregarAlInicio(valor);
  }

  pop(): T | undefined {
    const eliminado = this.lista.eliminarPrimero();
    return eliminado === null ? undefined : eliminado;
  }

  peek(): T | undefined {
    return this.lista.cabeza ? this.lista.cabeza.valor : undefined;
  }

  isEmpty(): boolean {
    return this.lista.estaVacia();
  }

  estaVacia(): boolean {
    return this.lista.estaVacia();
  }

  clear(): void {
    this.lista = new ListaDoblementeEnlazada<T>();
  }

  vaciar(): void {
    this.clear();
  }

  get size(): number {
    return this.lista.longitud;
  }

  get tamano(): number {
    return this.lista.longitud;
  }
}

// Alias en español para mantener compatibilidad con structures.test.ts
export { Stack as Pila };

export class HistorialAcciones<T> {
  private pilaDeshacer = new Stack<T>();
  private pilaRehacer = new Stack<T>();

  registrarEstado(estadoAnterior: T): void {
    this.pilaDeshacer.push(estadoAnterior);
    this.pilaRehacer.clear();
  }

  deshacer(estadoActual: T): T | null {
    const estadoPrevio = this.pilaDeshacer.pop();
    if (estadoPrevio === undefined) return null;

    this.pilaRehacer.push(estadoActual);
    return estadoPrevio;
  }

  rehacer(estadoActual: T): T | null {
    const estadoSiguiente = this.pilaRehacer.pop();
    if (estadoSiguiente === undefined) return null;

    this.pilaDeshacer.push(estadoActual);
    return estadoSiguiente;
  }
}