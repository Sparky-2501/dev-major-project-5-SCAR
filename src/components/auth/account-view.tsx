"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import type { Order } from "@/lib/order-types";
import { inr } from "@/lib/sample-products";
import { isLocalUpload } from "@/lib/product-view";

const tone: Record<string, string> = {
  placed: "bg-gold/15 text-gold", packed: "bg-blue-500/15 text-blue-400", shipped: "bg-purple-500/15 text-purple-400",
  delivered: "bg-emerald-500/15 text-emerald-500", cancelled: "bg-red-500/15 text-red-500",
};

export function AccountView({ user, orders }: { user: { email: string; name: string; phone: string }; orders: Order[] }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setMsg(null);
    const res = await fetch("/api/account", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, phone }) });
    const j = await res.json().catch(() => ({}));
    setSaving(false);
    setMsg(res.ok ? { ok: true, text: "Saved." } : { ok: false, text: j.error || "Could not save." });
    if (res.ok) router.refresh();
  }
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); router.refresh(); }

  const field = "mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-gold";
  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
      <section className="h-fit rounded-2xl border border-line bg-card p-6">
        <h2 className="font-display text-3xl">Your details</h2>
        <form onSubmit={save} className="mt-5 space-y-5">
          <div><label className="text-xs uppercase tracking-widest text-muted">Email</label><p className="mt-2 rounded-xl border border-line px-4 py-3 text-sm text-muted">{user.email}</p></div>
          <div><label htmlFor="n" className="text-xs uppercase tracking-widest text-muted">Name</label><input id="n" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={field} /></div>
          <div><label htmlFor="p" className="text-xs uppercase tracking-widest text-muted">Mobile</label><input id="p" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" maxLength={16} className={field} /></div>
          {msg && <p role="status" className={`text-sm ${msg.ok ? "text-emerald-500" : "text-red-500"}`}>{msg.text}</p>}
          <button disabled={saving} className="w-full rounded-full bg-gold py-3.5 text-sm font-medium text-gold-fg hover:brightness-110 disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
        </form>
        <button onClick={logout} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-line py-3.5 text-sm hover:border-gold"><LogOut size={15} />Log out</button>
      </section>

      <section>
        <h2 className="font-display text-3xl">My orders</h2>
        {orders.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-line bg-card p-12 text-center">
            <p className="font-display text-3xl">No orders yet</p>
            <p className="mt-2 text-sm text-muted">When you order, it will show up here.</p>
            <Link href="/shop" className="mt-6 inline-block rounded-full bg-gold px-7 py-3 text-sm font-medium text-gold-fg">Start shopping</Link>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/order/${o.id}`} className="block rounded-2xl border border-line bg-card p-5 transition hover:border-gold">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div><p className="font-medium">{o.number}</p><p className="text-sm text-muted">{new Date(o.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p></div>
                    <div className="flex items-center gap-3"><span className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wider ${tone[o.status]}`}>{o.status}</span><p>{inr(o.total)}</p></div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    {o.items.slice(0, 5).map((i) => (
                      <div key={`${i.productId}:${i.size}`} className="relative aspect-[4/5] w-12 overflow-hidden rounded-lg bg-bg-soft">
                        {i.image && <Image src={i.image} alt={i.name} fill sizes="48px" unoptimized={isLocalUpload(i.image)} className="object-cover" />}
                      </div>
                    ))}
                    {o.items.length > 5 && <span className="grid w-12 place-items-center text-xs text-muted">+{o.items.length - 5}</span>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
