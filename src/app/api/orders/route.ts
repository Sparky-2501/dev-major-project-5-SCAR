import { NextResponse } from "next/server";
import { checkoutInput } from "@/lib/order-schema";
import { placeOrder } from "@/lib/orders";
import { getCurrentUser, sameOrigin } from "@/lib/auth";

// simple in-memory limit: 10 orders per hour per IP
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) { hits.set(ip, { n: 1, reset: now + 3_600_000 }); return false; }
  return ++h.n > 10;
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad request" }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in to place an order." }, { status: 401 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many orders. Please try again later." }, { status: 429 });

  const parsed = checkoutInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check your details.", issues: parsed.error.flatten() }, { status: 400 });

  // the order always uses the verified email of the logged-in account
  const r = await placeOrder({ ...parsed.data, customer: { ...parsed.data.customer, email: user.email } }, user.id);
  if (!r.ok) return NextResponse.json({ error: r.message }, { status: r.status });
  return NextResponse.json({ id: r.order.id, number: r.order.number }, { status: 201 });
}
