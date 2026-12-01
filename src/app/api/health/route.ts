import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const timestamp = new Date().toISOString();

  try {
    const db = getDb();
    await db.$queryRaw`SELECT 1`;

    return NextResponse.json({
      ok: true,
      service: "war-room",
      version: "0.1.0",
      database: "up",
      timestamp,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        service: "war-room",
        version: "0.1.0",
        database: "down",
        timestamp,
      },
      { status: 503 },
    );
  }
}
