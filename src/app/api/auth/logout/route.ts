import { NextResponse } from "next/server";
import { endUserSession, sameOrigin } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad request" }, { status: 403 });
  await endUserSession();
  return NextResponse.json({ ok: true });
}
