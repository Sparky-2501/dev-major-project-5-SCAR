"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Order, OrderStatus } from "@/lib/order-types";
import { ORDER_STATUSES } from "@/lib/order-types";
import { inr } from "@/lib/sample-products";

const tone: Record<OrderStatus, string> = {
  placed: "bg-gold/15 text-gold", packed: "bg-blue-500/15 text-blue-400", shipped: "bg-purple-500/15 text-purple-400",
  delivered: "bg-emerald-500/15 text-emerald-500", cancelled: "bg-red-500/15 text-red-500",
};

export function OrdersTable({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function change(o: Order, status: OrderStatus) {
    if (status === "cancelled" && !confirm(`Cancel order ${o.number}? The items will go back into stock.`)) return;
    setBusy(o.id); setError("");
    const res = await fetch(`/api/admin/orders/${o.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (!res.ok) setError((await res.json().catch(() => ({}))).error || "Could not update");
    setBusy(null); router.refresh();
  }

  if (orders.length === 0) return <div className="mt-8 rounded-2xl border border-line bg-card p-14 text-center"><p className="font-display text-3xl">No orders yet</p><p className="mt-2 text-sm text-muted">Orders placed on the site will appear here.</p></div>;

  return (
    <div className="mt-8 space-y-4">
      {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
      {orders.map((o) => (
        <article key={o.id} className={`rounded-2xl border border-line bg-card p-5 ${busy === o.id ? "opacity-50" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{o.number} <span className="ml-2 text-sm text-muted">{new Date(o.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span></p>
              <p className="mt-1 text-sm text-muted">{o.customer.name} · {o.customer.phone} · {o.customer.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <p className="font-display text-2xl">{inr(o.total)}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wider ${tone[o.status]}`}>{o.status}</span>
              <select aria-label="Change status" value={o.status} disabled={o.status === "cancelled"} onChange={(e) => change(o, e.target.value as OrderStatus)} className="rounded-full border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-gold disabled:opacity-40">
                {ORDER_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-4 grid gap-4 border-t border-line pt-4 text-sm md:grid-cols-2">
            <ul className="space-y-1">{o.items.map((i) => <li key={`${i.productId}:${i.size}`}>{i.qty} × {i.name} <span className="text-muted">({i.size}) — {inr(i.price * i.qty)}</span></li>)}</ul>
            <p className="text-muted">{o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ""}, {o.address.city}, {o.address.state} {o.address.pincode}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
