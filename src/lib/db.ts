import { SCHEMA } from "./schema";
import { seed } from "./seed";

/**
 * One small interface over two PostgreSQL engines:
 *  - DATABASE_URL set  -> a real PostgreSQL server (production)
 *  - DATABASE_URL empty -> PGlite, PostgreSQL compiled to WebAssembly (local, tests)
 *
 * On Vercel without DATABASE_URL the site runs as a demo: PGlite lives in memory, because the disk
 * there is read-only. Every page works, but new bookings and edits disappear when the server restarts.
 */
export type Row = Record<string, any>;
export interface Db {
  query<T = Row>(sql: string, params?: unknown[]): Promise<T[]>;
  tx<T>(fn: (db: Db) => Promise<T>): Promise<T>;
}

const databaseUrl = () => (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim().replace(/^(["'])(.*)\1$/, "$2");
export const isTemporary = () => Boolean(process.env.VERCEL) && !databaseUrl();

async function connectPostgres(url: string): Promise<Db> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 15_000 });
  // Without a listener, a dropped idle connection would stop the whole process.
  pool.on("error", (e) => console.error("Database connection lost:", e.message));
  const db: Db = {
    async query<T>(sql: string, params: unknown[] = []) {
      return (await pool.query(sql, params)).rows as T[];
    },
    async tx(fn) {
      const client = await pool.connect();
      const db: Db = {
        async query<T>(sql: string, params: unknown[] = []) {
          return (await client.query(sql, params)).rows as T[];
        },
        tx: (inner) => inner(db),
      };
      try {
        await client.query("BEGIN");
        const out = await fn(db);
        await client.query("COMMIT");
        return out;
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    },
  };
  try {
    const [{ ready }] = await db.query<{ ready: boolean }>("SELECT to_regclass('leads') IS NOT NULL AND to_regclass('cars') IS NOT NULL AS ready");
    // First start on an empty database. The lock keeps two servers from creating the tables at once.
    if (!ready)
      await db.tx(async (d) => {
        await d.query("SELECT pg_advisory_xact_lock(727003)");
        await d.query(SCHEMA);
        await seed(d);
      });
  } catch (e) {
    await pool.end().catch(() => {});
    throw e;
  }
  return db;
}

async function connectLocal(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const lite = new PGlite(process.env.PGLITE_DIR || (isTemporary() ? "memory://" : "./.data"));
  await lite.exec(SCHEMA);
  const db: Db = {
    async query<T>(sql: string, params: unknown[] = []) {
      return (await lite.query(sql, params)).rows as T[];
    },
    tx: (fn) =>
      lite.transaction(async (t) => {
        const inner: Db = {
          async query<T>(sql: string, params: unknown[] = []) {
            return (await t.query(sql, params)).rows as T[];
          },
          tx: (f) => f(inner),
        };
        return fn(inner);
      }) as Promise<any>,
  };
  await seed(db);
  return db;
}

const store = globalThis as unknown as { __emberDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!store.__emberDb) {
    const url = databaseUrl();
    if (isTemporary()) console.warn("DATABASE_URL is not set: running as a demo with temporary data.");
    store.__emberDb = (url ? connectPostgres(url) : connectLocal()).catch((e) => {
      store.__emberDb = undefined;
      throw e;
    });
  }
  return store.__emberDb;
}
