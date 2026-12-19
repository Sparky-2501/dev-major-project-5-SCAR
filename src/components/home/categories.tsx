import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { media } from "@/lib/media";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export function Categories() {
  return (
    <section className="container-x pt-28">
      <SectionHeading eyebrow="Shop by category" title="Everything a man needs, nothing he doesn't." />
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {media.categories.map((c, n) => (
          <Reveal key={c.slug} delay={n * 0.12}>
            <Link href={`/shop/${c.slug}`} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl text-white">
              <Image src={c.src} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition duration-[1200ms] group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                <div>
                  <h3 className="font-display text-4xl">{c.name}</h3>
                  <p className="mt-1 text-sm text-white/70">{c.blurb}</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-full border border-white/40 transition group-hover:border-[#d9b46c] group-hover:bg-[#d9b46c] group-hover:text-black">
                  <ArrowUpRight size={18} />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
