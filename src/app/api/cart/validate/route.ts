import { NextResponse } from "next/server";
import { z } from "zod";
import { getStore } from "@/lib/store";

const body = z.object({ items: z.array(z.object({ productId: z.string().max(64), size: z.string().max(12) })).max(20) });

/** Gives the cart the real, current price and stock for each line. */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
  const store = getStore();
  const lines = await Promise.all(
    parsed.data.items.map(async ({ productId, size }) => {
      const p = await store.get(productId);
      const s = p?.status === "live" ? p.sizes.find((x) => x.label === size) : undefined;
      if (!p || !s) return { productId, size, available: false as const };
      return { productId, size, available: true as const, name: p.name, slug: p.slug, price: p.price, image: p.images[0] ?? "", stock: s.stock };
    }),
  );
  return NextResponse.json({ lines });
}
