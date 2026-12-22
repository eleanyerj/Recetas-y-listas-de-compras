import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { createRecipeRepository } from '../Recipes/recipe.repository.ts';
import { createRecipeRouter } from '../Recipes/recipe.routes.ts';
import type { Pool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';
import { LogOperaciones } from '../shared/operation-log.ts';

const webDist = path.resolve(import.meta.dirname, '../../dist/web');

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Datos no válidos', issues: error.issues });
    return;
  }
  logger.error('Error no controlado', error);
  res.status(500).json({ error: 'Error interno del servidor' });
};

export function createApp({ pool }: { pool: Pool }) {
  const app = express();
  const operationLog = new LogOperaciones();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
  });

  // H5.2: Registra en el archivo de log con descriptores cada operación de escritura en /api/recipes
  app.use('/api/recipes', (req, res, next) => {
    res.on('finish', () => {
      if (res.statusCode >= 400) return;

      if (req.method === 'POST') {
        operationLog.registrar('CREAR', `Receta creada vía API (${req.originalUrl})`);
      } else if (req.method === 'PUT' || req.method === 'PATCH') {
        operationLog.registrar('ACTUALIZAR', `Receta actualizada vía API (${req.originalUrl})`);
      } else if (req.method === 'DELETE') {
        operationLog.registrar('ELIMINAR', `Receta eliminada vía API (${req.originalUrl})`);
      }
    });
    next();
  });

  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  });

  // H10.4: Reporte con JOIN y GROUP BY
  app.get('/api/reportes/categorias', async (_req, res) => {
    try {
      const { rows } = await pool.query(`
        SELECT
          COALESCE(c.nombre, 'Sin categoría') AS categoria,
          COUNT(r.id)::int AS total_recetas,
          ROUND(AVG(r.porciones_base)::numeric, 2) AS promedio_porciones,
          ROUND(AVG(r.tiempo_minutos)::numeric, 1) AS promedio_tiempo_min
        FROM categorias c
        LEFT JOIN recetas r ON r.categoria_id = c.id
        GROUP BY c.id, c.nombre
        ORDER BY total_recetas DESC, categoria ASC;
      `);
      res.json(rows);
    } catch (error) {
      logger.error('Error en reporte de categorías', error);
      res.status(500).json({ error: 'No se pudo generar el reporte' });
    }
  });

  app.use('/api/recipes', createRecipeRouter(createRecipeRepository(pool)));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}