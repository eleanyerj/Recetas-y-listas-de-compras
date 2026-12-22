import { describe, it, expect, vi } from 'vitest';
import { crearRecetaConCategoria } from '../../src/Recipes/recipe.transaction.js';
import type { Pool } from '../../src/shared/db.js';

function createMockPool(queryImpl: (sql: string) => Promise<unknown>) {
  const client = {
    query: vi.fn(queryImpl),
    release: vi.fn(),
  };
  const pool = {
    connect: vi.fn(async () => client),
  } as unknown as Pool;

  return { pool, client };
}

describe('H10.6 - Transacción en múltiples tablas (categorias + recetas)', () => {
  it('ejecuta BEGIN y COMMIT cuando ambas inserciones tienen éxito', async () => {
    const { pool, client } = createMockPool(async (sql) => {
      if (sql.includes('INSERT INTO categorias')) {
        return { rows: [{ id: 10 }] };
      }
      if (sql.includes('INSERT INTO recetas')) {
        return {
          rows: [
            {
              id: 99,
              slug: 'arepa-prueba',
              categoria_id: 10,
              titulo: 'Arepa de prueba',
              resumen: 'Receta test',
              tiempo_minutos: 15,
              porciones_base: 2,
              imagen: '',
              pasos: [],
              creado_en: '2026-12-22',
            },
          ],
        };
      }
      return { rows: [] };
    });

    const resultado = await crearRecetaConCategoria(pool, 'Desayunos Test', {
      slug: 'arepa-prueba',
      titulo: 'Arepa de prueba',
      resumen: 'Receta test',
      tiempo_minutos: 15,
      porciones_base: 2,
      imagen: '',
      pasos: [],
    });

    expect(resultado.categoriaId).toBe(10);
    expect(resultado.receta.id).toBe(99);
    expect(client.query).toHaveBeenCalledWith('BEGIN');
    expect(client.query).toHaveBeenCalledWith('COMMIT');
    expect(client.query).not.toHaveBeenCalledWith('ROLLBACK');
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  it('ejecuta ROLLBACK si falla la inserción de la receta', async () => {
    const { pool, client } = createMockPool(async (sql) => {
      if (sql.includes('INSERT INTO categorias')) {
        return { rows: [{ id: 10 }] };
      }
      if (sql.includes('INSERT INTO recetas')) {
        throw new Error('Error simulado al insertar receta');
      }
      return { rows: [] };
    });

    await expect(
      crearRecetaConCategoria(pool, 'Desayunos Error', {
        slug: 'duplicado',
        titulo: 'Receta fallida',
        resumen: 'Falla',
        tiempo_minutos: 10,
        porciones_base: 1,
        imagen: '',
        pasos: [],
      }),
    ).rejects.toThrow('Error simulado al insertar receta');

    expect(client.query).toHaveBeenCalledWith('BEGIN');
    expect(client.query).toHaveBeenCalledWith('ROLLBACK');
    expect(client.query).not.toHaveBeenCalledWith('COMMIT');
    expect(client.release).toHaveBeenCalledTimes(1);
  });
});