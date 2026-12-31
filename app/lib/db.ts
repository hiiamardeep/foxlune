import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const globalDb = globalThis as typeof globalThis & { foxluneDb?: PrismaClient };

export function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing");

  return (globalDb.foxluneDb ??= new PrismaClient({
    adapter: new PrismaPg({
      connectionString: connectionString.replace("sslmode=require", "sslmode=verify-full"),
      max: 5,
      connectionTimeoutMillis: 10000,
    }),
  }));
}
