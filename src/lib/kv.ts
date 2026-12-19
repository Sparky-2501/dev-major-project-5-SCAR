/**
 * Tiny key-value layer used for OTPs, sessions and rate limits.
 *  - With UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN it uses Redis (Upstash, plain HTTPS, no extra package).
 *  - Without them it uses memory inside this server process. Fine for local development;
 *    on a real host (several servers, restarts) you must set Redis or logins will not stick.
 */
type Entry = { v: string; exp: number };
const g = globalThis as unknown as { _scarKv?: Map<string, Entry> };
const mem = (g._scarKv ??= new Map<string, Entry>());

const url = () => process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.UPSTASH_REDIS_REST_TOKEN;
export const redisOn = () => !!(url() && token());

async function redis(cmd: (string | number)[]): Promise<unknown> {
  const res = await fetch(url()!, { method: "POST", headers: { Authorization: `Bearer ${token()}` }, body: JSON.stringify(cmd), cache: "no-store" });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(`Redis error: ${json.error ?? res.status}`);
  return json.result;
}

function live(key: string): Entry | undefined {
  const e = mem.get(key);
  if (e && e.exp < Date.now()) { mem.delete(key); return undefined; }
  return e;
}

export const kv = {
  async get(key: string): Promise<string | null> {
    if (redisOn()) return (await redis(["GET", key])) as string | null;
    return live(key)?.v ?? null;
  },
  async set(key: string, value: string, ttlSec: number): Promise<void> {
    if (redisOn()) { await redis(["SET", key, value, "EX", ttlSec]); return; }
    mem.set(key, { v: value, exp: Date.now() + ttlSec * 1000 });
  },
  async del(key: string): Promise<void> {
    if (redisOn()) { await redis(["DEL", key]); return; }
    mem.delete(key);
  },
  /** Adds 1 and returns the new count. The timer starts on the first increment. */
  async incr(key: string, ttlSec: number): Promise<number> {
    if (redisOn()) {
      const n = Number(await redis(["INCR", key]));
      if (n === 1) await redis(["EXPIRE", key, ttlSec]);
      return n;
    }
    const e = live(key);
    const n = (e ? Number(e.v) : 0) + 1;
    mem.set(key, { v: String(n), exp: e ? e.exp : Date.now() + ttlSec * 1000 });
    return n;
  },
  /** Seconds left on a key, or 0. */
  async ttl(key: string): Promise<number> {
    if (redisOn()) return Math.max(0, Number(await redis(["TTL", key])));
    const e = live(key);
    return e ? Math.max(0, Math.ceil((e.exp - Date.now()) / 1000)) : 0;
  },
};
