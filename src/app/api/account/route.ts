import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, sameOrigin } from "@/lib/auth";
import { getStore } from "@/lib/store";

const body = z.object({
  name: z.string().trim().max(80).optional(),
  phone: z.string().trim().transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")).pipe(z.union([z.literal(""), z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")])).optional(),
});

export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad request" }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid details" }, { status: 400 });
  const u = await getStore().updateUser(user.id, parsed.data);
  return NextResponse.json({ user: u && { email: u.email, name: u.name ?? null, phone: u.phone ?? null } });
}
