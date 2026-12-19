"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Pencil, Plus, Trash2, ExternalLink } from "lucide-react";
import type { Product } from "@/lib/types";
import { totalStock } from "@/lib/types";
import { catalog } from "@/lib/catalog";
import { inr } from "@/lib/sample-products";

export function Dashboard({ products, db, images }: { products: Product[]; db: string; images: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");

  const live = products.filter((p) => p.status === "live").length;
  const low = products.filter((p) => totalStock(p) <= 3).length;
  const shown = products.filter((p) => (cat === "all" || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase()));

  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); router.refresh(); }
  async function toggle(p: Product) {
    setBusy(p.id);
    const { id, slug, createdAt, updatedAt, ...rest } = p; void id; void slug; void createdAt; void updatedAt;
    await fetch(`/api/admin/products/${p.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...rest, mrp: p.mrp ?? null, status: p.status === "live" ? "draft" : "live" }) });
    setBusy(null); router.refresh();
  }
  async function remove(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setBusy(p.id);
    await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    setBusy(null); router.refresh();
  }

  const stats = [
    { label: "Products", value: products.length },
    { label: "Live", value: live },
    { label: "Drafts", value: products.length - live },
    { label: "Low stock (≤3)", value: low },
  ];

  return (
    <div className="container-x py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Scar admin</p>
          <h1 className="font-display mt-1 text-4xl">Products</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/orders" className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line px-4 py-2.5 text-sm hover:border-gold">Orders</Link>
          <Link href="/" target="_blank" className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line px-4 py-2.5 text-sm hover:border-gold"><ExternalLink size={15} />View site</Link>
          <button onClick={logout} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line px-4 py-2.5 text-sm hover:border-gold"><LogOut size={15} />Log out</button>
          <Link href="/admin/products/new" className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-gold-fg hover:brightness-110"><Plus size={16} />Add product</Link>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-card p-5">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="font-display mt-1 text-4xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded-full border border-line bg-card px-5 py-2.5 text-sm outline-none focus:border-gold sm:w-72" />
        <div className="no-scrollbar -mx-5 flex max-w-[100vw] gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          {["all", ...Object.keys(catalog)].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-4 py-2 text-sm capitalize transition ${cat === c ? "bg-fg text-bg" : "border border-line hover:border-gold"}`}>{c}</button>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-card">
        {shown.length === 0 ? (
          <div className="p-14 text-center">
            <p className="font-display text-3xl">{products.length ? "No match" : "No products yet"}</p>
            <p className="mt-2 text-sm text-muted">{products.length ? "Try a different search." : "Add your first product to see it here."}</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {shown.map((p) => {
              const stock = totalStock(p);
              return (
                <li key={p.id} className={`flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap ${busy === p.id ? "opacity-50" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.images[0] ? <img src={p.images[0]} alt="" className="h-20 w-16 shrink-0 rounded-lg object-cover" /> : <div className="grid h-20 w-16 shrink-0 place-items-center rounded-lg bg-bg-soft text-xs text-muted">No image</div>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-sm text-muted">{catalog[p.category].label} · {p.subcategory}</p>
                    <p className="mt-1 text-xs text-muted">{p.sizes.map((s) => `${s.label}:${s.stock}`).join("  ")}</p>
                  </div>
                  <div className="text-right">
                    <p>{inr(p.price)}</p>
                    <p className={`text-sm ${stock === 0 ? "text-red-500" : stock <= 3 ? "text-amber-500" : "text-muted"}`}>{stock === 0 ? "Out of stock" : `${stock} in stock`}</p>
                  </div>
                  <button onClick={() => toggle(p)} title="Click to switch" className={`rounded-full px-3 py-1.5 text-xs font-medium uppercase tracking-wider ${p.status === "live" ? "bg-emerald-500/15 text-emerald-500" : "bg-fg/10 text-muted"}`}>{p.status}</button>
                  <div className="flex gap-1">
                    <Link href={`/admin/products/${p.id}`} aria-label="Edit" className="grid h-10 w-10 place-items-center rounded-full hover:bg-bg-soft"><Pencil size={16} /></Link>
                    <button onClick={() => remove(p)} aria-label="Delete" className="grid h-10 w-10 place-items-center rounded-full text-red-500 hover:bg-red-500/10"><Trash2 size={16} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="mt-6 text-xs text-muted">Database: {db} · Images: {images}</p>
    </div>
  );
}
