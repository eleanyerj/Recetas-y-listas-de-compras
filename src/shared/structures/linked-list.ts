export class Nodo<T> {
  valor: T;
  siguiente: Nodo<T> | null = null;
  anterior: Nodo<T> | null = null;

  constructor(valor: T) {
    this.valor = valor;
  }
}

export class ListaDoblementeEnlazada<T> {
  cabeza: Nodo<T> | null = null;
  cola: Nodo<T> | null = null;
  longitud: number = 0;

  // Inserta un elemento al final de la lista (O(1))
  agregarAlFinal(valor: T): void {
    const nuevoNodo = new Nodo(valor);

    if (!this.cabeza || !this.cola) {
      this.cabeza = nuevoNodo;
      this.cola = nuevoNodo;
    } else {
      nuevoNodo.anterior = this.cola;
      this.cola.siguiente = nuevoNodo;
      this.cola = nuevoNodo;
    }

    this.longitud++;
  }

  // Inserta un elemento al principio de la lista (O(1))
  agregarAlInicio(valor: T): void {
    const nuevoNodo = new Nodo(valor);

    if (!this.cabeza || !this.cola) {
      this.cabeza = nuevoNodo;
      this.cola = nuevoNodo;
    } else {
      nuevoNodo.siguiente = this.cabeza;
      this.cabeza.anterior = nuevoNodo;
      this.cabeza = nuevoNodo;
    }

    this.longitud++;
  }

  // Elimina y devuelve el primer elemento (útil para colas)
  eliminarPrimero(): T | null {
    if (!this.cabeza) return null;

    const valorEliminado = this.cabeza.valor;

    if (this.cabeza === this.cola) {
      this.cabeza = null;
      this.cola = null;
    } else {
      this.cabeza = this.cabeza.siguiente;
      if (this.cabeza) {
        this.cabeza.anterior = null;
      }
    }

    this.longitud--;
    return valorEliminado;
  }

  // Busca un valor y elimina su nodo reconectando los vecinos
  eliminar(valor: T): boolean {
    let actual = this.cabeza;

    while (actual) {
      if (actual.valor === valor) {
        // 1. Conectar el nodo anterior con el siguiente
        if (actual.anterior) {
          actual.anterior.siguiente = actual.siguiente;
        } else {
          this.cabeza = actual.siguiente; // Era la cabeza
        }

        // 2. Conectar el nodo siguiente con el anterior
        if (actual.siguiente) {
          actual.siguiente.anterior = actual.anterior;
        } else {
          this.cola = actual.anterior; // Era la cola
        }

        this.longitud--;
        return true;
      }
      actual = actual.siguiente;
    }

    return false;
  }

  // Recorre de inicio a fin
  obtenerTodos(): T[] {
    const resultado: T[] = [];
    let actual = this.cabeza;

    while (actual) {
      resultado.push(actual.valor);
      actual = actual.siguiente;
    }

    return resultado;
  }

  // Recorre de fin a inicio (demuestra el doble enlace)
  obtenerTodosReversa(): T[] {
    const resultado: T[] = [];
    let actual = this.cola;

    while (actual) {
      resultado.push(actual.valor);
      actual = actual.anterior;
    }

    return resultado;
  }

  estaVacia(): boolean {
    return this.longitud === 0;
  }
}