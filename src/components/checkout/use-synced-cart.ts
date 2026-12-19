"use client";
import { useEffect, useRef, useState } from "react";
import { useCart, type CartItem } from "@/components/cart/cart-provider";

type Line =
  | { productId: string; size: string; available: false }
  | { productId: string; size: string; available: true; name: string; slug: string; price: number; image: string; stock: number };

/**
 * Asks the server for the current price and stock of everything in the cart,
 * then fixes the cart (new price, quantity capped to stock, sold-out items removed).
 * Returns the notes to show the customer.
 */
export function useSyncedCart() {
  const cart = useCart();
  const [notes, setNotes] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (!cart.ready || done.current) return;
    done.current = true;
    if (cart.items.length === 0) { setChecked(true); return; }
    (async () => {
      try {
        const res = await fetch("/api/cart/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: cart.items.map((i) => ({ productId: i.productId, size: i.size })) }) });
        if (!res.ok) return;
        const { lines }: { lines: Line[] } = await res.json();
        const msgs: string[] = [];
        const next: CartItem[] = [];
        for (const item of cart.items) {
          const l = lines.find((x) => x.productId === item.productId && x.size === item.size);
          if (!l || !l.available || l.stock === 0) { msgs.push(`${item.name} (${item.size}) is no longer available and was removed.`); continue; }
          let qty = item.qty;
          if (qty > l.stock) { qty = l.stock; msgs.push(`Only ${l.stock} left of ${l.name} (${item.size}). Quantity updated.`); }
          if (l.price !== item.price) msgs.push(`The price of ${l.name} changed to ₹${l.price.toLocaleString("en-IN")}.`);
          next.push({ ...item, name: l.name, slug: l.slug, image: l.image, price: l.price, qty, max: l.stock });
        }
        cart.replace(next);
        setNotes(msgs);
      } finally { setChecked(true); }
    })();
  }, [cart]);

  return { ...cart, notes, checked };
}
