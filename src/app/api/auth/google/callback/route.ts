import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { normEmail, safeNext, startUserSession } from "@/lib/auth";
import { appUrl, exchange, googleOn } from "@/lib/google";

export async function GET(req: Request) {
  const base = appUrl(req);
  const fail = (e: string) => { const r = NextResponse.redirect(`${base}/login?error=${e}`); r.cookies.set("scar_oauth", "", { path: "/api/auth/google", maxAge: 0 }); return r; };
  if (!googleOn()) return fail("google_off");

  const q = new URL(req.url).searchParams;
  const jar = await cookies();
  let saved: { state: string; verifier: string; next: string } | null = null;
  try { saved = JSON.parse(jar.get("scar_oauth")?.value ?? "null"); } catch { /* ignore */ }
  if (q.get("error") || !saved || !q.get("code") || q.get("state") !== saved.state) return fail("google_failed");

  try {
    const info = await exchange(q.get("code")!, saved.verifier, `${base}/api/auth/google/callback`);
    if (!info.email || !info.email_verified) return fail("google_unverified");
    await startUserSession(normEmail(info.email), info.name);
    const r = NextResponse.redirect(`${base}${safeNext(saved.next)}`);
    r.cookies.set("scar_oauth", "", { path: "/api/auth/google", maxAge: 0 });
    return r;
  } catch (e) {
    console.error("[auth] google login failed:", e);
    return fail("google_failed");
  }
}
