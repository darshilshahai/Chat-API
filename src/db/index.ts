import { Pool, PoolConfig, QueryResultRow } from 'pg';
import config from '@/config';
import logger from '@/utils/logger';

function createPoolConfig(): PoolConfig {
  if (config.DATABASE_URL) {
    return {
      connectionString: config.DATABASE_URL,
      ssl: config.DB_SSL ? { rejectUnauthorized: false } : undefined,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    };
  }

  return {
    host: config.DB_HOST!,
    port: config.DB_PORT,
    user: config.DB_USER!,
    password: config.DB_PASSWORD!,
    database: config.DB_NAME!,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  };
}

export const db = new Pool(createPoolConfig());

db.on('error', (err) => {
  logger.error('Database connection error:', err);
});

export const query = <T extends QueryResultRow = any>(
  text: string,
  params?: any[],
): Promise<import('pg').QueryResult<T>> => {
  return db.query<T>(text, params);
};
