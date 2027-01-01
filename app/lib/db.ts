import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool, type PoolClient } from "pg";
import { report, temporarilyUnavailable } from "./diagnostics";

const globalDb = globalThis as typeof globalThis & { foxluneDb?: PrismaClient };
type Checkout = Parameters<Pool["connect"]>[0];

// pg uses the callback form for pool.query() and the promise form for transactions.
// Retry only checkout, before a client can receive SQL. Never replay a query or COMMIT.
class ConnectionPool extends Pool {
  override connect(): Promise<PoolClient>;
  override connect(callback: Checkout): void;
  override connect(callback?: Checkout): Promise<PoolClient> | void {
    if (!callback) {
      return new Promise<PoolClient>((resolve, reject) => {
        this.connect((err, client) => (err ? reject(err) : resolve(client!)));
      });
    }
    const started = Date.now();
    const acquire = (attempt: number) => {
      super.connect((error, client, release) => {
        if (!error) return callback(error, client, release);
        const retry = attempt < 3 && !this.ending && temporarilyUnavailable(error);
        report(retry ? "db.connect.retry" : "db.connect.failed", error, {
          attempt,
          elapsedMs: Date.now() - started,
        });
        if (!retry) return callback(error, client, release);
        const delay = 150 * 2 ** (attempt - 1) + Math.floor(Math.random() * 80);
        setTimeout(() => acquire(attempt + 1), delay);
      });
    };
    acquire(1);
  }
}

export function database() {
  if (globalDb.foxluneDb) return globalDb.foxluneDb;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing");

  const pool = new ConnectionPool({
    connectionString: connectionString.replace("sslmode=require", "sslmode=verify-full"),
    max: 5,
    connectionTimeoutMillis: 3000,
    keepAlive: true,
  });
  globalDb.foxluneDb = new PrismaClient({
    adapter: new PrismaPg(pool, {
      disposeExternalPool: true,
      onPoolError: (error) => report("db.pool.error", error),
      onConnectionError: (error) => report("db.connection.error", error),
    }),
  });
  return globalDb.foxluneDb;
}
