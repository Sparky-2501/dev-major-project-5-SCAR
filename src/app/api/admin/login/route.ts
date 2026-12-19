import { NextResponse } from "next/server";
import { checkPassword, loginAllowed, loginFailed, loginOk, startSession } from "@/lib/admin-auth";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!loginAllowed(ip)) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (typeof password !== "string" || !checkPassword(password)) {
    loginFailed(ip);
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }
  loginOk(ip);
  await startSession();
  return NextResponse.json({ ok: true });
}
