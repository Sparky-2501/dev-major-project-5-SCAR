"use client";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useSyncedCart } from "./use-synced-cart";
import { inr } from "@/lib/sample-products";
import { FREE_SHIPPING_ABOVE, shippingFor } from "@/lib/pricing";
import { isLocalUpload } from "@/lib/product-view";

export function CartView() {
  const { items, total, setQty, remove, notes, checked, ready } = useSyncedCart();
  const shipping = shippingFor(total);
  const toFree = Math.max(0, FREE_SHIPPING_ABOVE - total);

  if (!ready || !checked) return <div className="mt-16 h-64 animate-pulse rounded-2xl bg-bg-soft" aria-label="Loading your cart" />;

  if (items.length === 0) {
    return (
      <div className="mx-auto mt-16 max-w-md py-10 text-center">
        <ShoppingBag className="mx-auto text-gold" size={40} />
        <p className="font-display mt-6 text-4xl">Your bag is empty</p>
        <p className="mt-3 text-muted">Good things are waiting. Start with something new.</p>
        <Link href="/shop" className="mt-8 inline-block rounded-full bg-gold px-8 py-3.5 text-sm font-medium text-gold-fg hover:brightness-110">Browse the collection</Link>
        {notes.length > 0 && <ul className="mt-8 space-y-1 text-sm text-amber-500">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
      <div>
        {notes.length > 0 && (
          <div role="status" className="mb-6 space-y-1 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-500">{notes.map((n) => <p key={n}>{n}</p>)}</div>
        )}
        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <li key={i.key} className="flex gap-4 py-6">
              <Link href={`/product/${i.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-xl bg-bg-soft sm:w-28">
                {i.image && <Image src={i.image} alt={i.name} fill sizes="112px" unoptimized={isLocalUpload(i.image)} className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div className="min-w-0">
                    <Link href={`/product/${i.slug}`} className="block truncate font-medium hover:text-gold">{i.name}</Link>
                    <p className="mt-1 text-sm text-muted">{i.size === "One size" ? "One size" : `Size ${i.size}`}</p>
                  </div>
                  <button aria-label={`Remove ${i.name}`} onClick={() => remove(i.key)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-bg-soft hover:text-red-500"><X size={16} /></button>
                </div>
                <div className="mt-auto flex items-end justify-between pt-4">
                  <div className="flex items-center rounded-full border border-line">
                    <button aria-label="Less" disabled={i.qty <= 1} onClick={() => setQty(i.key, i.qty - 1)} className="grid h-10 w-10 place-items-center disabled:opacity-30"><Minus size={14} /></button>
                    <span className="w-7 text-center text-sm">{i.qty}</span>
                    <button aria-label="More" disabled={i.qty >= i.max} onClick={() => setQty(i.key, i.qty + 1)} className="grid h-10 w-10 place-items-center disabled:opacity-30"><Plus size={14} /></button>
                  </div>
                  <p className="text-[15px]">{inr(i.price * i.qty)}</p>
                </div>
                {i.qty >= i.max && i.max <= 5 && <p className="mt-2 text-xs text-amber-500">Only {i.max} available</p>}
              </div>
            </li>
          ))}
        </ul>
        <Link href="/shop" className="mt-6 inline-block text-sm underline underline-offset-8 hover:text-gold">Continue shopping</Link>
      </div>

      <aside className="h-fit rounded-2xl border border-line bg-card p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl">Order summary</h2>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{inr(total)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{shipping === 0 ? "Free" : inr(shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-4 text-base font-medium"><dt>Total</dt><dd>{inr(total + shipping)}</dd></div>
        </dl>
        {toFree > 0 ? (
          <div className="mt-5">
            <p className="text-xs text-muted">Add {inr(toFree)} more for free shipping</p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-line"><div className="h-full bg-gold transition-all" style={{ width: `${Math.min(100, (total / FREE_SHIPPING_ABOVE) * 100)}%` }} /></div>
          </div>
        ) : <p className="mt-5 text-xs text-gold">You have free shipping.</p>}
        <Link href="/checkout" className="mt-6 block rounded-full bg-gold py-4 text-center text-sm font-medium text-gold-fg transition hover:brightness-110">Checkout</Link>
      </aside>
    </div>
  );
}
