import { describe, it, expect, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { LogOperaciones } from '../../src/shared/operation-log.js';
import { exportarACsv, importarDesdeCsv, type RegistroCsv } from '../../src/shared/csv-handler.js';

describe('H5.2 - LogOperaciones con descriptores de archivo', () => {
  const rutaLogPrueba = path.join(process.cwd(), 'logs', 'test-operaciones.log');

  afterEach(() => {
    // Limpia el archivo temporal después de cada prueba
    if (fs.existsSync(rutaLogPrueba)) {
      fs.unlinkSync(rutaLogPrueba);
    }
  });

  it('debe abrir descriptor, escribir eventos y cerrar sin perder registros', () => {
    const log = new LogOperaciones(rutaLogPrueba);

    log.registrar('CREAR', 'Receta Pabellón Criollo agregada');
    log.registrar('ELIMINAR', 'Ingrediente ID 5 eliminado');

    const contenido = log.leerTodo();
    expect(contenido).toContain('[CREAR] Receta Pabellón Criollo agregada');
    expect(contenido).toContain('[ELIMINAR] Ingrediente ID 5 eliminado');
  });
});

describe('H5.3 - Importar y Exportar CSV', () => {
  it('debe exportar registros a CSV y volver a importarlos intactos (incluyendo comas)', () => {
    const datosOriginales: RegistroCsv[] = [
      { id: '1', nombre: 'Pabellón Criollo', categoria: 'Almuerzo', cantidad: '4 porciones' },
      { id: '2', nombre: 'Arroz, pollo y vegetales', categoria: 'Cena', cantidad: '2 porciones' },
    ];

    const textoCsv = exportarACsv(datosOriginales);
    expect(textoCsv).toContain('"Arroz, pollo y vegetales"');

    const datosImportados = importarDesdeCsv(textoCsv);
    expect(datosImportados).toEqual(datosOriginales);
  });
});