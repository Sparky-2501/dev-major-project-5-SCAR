import { createHmac, createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "scar_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

const secret = () => process.env.SESSION_SECRET || "";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export function checkPassword(input: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !secret()) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(real).digest();
  return timingSafeEqual(a, b);
}

export async function startSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE,
  });
}
export async function endSession() { (await cookies()).delete(COOKIE); }

export async function isAdmin(): Promise<boolean> {
  if (!secret()) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return false;
  const good = sign(payload);
  if (sig.length !== good.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}

// very small in-memory login rate limit: 5 wrong tries / 15 min / IP
const tries = new Map<string, { n: number; reset: number }>();
export function loginAllowed(ip: string) {
  const t = tries.get(ip);
  return !t || t.reset < Date.now() || t.n < 5;
}
export function loginFailed(ip: string) {
  const t = tries.get(ip);
  if (!t || t.reset < Date.now()) tries.set(ip, { n: 1, reset: Date.now() + 15 * 60_000 });
  else t.n++;
}
export const loginOk = (ip: string) => tries.delete(ip);
