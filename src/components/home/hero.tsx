"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { media } from "@/lib/media";
import { ButtonLink } from "@/components/ui/button";

export function Hero() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const slides = media.heroSlides;
  const hasVideo = !!media.heroVideo.src;

  useEffect(() => {
    if (hasVideo || reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [hasVideo, reduce, slides.length]);

  return (
    <section className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-black text-white">
      {hasVideo ? (
        <video autoPlay muted loop playsInline poster={media.heroVideo.poster} className="absolute inset-0 h-full w-full object-cover">
          <source src={media.heroVideo.src} />
        </video>
      ) : (
        <AnimatePresence initial={false}>
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.8, ease: "easeInOut" }}>
            <Image src={slides[i].src} alt={slides[i].alt} fill priority={i === 0} sizes="100vw" className="kenburns object-cover" />
          </motion.div>
        </AnimatePresence>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/50" />

      <div className="container-x relative flex h-full flex-col justify-end pb-24 md:pb-28">
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="eyebrow mb-5 !text-[#d9b46c]">
          Menswear · Accessories
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display max-w-4xl text-[2.9rem] font-medium leading-[1.02] sm:text-7xl lg:text-8xl">
          Men deserve <em className="text-[#d9b46c]">fine</em> things too.
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 1 }} className="mt-6 max-w-md text-base text-white/75 md:text-lg">
          Clothes and accessories made to be worn with quiet confidence.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.8 }} className="mt-9 flex flex-wrap gap-4">
          <ButtonLink href="/shop" arrow>Shop the collection</ButtonLink>
          <ButtonLink href="#story" variant="outline">Our story</ButtonLink>
        </motion.div>
      </div>

      {/* slide dots */}
      {!hasVideo && (
        <div className="absolute bottom-8 right-5 z-10 flex gap-2 md:right-10">
          {slides.map((_, n) => (
            <button key={n} aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} className={`h-[3px] rounded-full transition-all duration-500 ${n === i ? "w-10 bg-[#d9b46c]" : "w-5 bg-white/40"}`} />
          ))}
        </div>
      )}
      <ChevronDown className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 animate-bounce text-white/60 md:block" />
    </section>
  );
}
