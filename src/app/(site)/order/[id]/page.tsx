import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getStore } from "@/lib/store";
import { inr } from "@/lib/sample-products";
import { isLocalUpload } from "@/lib/product-view";
import { Reveal } from "@/components/ui/reveal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await getStore().getOrder(id);
  if (!o) notFound();
  const a = o.address;

  return (
    <div className="container-x max-w-3xl pb-10 pt-28 md:pt-36">
      <Reveal>
        <div className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-gold-fg"><Check size={30} /></span>
          <p className="eyebrow mt-6">Order confirmed</p>
          <h1 className="font-display mt-3 text-5xl md:text-6xl">Thank you, {o.customer.name.split(" ")[0]}.</h1>
          <p className="mt-4 text-muted">Your order <span className="font-medium text-fg">{o.number}</span> is placed. We will send updates to {o.customer.email}.</p>
          <p className="mx-auto mt-3 max-w-md rounded-xl border border-line bg-card px-4 py-2 text-xs text-muted">Demo store: this was a test order and no money was charged.</p>
        </div>
      </Reveal>

      <div className="mt-12 rounded-2xl border border-line bg-card p-6 md:p-8">
        <ul className="divide-y divide-line">
          {o.items.map((i) => (
            <li key={`${i.productId}:${i.size}`} className="flex gap-4 py-4 first:pt-0 last:pb-0">
              <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg bg-bg-soft">
                {i.image && <Image src={i.image} alt="" fill sizes="64px" unoptimized={isLocalUpload(i.image)} className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1 text-sm"><p className="font-medium">{i.name}</p><p className="mt-1 text-muted">{i.size} · Qty {i.qty}</p></div>
              <p className="text-sm">{inr(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{inr(o.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{o.shipping === 0 ? "Free" : inr(o.shipping)}</dd></div>
          <div className="flex justify-between pt-2 text-base font-medium"><dt>Total</dt><dd>{inr(o.total)}</dd></div>
        </dl>
        <div className="mt-6 grid gap-6 border-t border-line pt-5 text-sm sm:grid-cols-2">
          <div><p className="eyebrow mb-2">Delivering to</p><p>{o.customer.name}</p><p className="text-muted">{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} {a.pincode}<br />{o.customer.phone}</p></div>
          <div><p className="eyebrow mb-2">Status</p><p className="capitalize">{o.status}</p><p className="mt-1 text-muted">Packed within 2 days.</p></div>
        </div>
      </div>

      <div className="mt-10 text-center"><Link href="/shop" className="rounded-full bg-gold px-8 py-3.5 text-sm font-medium text-gold-fg hover:brightness-110">Continue shopping</Link></div>
    </div>
  );
}
