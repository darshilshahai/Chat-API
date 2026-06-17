import http from 'http';
import app from '@/app';
import { initSocket } from '@/socket';
import { db } from '@/db';
import { redis } from '@/utils/redis';
import logger from '@/utils/logger';
import config from '@/config';

const server = http.createServer(app);
const io = initSocket(server);

async function bootstrap() {
  try {
    await db.query('SELECT 1');
    logger.info('PostgreSQL connected');

    await redis.ping();
    logger.info('Redis connected');

    server.listen(config.PORT, () => {
      logger.info(`Server running on port ${config.PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server', err);
    process.exit(1);
  }
}

bootstrap();

export { server, io };