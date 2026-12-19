"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isLocalUpload } from "@/lib/product-view";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const touch = useRef(0);
  const go = (n: number) => setI((n + images.length) % images.length);

  if (!images.length) return <div className="grid aspect-[4/5] place-items-center rounded-2xl bg-bg-soft text-sm text-muted">No photo yet</div>;

  return (
    <div className="grid gap-3 md:grid-cols-[5rem_1fr]">
      {images.length > 1 && (
        <div className="no-scrollbar order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col md:overflow-visible">
          {images.map((src, n) => (
            <button key={src} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`} aria-current={n === i}
              className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border transition md:w-full ${n === i ? "border-gold" : "border-transparent opacity-60 hover:opacity-100"}`}>
              <Image src={src} alt="" fill sizes="80px" unoptimized={isLocalUpload(src)} className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="group relative order-1 aspect-[4/5] overflow-hidden rounded-2xl bg-bg-soft md:order-2 md:cursor-zoom-in"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50 && images.length > 1) go(i + (d < 0 ? 1 : -1)); }}>
        <Image key={images[i]} src={images[i]} alt={`${name} — photo ${i + 1}`} fill priority sizes="(min-width:768px) 45vw, 100vw" unoptimized={isLocalUpload(images[i])}
          style={{ transformOrigin: origin }} className="object-cover transition-transform duration-300 md:group-hover:scale-[1.8]" />
        {images.length > 1 && (
          <>
            <button aria-label="Previous photo" onClick={() => go(i - 1)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-bg/80 backdrop-blur md:opacity-0 md:transition md:group-hover:opacity-100"><ChevronLeft size={18} /></button>
            <button aria-label="Next photo" onClick={() => go(i + 1)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-bg/80 backdrop-blur md:opacity-0 md:transition md:group-hover:opacity-100"><ChevronRight size={18} /></button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 md:hidden">
              {images.map((_, n) => <span key={n} className={`h-1.5 rounded-full transition-all ${n === i ? "w-5 bg-gold" : "w-1.5 bg-white/60"}`} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
