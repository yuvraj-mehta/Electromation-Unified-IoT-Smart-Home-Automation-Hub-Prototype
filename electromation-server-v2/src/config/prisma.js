import { PrismaClient } from '../generated/prisma/index.js';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { DATABASE_URL } from './env.js';

const adapter = new PrismaBetterSqlite3({ url: DATABASE_URL });
export const prisma = new PrismaClient({ adapter });
