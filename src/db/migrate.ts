import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '@/db';
import logger from '@/utils/logger';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function migrate() {
    const migrationsDir = path.join(__dirname, 'migrations');
    const files = fs.readdirSync(migrationsDir).sort();

    for (const file of files) {
        if (!file.endsWith('.sql')) continue;

        const filePath = path.join(migrationsDir, file);
        const sql = fs.readFileSync(filePath, 'utf8');

        logger.info(`Applying migration: ${file}`);
        await db.query(sql);
        logger.info(`Migrated ${file} successfully`);
    }

    await db.end();
    logger.info('Database migrated successfully');
}

migrate().catch((err) => {
    logger.error('Failed to migrate database', err);
    process.exit(1);
});