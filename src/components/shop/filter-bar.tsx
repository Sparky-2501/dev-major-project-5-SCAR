"use client";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { PRICE_STEPS, type ShopFilters } from "@/lib/shop-query";
import { inr } from "@/lib/sample-products";

const select = "rounded-full border border-line bg-card px-4 py-2.5 text-sm outline-none focus:border-gold";

export function FilterBar({ subs, sizes, f }: { subs: string[]; sizes: string[]; f: ShopFilters }) {
  const router = useRouter();
  const pathname = usePathname();

  function set(next: Partial<ShopFilters>) {
    const m = { ...f, ...next };
    const qs = new URLSearchParams();
    if (m.q) qs.set("q", m.q);
    if (m.type) qs.set("type", m.type);
    if (m.size) qs.set("size", m.size);
    if (m.max) qs.set("max", String(m.max));
    if (m.sort !== "relevance") qs.set("sort", m.sort);
    const s = qs.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }
  const active = !!(f.type || f.size || f.max);

  return (
    <div className="space-y-4">
      {subs.length > 0 && (
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
          {[["", "All"], ...subs.map((s) => [s.toLowerCase(), s])].map(([val, label]) => (
            <button key={val} onClick={() => set({ type: val })} aria-pressed={f.type === val}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm transition ${f.type === val ? "bg-fg text-bg" : "border border-line hover:border-gold"}`}>{label}</button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {sizes.length > 0 && (
          <select aria-label="Size" value={f.size} onChange={(e) => set({ size: e.target.value })} className={select}>
            <option value="">Any size</option>
            {sizes.map((s) => <option key={s} value={s}>Size {s}</option>)}
          </select>
        )}
        <select aria-label="Price" value={f.max || ""} onChange={(e) => set({ max: Number(e.target.value) || 0 })} className={select}>
          <option value="">Any price</option>
          {PRICE_STEPS.map((n) => <option key={n} value={n}>Under {inr(n)}</option>)}
        </select>
        <select aria-label="Sort" value={f.sort} onChange={(e) => set({ sort: e.target.value as ShopFilters["sort"] })} className={`${select} sm:ml-auto`}>
          <option value="relevance">{f.q ? "Best match" : "Newest"}</option>
          {f.q && <option value="new">Newest</option>}
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
        {active && (
          <button onClick={() => set({ type: "", size: "", max: 0 })} className="inline-flex items-center gap-1 text-sm text-muted hover:text-gold"><X size={14} />Clear filters</button>
        )}
      </div>
    </div>
  );
}
