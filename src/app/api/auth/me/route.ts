import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const u = await getCurrentUser();
  return NextResponse.json({ user: u ? { email: u.email, name: u.name ?? null, phone: u.phone ?? null } : null }, { headers: { "Cache-Control": "no-store" } });
}
