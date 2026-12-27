import * as fs from 'node:fs';
import * as path from 'node:path';

export type TipoOperacion =
  | 'CREAR'
  | 'ACTUALIZAR'
  | 'ELIMINAR'
  | 'IMPORTAR_CSV'
  | 'EXPORTAR_CSV'
  | 'CIERRE';

export class LogOperaciones {
  private rutaArchivo: string;

  constructor(rutaArchivo: string = path.join(process.cwd(), 'logs', 'operaciones.log')) {
    this.rutaArchivo = rutaArchivo;

    // Asegura que la carpeta exista antes de intentar abrir el descriptor
    const carpeta = path.dirname(this.rutaArchivo);
    if (!fs.existsSync(carpeta)) {
      fs.mkdirSync(carpeta, { recursive: true });
    }
  }

  registrar(operacion: TipoOperacion, detalle: string): void {
    const fechaIso = new Date().toISOString();
    const linea = `[${fechaIso}] [${operacion}] ${detalle}\n`;

    // 1. Abrir el archivo y obtener el Descriptor de Archivo (número entero)
    // La bandera 'a' (append) escribe al final y crea el archivo si no existe
    const fd: number = fs.openSync(this.rutaArchivo, 'a');

    try {
      // 2. Escribir la línea usando el descriptor directamente
      fs.writeSync(fd, linea, null, 'utf-8');

      // 3. Vaciar el búfer del sistema operativo hacia el disco físico
      fs.fsyncSync(fd);
    } finally {
      // 4. Cerrar SIEMPRE el descriptor para evitar fugas de memoria/archivos abiertos
      fs.closeSync(fd);
    }
  }

  cerrar(detalle: string = 'Servidor detenido ordenadamente'): void {
    this.registrar('CIERRE', detalle);
  }

  leerTodo(): string {
    if (!fs.existsSync(this.rutaArchivo)) return '';
    return fs.readFileSync(this.rutaArchivo, 'utf-8');
  }
}