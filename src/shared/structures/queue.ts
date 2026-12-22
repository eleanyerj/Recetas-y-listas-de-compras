import { ListaDoblementeEnlazada } from './linked-list.js';

// Estructura FIFO: el primero en entrar es el primero en salir
export class Cola<T> {
  private lista = new ListaDoblementeEnlazada<T>();

  // Agrega un elemento al final de la fila (O(1))
  encolar(valor: T): void {
    this.lista.agregarAlFinal(valor);
  }

  // Atiende y saca al primero de la fila (O(1))
  desencolar(): T | null {
    return this.lista.eliminarPrimero();
  }

  // Mira quién sigue sin sacarlo de la fila
  frente(): T | null {
    return this.lista.cabeza ? this.lista.cabeza.valor : null;
  }

  estaVacia(): boolean {
    return this.lista.estaVacia();
  }

  get tamano(): number {
    return this.lista.longitud;
  }
}