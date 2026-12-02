import { createClient, type RedisClientType } from "redis";

export type OtpTicket = {
  id: string;
  userId: string;
  email: string;
  codeHash: string;
  attempts: number;
  createdAt: number;
  expiresAt: number;
};

export type OtpStore = {
  readonly kind: "redis" | "memory";
  save(ticket: OtpTicket): Promise<void>;
  take(id: string): Promise<OtpTicket | null>;
  remove(id: string): Promise<void>;
};

/**
 * Process local store. Used for tests and for local demo runs without Redis.
 * Expiry is checked on read because the map has no TTL of its own.
 */
export class MemoryOtpStore implements OtpStore {
  readonly kind = "memory" as const;

  private readonly tickets = new Map<string, OtpTicket>();

  async save(ticket: OtpTicket): Promise<void> {
    this.tickets.set(ticket.id, ticket);
  }

  async take(id: string): Promise<OtpTicket | null> {
    const ticket = this.tickets.get(id) ?? null;
    this.tickets.delete(id);

    if (!ticket) return null;
    if (ticket.expiresAt <= Date.now()) return null;

    return ticket;
  }

  async remove(id: string): Promise<void> {
    this.tickets.delete(id);
  }
}

const KEY_PREFIX = "wr:otp:";

class RedisOtpStore implements OtpStore {
  readonly kind = "redis" as const;

  constructor(private readonly client: RedisClientType) {}

  async save(ticket: OtpTicket): Promise<void> {
    const ttlMs = Math.max(1000, ticket.expiresAt - Date.now());

    await this.client.set(KEY_PREFIX + ticket.id, JSON.stringify(ticket), {
      expiration: { type: "PX", value: ttlMs },
    });
  }

  async take(id: string): Promise<OtpTicket | null> {
    const raw = await this.client.getDel(KEY_PREFIX + id);
    if (!raw) return null;

    try {
      const ticket = JSON.parse(raw) as OtpTicket;
      return ticket.expiresAt > Date.now() ? ticket : null;
    } catch {
      return null;
    }
  }

  async remove(id: string): Promise<void> {
    await this.client.del(KEY_PREFIX + id);
  }
}

let cachedStore: Promise<OtpStore> | undefined;
let warned = false;

// Next dev can load a route module in more than one bundle. Keep the fallback
// store on globalThis so the request and verify handlers see the same tickets.
const globalForOtp = globalThis as typeof globalThis & {
  __wrOtpStore?: Promise<OtpStore>;
  __wrOtpStoreWarned?: boolean;
};

function warnOnce(message: string): void {
  if (warned || globalForOtp.__wrOtpStoreWarned) return;
  warned = true;
  globalForOtp.__wrOtpStoreWarned = true;
  console.warn(`[auth] ${message}`);
}

async function createStore(): Promise<OtpStore> {
  const url = process.env.REDIS_URL?.trim();

  if (!url) {
    warnOnce("REDIS_URL is not set, using the in-memory OTP store.");
    return new MemoryOtpStore();
  }

  const client = createClient({
    url,
    socket: { connectTimeout: 1500, reconnectStrategy: false },
  });

  client.on("error", () => {
    // Errors are handled by the connection attempt and the request that needs it.
  });

  try {
    await client.connect();
    return new RedisOtpStore(client);
  } catch {
    warnOnce(
      "Redis is unreachable, using the in-memory OTP store for this process.",
    );
    return new MemoryOtpStore();
  }
}

export function getOtpStore(): Promise<OtpStore> {
  cachedStore ??= globalForOtp.__wrOtpStore;
  if (!cachedStore) {
    cachedStore = createStore();
    globalForOtp.__wrOtpStore = cachedStore;
  }
  return cachedStore;
}

export function resetOtpStoreForTests(): void {
  cachedStore = undefined;
  globalForOtp.__wrOtpStore = undefined;
  globalForOtp.__wrOtpStoreWarned = false;
}
