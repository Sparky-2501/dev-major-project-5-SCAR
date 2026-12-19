import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/store";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-types";

const body = z.object({ status: z.enum(ORDER_STATUSES as [string, ...string[]]) });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const store = getStore();
  const { id } = await params;
  const order = await store.getOrder(id);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (order.status === "cancelled") return NextResponse.json({ error: "A cancelled order cannot be changed." }, { status: 400 });

  const status = parsed.data.status as OrderStatus;
  const updated = await store.setOrderStatus(id, status);
  // cancelling puts the pieces back on the shelf
  if (status === "cancelled") for (const i of order.items) await store.incrementStock(i.productId, i.size, i.qty);
  return NextResponse.json(updated);
}
