import { loadConfig } from '../shared/config.ts';
import { createPool } from '../shared/db.ts';
import { createApp } from './create-app.ts';
import { logger } from '../shared/logger.ts';
import { LogOperaciones } from '../shared/operation-log.ts';

const config = loadConfig();
const pool = createPool(config.databaseUrl);
const app = createApp({ pool });
const operationLog = new LogOperaciones();

const server = app.listen(config.port, () => {
  logger.info(`API escuchando en http://localhost:${config.port}`);
  operationLog.registrar('CREAR', `Servidor API iniciado en puerto ${config.port}`);
});

let closing = false;

function shutdown(signal: NodeJS.Signals): void {
  if (closing) return;
  closing = true;
  logger.info(`Recibida ${signal}: cerrando de forma ordenada…`);

  operationLog.registrar('ELIMINAR', `Cierre ordenado del servidor por señal ${signal}`);

  server.close(async (error) => {
    await pool.end();
    logger.info('Cierre limpio: conexiones y servidor cerrados.');
    process.exit(error ? 1 : 0);
  });

  setTimeout(() => {
    logger.error('El cierre tardó demasiado; forzando la salida.');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);