import Image from "next/image";
import Link from "next/link";
import { inr } from "@/lib/sample-products";
import { isLocalUpload, type CardProduct } from "@/lib/product-view";

function badge(p: CardProduct) {
  if (p.stock === 0) return "Sold out";
  if (p.stock <= 3) return `Only ${p.stock} left`;
  if (p.isNew) return "New";
  return null;
}

/** `className` sets the width: the home rail uses fixed widths, the shop grid uses w-full. */
export function ProductCard({ p, className = "w-full" }: { p: CardProduct; className?: string }) {
  const tag = badge(p);
  const off = p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  return (
    <Link href={p.href ?? `/product/${p.slug}`} className={`group block ${className}`}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-bg-soft">
        {p.image && (
          <Image src={p.image} alt={p.name} fill sizes="(min-width:1024px) 22rem, (min-width:640px) 33vw, 50vw" unoptimized={isLocalUpload(p.image)}
            className={`object-cover transition duration-700 group-hover:scale-105 ${p.stock === 0 ? "opacity-50 grayscale" : ""}`} />
        )}
        {tag && <span className="absolute left-3 top-3 rounded-full bg-bg/85 px-3 py-1 text-[11px] uppercase tracking-widest backdrop-blur">{tag}</span>}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-medium">{p.name}</h3>
          <p className="mt-0.5 text-sm text-muted">{p.subcategory}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[15px]">{inr(p.price)}</p>
          {off > 0 && <p className="text-xs text-muted"><span className="line-through">{inr(p.mrp!)}</span> <span className="text-gold">{off}% off</span></p>}
        </div>
      </div>
    </Link>
  );
}
