import Link from "next/link";
import { catalog, categorySlugs, type CategorySlug } from "@/lib/catalog";
import { getStore } from "@/lib/store";
import { toCard } from "@/lib/product-view";
import { applyFilters, parseFilters, sizesIn, subcategoriesFor, type RawParams } from "@/lib/shop-query";
import { ProductCard } from "@/components/ui/product-card";
import { FilterBar } from "./filter-bar";

export async function ShopView({ category, params }: { category?: CategorySlug; params: RawParams }) {
  const f = parseFilters(params);
  const all = await getStore().list({ status: "live" }).catch(() => []);
  const inScope = category ? all.filter((p) => p.category === category) : all;
  const results = applyFilters(all, f, category);

  const title = f.q ? `Results for “${f.q}”` : category ? catalog[category].label : "All products";
  const tab = (href: string, label: string, on: boolean) => (
    <Link key={href} href={href} className={`shrink-0 pb-2 text-sm tracking-wide transition ${on ? "border-b border-gold text-fg" : "text-muted hover:text-fg"}`}>{label}</Link>
  );

  return (
    <div className="container-x pb-10 pt-28 md:pt-32">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-gold">Home</Link> / <Link href="/shop" className="hover:text-gold">Shop</Link>
        {category && <> / <span className="text-fg">{catalog[category].label}</span></>}
      </nav>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3">{category ? "Collection" : "The collection"}</p>
          <h1 className="font-display text-5xl font-medium leading-tight md:text-6xl">{title}</h1>
        </div>
        <p className="text-sm text-muted">{results.length} {results.length === 1 ? "piece" : "pieces"}</p>
      </div>

      <div className="no-scrollbar mt-8 flex gap-8 overflow-x-auto border-b border-line">
        {tab(f.q ? `/shop?q=${encodeURIComponent(f.q)}` : "/shop", "All", !category)}
        {categorySlugs.map((c) => tab(`/shop/${c}${f.q ? `?q=${encodeURIComponent(f.q)}` : ""}`, catalog[c].label, category === c))}
      </div>

      <div className="mt-8">
        <FilterBar subs={subcategoriesFor(category)} sizes={sizesIn(inScope)} f={f} />
      </div>

      {results.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} p={toCard(p)} />)}
        </div>
      ) : (
        <div className="mx-auto mt-16 max-w-md py-10 text-center">
          <p className="font-display text-4xl">{all.length === 0 ? "New pieces are on the way" : "Nothing matched"}</p>
          <p className="mt-3 text-muted">
            {all.length === 0 ? "The first drop is being prepared. Check back soon." : f.q ? "Check the spelling, or try a simpler word like “shirt”, “watch” or “joggers”." : "Try removing a filter."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
            {categorySlugs.map((c) => <Link key={c} href={`/shop/${c}`} className="rounded-full border border-line px-5 py-2.5 hover:border-gold hover:text-gold">{catalog[c].label}</Link>)}
          </div>
        </div>
      )}
    </div>
  );
}
