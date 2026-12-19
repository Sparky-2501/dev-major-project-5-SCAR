import { NextResponse } from "next/server";
import { checkOtp, normEmail, safeNext, sameOrigin, startUserSession, validEmail } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad request" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const email = normEmail(String(body.email ?? ""));
  const code = String(body.code ?? "").replace(/\s/g, "");
  if (!validEmail(email) || !/^\d{6}$/.test(code)) return NextResponse.json({ error: "Enter the 6-digit code." }, { status: 400 });

  const r = await checkOtp(email, code);
  if (r === "expired") return NextResponse.json({ error: "That code has expired. Ask for a new one." }, { status: 401 });
  if (r === "locked") return NextResponse.json({ error: "Too many wrong tries. Ask for a new code." }, { status: 429 });
  if (r === "wrong") return NextResponse.json({ error: "That code is not right." }, { status: 401 });

  const user = await startUserSession(email);
  return NextResponse.json({ ok: true, next: safeNext(body.next), user: { email: user.email, name: user.name ?? null } });
}
