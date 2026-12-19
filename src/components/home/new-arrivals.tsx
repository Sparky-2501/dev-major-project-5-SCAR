"use client";
import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CardProduct } from "@/lib/product-view";
import { ProductCard } from "@/components/ui/product-card";
import { SectionHeading } from "@/components/ui/section-heading";

export function NewArrivals({ products }: { products: CardProduct[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  return (
    <section className="pt-28">
      <div className="container-x">
        <SectionHeading eyebrow="Just in" title="New arrivals"
          action={
            <div className="hidden gap-2 md:flex">
              <button aria-label="Previous" onClick={() => scroll(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-gold hover:text-gold"><ArrowLeft size={18} /></button>
              <button aria-label="Next" onClick={() => scroll(1)} className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-gold hover:text-gold"><ArrowRight size={18} /></button>
            </div>
          } />
      </div>
      <div ref={rail} className="no-scrollbar rail-pad mt-12 flex snap-x gap-5 overflow-x-auto pb-4">
        {products.map((p) => <ProductCard key={p.slug} p={p} className="w-[70vw] shrink-0 snap-start sm:w-[44vw] md:w-[22rem]" />)}
      </div>
      <div className="container-x mt-8">
        <Link href="/shop" className="text-sm underline underline-offset-8 hover:text-gold">View all products</Link>
      </div>
    </section>
  );
}
