"use client";
import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { media } from "@/lib/media";

/**
 * Pinned section. As you scroll, the background image and the text change
 * panel by panel. After the last panel the page continues normally.
 */
export function ScrollStory({ portrait = [] }: { portrait?: boolean[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const panels = media.story;
  const tall = portrait.some(Boolean);

  // useLayoutEffect: GSAP puts the pinned section inside its own wrapper; it must be
  // undone BEFORE React removes the page, otherwise React throws "removeChild" errors.
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      const imgs = gsap.utils.toArray<HTMLElement>(".st-img");
      const texts = gsap.utils.toArray<HTMLElement>(".st-text");
      const bars = gsap.utils.toArray<HTMLElement>(".st-bar");
      gsap.set(imgs.slice(1), { opacity: 0 });
      gsap.set(texts.slice(1), { opacity: 0, y: 40 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: wrap.current, pin: root.current, start: "top top", end: `+=${panels.length * 100}%`, scrub: 0.6, anticipatePin: 1 },
      });
      panels.forEach((_, n) => {
        if (n === 0) return;
        tl.to(texts[n - 1], { opacity: 0, y: -40, duration: 0.5 }, n)
          .to(imgs[n], { opacity: 1, duration: 0.6 }, n - 0.1)
          .fromTo(imgs[n], { scale: 1.12 }, { scale: 1, duration: 1.2 }, n - 0.1)
          .to(texts[n], { opacity: 1, y: 0, duration: 0.6 }, n + 0.3)
          .to(bars[n], { scaleX: 1, duration: 0.5 }, n);
      });
      tl.to({}, { duration: 0.6 }); // hold on the last panel
      gsap.set(bars[0], { scaleX: 1 });
    }, wrap);
    return () => ctx.revert();
  }, [panels]);

  return (
    <div ref={wrap} className="relative h-[100svh] w-full">
    <section id="story" ref={root} className="relative h-[100svh] w-full overflow-hidden bg-black text-white">
      {panels.map((p, n) => (
        <div key={p.src} className="st-img absolute inset-0">
          {portrait[n] ? (
            <>
              {/* tall photo: on phones it fills the screen; on desktop it sits in a frame
                  on the right, over a blurred, darkened copy of itself */}
              <Image src={p.src} alt="" fill sizes="100vw" aria-hidden className="hidden scale-110 object-cover opacity-60 blur-3xl md:block" priority={n === 0} />
              <Image src={p.src} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover md:!inset-y-[7vh] md:!left-auto md:!right-[7vw] md:!h-[86vh] md:!w-[min(48.4vh,36vw)] md:rounded-2xl md:shadow-2xl" priority={n === 0} />
            </>
          ) : (
            <Image src={p.src} alt="" fill sizes="100vw" className="object-cover" priority={n === 0} />
          )}
        </div>
      ))}
      {tall && <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 to-transparent md:hidden" />}
      <div className={`absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10 ${portrait.some(Boolean) ? "md:from-black/70 md:via-black/20 md:to-transparent" : ""}`} />

      <div className={`container-x relative flex h-full ${tall ? "items-end pb-28 md:items-center md:pb-0" : "items-center"}`}>
        <div className={`relative w-full max-w-2xl ${tall ? "max-md:h-64" : ""}`}>
          {panels.map((p, n) => (
            <div key={p.title} className={`st-text ${n === 0 && !tall ? "" : "absolute inset-0 flex flex-col justify-center max-md:justify-end"}`}>
              <p className="eyebrow mb-5 !text-[#d9b46c]">{p.kicker}</p>
              <h2 className="font-display text-5xl font-medium leading-[1.05] md:text-7xl">{p.title}</h2>
              <p className="mt-6 max-w-md text-base text-white/75 md:text-lg">{p.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* progress */}
      <div className="absolute bottom-10 left-1/2 flex w-[min(24rem,80vw)] -translate-x-1/2 gap-2">
        {panels.map((_, n) => (
          <div key={n} className="h-[2px] flex-1 bg-white/25">
            <div className="st-bar h-full origin-left bg-[#d9b46c]" style={{ transform: n === 0 ? "scaleX(1)" : "scaleX(0)" }} />
          </div>
        ))}
      </div>
    </section>
    </div>
  );
}
