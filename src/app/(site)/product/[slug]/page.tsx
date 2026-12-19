import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { getStore } from "@/lib/store";
import { isAdmin } from "@/lib/admin-auth";
import { toCard } from "@/lib/product-view";
import { totalStock } from "@/lib/types";
import { Gallery } from "@/components/shop/gallery";
import { PurchasePanel } from "@/components/shop/purchase-panel";
import { ProductCard } from "@/components/ui/product-card";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const p = await getStore().getBySlug(slug);
  if (!p) return null;
  if (p.status !== "live" && !(await isAdmin())) return null; // drafts: only the admin can preview
  return p;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return { title: "Not found" };
  return {
    title: p.name,
    description: p.description.slice(0, 160) || `${p.name} — ${p.subcategory} by Scar.`,
    openGraph: { title: p.name, images: p.images[0] ? [p.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) notFound();

  const cat = catalog[p.category];
  const stock = totalStock(p);
  const related = (await getStore().list({ status: "live", category: p.category })).filter((x) => x.id !== p.id).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, image: p.images, description: p.description || p.name,
    offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };

  return (
    <div className="container-x pb-10 pt-28 md:pt-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {p.status !== "live" && <p className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-500">Draft preview. Only you can see this page.</p>}

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-gold">Home</Link> / <Link href={`/shop/${p.category}`} className="hover:text-gold">{cat.label}</Link> / <span className="text-fg">{p.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <Gallery images={p.images} name={p.name} />
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Link href={`/shop/${p.category}?type=${encodeURIComponent(p.subcategory.toLowerCase())}`} className="eyebrow hover:underline">{p.subcategory}</Link>
          <h1 className="font-display mt-3 text-4xl font-medium leading-tight md:text-5xl">{p.name}</h1>
          <PurchasePanel product={p} soldOut={stock === 0} />

          <div className="mt-10 divide-y divide-line border-y border-line text-sm">
            {p.description && (
              <details open className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between font-medium">Description<span className="text-gold transition group-open:rotate-45">+</span></summary>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{p.description}</p></details>
            )}
            {p.details.length > 0 && (
              <details className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between font-medium">Highlights<span className="text-gold transition group-open:rotate-45">+</span></summary>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">{p.details.map((d) => <li key={d}>{d}</li>)}</ul></details>
            )}
            <details className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between font-medium">Shipping and returns<span className="text-gold transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 leading-relaxed text-muted">Orders are packed within 2 days. Wrong size? Exchange it within 7 days of delivery, unworn and with tags.</p></details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <p className="eyebrow mb-3">You may also like</p>
          <h2 className="font-display text-4xl">More from {cat.label}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={toCard(r)} />)}
          </div>
        </section>
      )}
    </div>
  );
}
