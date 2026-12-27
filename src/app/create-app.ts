import { existsSync } from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcrypt';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { z, ZodError } from 'zod';
import { createRecipeRepository } from '../Recipes/recipe.repository.ts';
import { createRecipeRouter } from '../Recipes/recipe.routes.ts';
import type { Pool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';
import { LogOperaciones } from '../shared/operation-log.ts';

const webDist = path.resolve(import.meta.dirname, '../../dist/web');
const JWT_SECRET = process.env.JWT_SECRET || 'clave_secreta_local_el_sazon_criollo';

interface JwtPayload {
  id: number;
  email: string;
  rol: 'usuario' | 'admin';
}

const registroSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio'),
  email: z.string().email('Email no válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

const loginSchema = z.object({
  email: z.string().email('Email no válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

// H11.2: Verifica que el usuario tenga un token válido (si no -> 401)
const requireAuth: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token requerido' });
    return;
  }

  try {
    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    res.locals.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

// H11.2: Verifica que el rol tenga permiso (si no -> 403)
function requireRole(...rolesPermitidos: Array<'usuario' | 'admin'>): RequestHandler {
  return (_req, res, next) => {
    const user = res.locals.user as JwtPayload | undefined;
    if (!user || !rolesPermitidos.includes(user.rol)) {
      res.status(403).json({ error: 'No tienes permiso para realizar esta acción' });
      return;
    }
    next();
  };
}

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

  // --- H11.1: Registro con contraseña hasheada (bcrypt) ---
  app.post('/api/auth/registro', async (req, res, next) => {
    try {
      const datos = registroSchema.parse(req.body);
      const passwordHash = await bcrypt.hash(datos.password, 10);

      const { rows } = await pool.query(
        `INSERT INTO usuarios (nombre, email, password_hash, rol)
         VALUES ($1, $2, $3, 'usuario')
         RETURNING id, nombre, email, rol, creado_en`,
        [datos.nombre, datos.email, passwordHash]
      );

      res.status(201).json({ usuario: rows[0] });
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
        res.status(409).json({ error: 'Ese correo ya está registrado' });
        return;
      }
      next(error);
    }
  });

  // --- H11.1: Inicio de sesión (verifica hash y entrega JWT) ---
  app.post('/api/auth/login', async (req, res, next) => {
    try {
      const datos = loginSchema.parse(req.body);
      const { rows } = await pool.query(
        `SELECT id, nombre, email, password_hash, rol
         FROM usuarios
         WHERE email = $1`,
        [datos.email]
      );

      const usuario = rows[0];
      if (!usuario) {
        res.status(401).json({ error: 'Credenciales inválidas' });
        return;
      }

      const coincide = await bcrypt.compare(datos.password, usuario.password_hash);
      if (!coincide) {
        res.status(401).json({ error: 'Credenciales inválidas' });
        return;
      }

      const token = jwt.sign(
        { id: usuario.id, email: usuario.email, rol: usuario.rol },
        JWT_SECRET,
        { expiresIn: '2h' }
      );

      res.json({
        token,
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  // H10.4 + H11.2: Reporte protegido solo para rol 'admin' (un 'usuario' recibe 403)
  app.get('/api/reportes/categorias', requireAuth, requireRole('admin'), async (_req, res) => {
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

  // H11.2: Proteger borrado de recetas (solo 'admin')
  app.use('/api/recipes', (req, res, next) => {
    if (req.method === 'DELETE') {
      requireAuth(req, res, () => requireRole('admin')(req, res, next));
      return;
    }
    next();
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