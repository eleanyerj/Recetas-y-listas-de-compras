import type { Pool } from '../shared/db.ts';
import type { CreateRecipeInput, Recipe } from './recipe.model.ts';

export interface CreateRecipeWithCategoryResult {
  categoriaId: number;
  receta: Recipe;
}

/**
 * H10.6: Crea una categoría y una receta dentro de una misma transacción.
 * Si cualquiera de las dos inserciones falla, se ejecuta ROLLBACK automático.
 */
export async function crearRecetaConCategoria(
  pool: Pool,
  nombreCategoria: string,
  inputReceta: Omit<CreateRecipeInput, 'categoria_id'>,
): Promise<CreateRecipeWithCategoryResult> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Inserta la categoría
    const catResult = await client.query<{ id: number }>(
      `INSERT INTO categorias (nombre)
       VALUES ($1)
       RETURNING id::int AS id`,
      [nombreCategoria],
    );
    const categoriaId = catResult.rows[0]!.id;

    // 2. Inserta la receta vinculada a esa categoría
    const recResult = await client.query<Recipe>(
      `INSERT INTO recetas (
         slug, categoria_id, titulo, resumen, tiempo_minutos, porciones_base, imagen, pasos
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
       RETURNING
         id::int AS id,
         slug,
         categoria_id::int AS categoria_id,
         titulo,
         resumen,
         tiempo_minutos,
         porciones_base,
         imagen,
         pasos,
         creado_en::text AS creado_en`,
      [
        inputReceta.slug,
        categoriaId,
        inputReceta.titulo,
        inputReceta.resumen,
        inputReceta.tiempo_minutos,
        inputReceta.porciones_base,
        inputReceta.imagen ?? '',
        JSON.stringify(inputReceta.pasos ?? []),
      ],
    );

    await client.query('COMMIT');

    return {
      categoriaId,
      receta: recResult.rows[0]!,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}