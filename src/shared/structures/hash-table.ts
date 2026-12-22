export class TablaHash<V> {
  private cubetas: Array<Array<[string, V]>>;
  private capacidad: number;
  private cantidadElementos: number = 0;

  // Usamos 1024 cubetas por defecto; al meter 10.000 registros habrá colisiones reales
  constructor(capacidad: number = 1024) {
    this.capacidad = capacidad;
    this.cubetas = new Array(capacidad);
  }

  // Convierte una clave de texto en un índice numérico válido (0 hasta capacidad - 1)
  private hash(clave: string): number {
    let total = 0;
    const PRIMO = 31;

    for (let i = 0; i < clave.length; i++) {
      const codigoCaracter = clave.charCodeAt(i);
      total = (total * PRIMO + codigoCaracter) % this.capacidad;
    }

    return total;
  }

  // Inserta o actualiza un par clave -> valor
  set(clave: string, valor: V): void {
    const indice = this.hash(clave);

    // Si la cubeta aún no existe, la inicializamos como un arreglo vacío
    if (!this.cubetas[indice]) {
      this.cubetas[indice] = [];
    }

    const cubeta = this.cubetas[indice];

    // Revisamos si la clave ya existe en esa cubeta para actualizarla
    for (let i = 0; i < cubeta.length; i++) {
      if (cubeta[i][0] === clave) {
        cubeta[i][1] = valor;
        return;
      }
    }

    // Si no existía (o hubo colisión con otra clave distinta), la agregamos al final
    cubeta.push([clave, valor]);
    this.cantidadElementos++;
  }

  // Busca y devuelve el valor asociado a la clave en O(1) promedio
  get(clave: string): V | undefined {
    const indice = this.hash(clave);
    const cubeta = this.cubetas[indice];

    if (!cubeta) return undefined;

    for (let i = 0; i < cubeta.length; i++) {
      if (cubeta[i][0] === clave) {
        return cubeta[i][1];
      }
    }

    return undefined;
  }

  // Verifica si una clave existe
  has(clave: string): boolean {
    return this.get(clave) !== undefined;
  }

  // Elimina una clave de su cubeta
  delete(clave: string): boolean {
    const indice = this.hash(clave);
    const cubeta = this.cubetas[indice];

    if (!cubeta) return false;

    for (let i = 0; i < cubeta.length; i++) {
      if (cubeta[i][0] === clave) {
        cubeta.splice(i, 1);
        this.cantidadElementos--;
        return true;
      }
    }

    return false;
  }

  get tamano(): number {
    return this.cantidadElementos;
  }
}