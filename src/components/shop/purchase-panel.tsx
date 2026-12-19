"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/sample-products";
import { useCart } from "@/components/cart/cart-provider";

export function PurchasePanel({ product: p, soldOut }: { product: Product; soldOut: boolean }) {
  const { add } = useCart();
  const single = p.sizes.length === 1; // accessories: "One size", pre-selected
  const [size, setSize] = useState<string>(single ? p.sizes[0].label : "");
  const [qty, setQty] = useState(1);
  const [warn, setWarn] = useState(false);
  const [added, setAdded] = useState(false);

  const chosen = p.sizes.find((s) => s.label === size);
  const max = Math.min(chosen?.stock ?? 1, 10);
  const off = p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;

  function addToCart() {
    if (!chosen) { setWarn(true); return; }
    add({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0] ?? "", size: chosen.label, qty, max: chosen.stock });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div>
      <div className="mt-6 flex items-baseline gap-3">
        <p className="font-display text-4xl">{inr(p.price)}</p>
        {off > 0 && <><p className="text-muted line-through">{inr(p.mrp!)}</p><p className="text-sm text-gold">{off}% off</p></>}
      </div>
      <p className="mt-1 text-xs text-muted">Inclusive of all taxes</p>

      {!single && (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <p className="text-sm">Size {warn && !size && <span className="ml-2 text-red-500">Please choose a size</span>}</p>
          </div>
          <div role="radiogroup" aria-label="Size" className="mt-3 flex flex-wrap gap-2">
            {p.sizes.map((s) => (
              <button key={s.label} role="radio" aria-checked={size === s.label} disabled={s.stock === 0}
                onClick={() => { setSize(s.label); setQty(1); setWarn(false); }}
                className={`min-w-14 rounded-xl border px-4 py-3 text-sm transition disabled:cursor-not-allowed disabled:text-muted/40 disabled:line-through ${size === s.label ? "border-gold bg-gold/10 text-gold" : "border-line hover:border-fg"}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {chosen && chosen.stock > 0 && chosen.stock <= 5 && <p className="mt-4 text-sm text-amber-500">Only {chosen.stock} left{single ? "" : ` in ${chosen.label}`}</p>}

      <div className="mt-8 flex gap-3">
        <div className="flex items-center rounded-full border border-line">
          <button aria-label="Less" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} className="grid h-12 w-12 place-items-center disabled:opacity-30"><Minus size={16} /></button>
          <span className="w-8 text-center text-sm" aria-live="polite">{qty}</span>
          <button aria-label="More" disabled={qty >= max} onClick={() => setQty((q) => q + 1)} className="grid h-12 w-12 place-items-center disabled:opacity-30"><Plus size={16} /></button>
        </div>
        <button onClick={addToCart} disabled={soldOut}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gold text-sm font-medium text-gold-fg transition hover:brightness-110 disabled:bg-line disabled:text-muted">
          {soldOut ? "Sold out" : added ? <><Check size={16} />Added to cart</> : <><ShoppingBag size={16} />Add to cart</>}
        </button>
      </div>
      {added && <p className="mt-3 text-sm text-muted">Saved in your bag. <Link href="/cart" className="text-gold underline underline-offset-4">View cart</Link></p>}
    </div>
  );
}
