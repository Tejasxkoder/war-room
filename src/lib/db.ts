import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

let cachedPrisma: PrismaClient | undefined;

export function getDb(): PrismaClient {
  if (cachedPrisma) {
    return cachedPrisma;
  }

  if (globalForPrisma.prisma) {
    cachedPrisma = globalForPrisma.prisma;
    return cachedPrisma;
  }

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env first.",
    );
  }

  const configuredMax = Number(process.env.DATABASE_POOL_MAX ?? "1");
  const max =
    Number.isInteger(configuredMax) && configuredMax > 0 ? configuredMax : 1;

  // The demo database is a single Prisma dev node. A larger pool opens
  // connections it closes under load. Raise DATABASE_POOL_MAX for a managed
  // Postgres instance.
  const adapter = new PrismaPg({ connectionString, max });
  const client = new PrismaClient({ adapter });
  cachedPrisma = client;

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }

  return client;
}
