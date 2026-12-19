import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { kv } from "./kv";
import { getStore } from "./store";
import type { User } from "./user-types";

export const SESSION_COOKIE = "scar_session";
export const SESSION_SECONDS = 24 * 60 * 60; // logged in for 24 hours, then removed
export const OTP_MINUTES = 10;
const OTP_RESEND_SECONDS = 60;
const OTP_MAX_TRIES = 5;

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set. Add it in your host's environment variables.");
  return "dev-only-secret";
};
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export const normEmail = (e: string) => e.trim().toLowerCase();
export const validEmail = (e: string) => e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

/** Only same-site paths, so "?next=" can never send someone to another website. */
export function safeNext(next: string | null | undefined, fallback = "/account") {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : fallback;
}

// ---------------- OTP ----------------
type OtpResult = { ok: true; code: string } | { ok: false; status: 429; message: string; retryAfter?: number };

export async function createOtp(email: string, ip: string): Promise<OtpResult> {
  const wait = await kv.ttl(`otp:cd:${email}`);
  if (wait > 0) return { ok: false, status: 429, message: `Please wait ${wait}s before asking for another code.`, retryAfter: wait };
  if ((await kv.incr(`otp:rl:ip:${ip}`, 3600)) > 10 || (await kv.incr(`otp:rl:email:${email}`, 3600)) > 5)
    return { ok: false, status: 429, message: "Too many codes requested. Please try again in an hour." };

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await kv.set(`otp:${email}`, sha(`${secret()}:${email}:${code}`), OTP_MINUTES * 60);
  await kv.del(`otp:tries:${email}`);
  await kv.set(`otp:cd:${email}`, "1", OTP_RESEND_SECONDS);
  return { ok: true, code };
}

export async function checkOtp(email: string, code: string): Promise<"ok" | "wrong" | "expired" | "locked"> {
  const stored = await kv.get(`otp:${email}`);
  if (!stored) return "expired";
  if ((await kv.incr(`otp:tries:${email}`, OTP_MINUTES * 60)) > OTP_MAX_TRIES) { await kv.del(`otp:${email}`); return "locked"; }
  const a = Buffer.from(stored), b = Buffer.from(sha(`${secret()}:${email}:${code}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return "wrong";
  await kv.del(`otp:${email}`); await kv.del(`otp:tries:${email}`); // one use only
  return "ok";
}

// ---------------- sessions ----------------
export async function startUserSession(email: string, name?: string): Promise<User> {
  const user = await getStore().upsertUserByEmail(email, name);
  const id = randomBytes(32).toString("base64url");
  await kv.set(`sess:${sha(id)}`, user.id, SESSION_SECONDS);
  (await cookies()).set(SESSION_COOKIE, id, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_SECONDS,
  });
  return user;
}

export async function endUserSession() {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (id) await kv.del(`sess:${sha(id)}`); // really removed on the server, not just in the browser
  jar.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const userId = await kv.get(`sess:${sha(id)}`);
  return userId ? getStore().getUser(userId) : null;
}

/** Blocks form posts coming from other websites. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser tools (curl) and same-site GETs
  try { return new URL(origin).host === (req.headers.get("x-forwarded-host") || req.headers.get("host")); } catch { return false; }
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
