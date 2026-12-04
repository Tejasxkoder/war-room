import type { Prisma } from "@/generated/prisma/client";
import { connection } from "next/server";

import { getDb } from "@/lib/db";
import { readWithRetry } from "@/lib/db-retry";
import { sortServicesForDisplay, type ServiceView } from "@/lib/services";

const serviceSelect = {
  id: true,
  name: true,
  status: true,
  errorRate: true,
  p99: true,
  rps: true,
  connections: true,
  owner: true,
  deps: true,
  series: true,
} satisfies Prisma.ServiceSelect;

export async function listServices(): Promise<ServiceView[]> {
  await connection();

  const rows = await readWithRetry(() =>
    getDb().service.findMany({ select: serviceSelect }),
  );

  return sortServicesForDisplay(rows);
}
