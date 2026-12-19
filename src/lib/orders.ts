import { getStore } from "./store";
import { shippingFor } from "./pricing";
import type { CheckoutInput } from "./order-schema";
import type { Order, OrderItem } from "./order-types";

export type PlaceResult =
  | { ok: true; order: Order }
  | { ok: false; status: 400 | 409; message: string };

/**
 * Creates an order safely:
 *  - prices come from the database, never from the browser
 *  - stock is taken atomically per line; if any line fails, earlier lines are given back
 */
export async function placeOrder(input: CheckoutInput, userId?: string): Promise<PlaceResult> {
  const store = getStore();

  // merge duplicate lines (same product + size)
  const wanted = new Map<string, { productId: string; size: string; qty: number }>();
  for (const i of input.items) {
    const k = `${i.productId}:${i.size}`;
    const cur = wanted.get(k);
    wanted.set(k, cur ? { ...cur, qty: cur.qty + i.qty } : { ...i });
  }

  const lines: OrderItem[] = [];
  for (const w of wanted.values()) {
    const p = await store.get(w.productId);
    if (!p || p.status !== "live") return { ok: false, status: 409, message: "An item in your cart is no longer available." };
    const size = p.sizes.find((s) => s.label === w.size);
    if (!size) return { ok: false, status: 400, message: `${p.name}: size ${w.size} does not exist.` };
    if (size.stock < w.qty) {
      return { ok: false, status: 409, message: size.stock === 0 ? `${p.name} (${w.size}) just sold out.` : `Only ${size.stock} left of ${p.name} (${w.size}).` };
    }
    lines.push({ productId: p.id, slug: p.slug, name: p.name, image: p.images[0] ?? "", size: w.size, qty: w.qty, price: p.price });
  }

  // take the stock
  const taken: OrderItem[] = [];
  const giveBack = async () => { for (const t of taken) await store.incrementStock(t.productId, t.size, t.qty); };
  for (const l of lines) {
    const ok = await store.decrementStock(l.productId, l.size, l.qty);
    if (!ok) {
      await giveBack();
      return { ok: false, status: 409, message: `${l.name} (${l.size}) was just bought by someone else. Please update your cart.` };
    }
    taken.push(l);
  }

  try {
    const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
    const shipping = shippingFor(subtotal);
    const order = await store.createOrder({
      userId,
      items: lines, subtotal, shipping, total: subtotal + shipping,
      customer: input.customer,
      address: { ...input.address, line2: input.address.line2 || undefined },
      payment: { method: "test", status: "paid" },
      status: "placed",
    });
    return { ok: true, order };
  } catch (e) {
    await giveBack();
    throw e;
  }
}
