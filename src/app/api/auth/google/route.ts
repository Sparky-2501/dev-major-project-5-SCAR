import { NextResponse } from "next/server";
import { safeNext } from "@/lib/auth";
import { appUrl, authUrl, googleOn, newPkce } from "@/lib/google";

export async function GET(req: Request) {
  const base = appUrl(req);
  if (!googleOn()) return NextResponse.redirect(`${base}/login?error=google_off`);
  const { verifier, challenge, state } = newPkce();
  const next = safeNext(new URL(req.url).searchParams.get("next"));
  const res = NextResponse.redirect(authUrl(`${base}/api/auth/google/callback`, state, challenge));
  res.cookies.set("scar_oauth", JSON.stringify({ state, verifier, next }), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/auth/google", maxAge: 600 });
  return res;
}
