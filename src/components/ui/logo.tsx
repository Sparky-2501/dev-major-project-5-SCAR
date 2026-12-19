import Link from "next/link";
import Image from "next/image";
import { media } from "@/lib/media";

export function Logo({ className = "", size = 34, onHero = false }: { className?: string; size?: number; onHero?: boolean }) {
  return (
    <Link href="/" aria-label="Scar home" className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* two images; CSS decides which one shows so there is no theme flash */}
      <Image src={media.logo.onLight} alt="" width={size} height={size} className={`h-auto w-auto dark:hidden ${onHero ? "hidden" : ""}`} style={{ height: size, width: "auto" }} priority />
      <Image src={media.logo.onDark} alt="" width={size} height={size} className={`h-auto w-auto hidden dark:block ${onHero ? "!block" : ""}`} style={{ height: size, width: "auto" }} priority />
      <span className="font-display text-xl font-semibold tracking-[0.18em] sm:text-2xl">SCAR</span>
    </Link>
  );
}
