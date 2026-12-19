import Link from "next/link";
import Image from "next/image";
import { media } from "@/lib/media";
import { navLinks } from "@/lib/nav";
import { Newsletter } from "./newsletter";

const help = ["Size guide", "Shipping", "Returns & refunds", "Contact"];
const legal = ["Terms", "Privacy", "Refund policy", "Shipping policy"];

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-line bg-bg-soft">
      {/* big faded lion watermark */}
      <Image src={media.logo.onLight} alt="" width={520} height={520} aria-hidden className="pointer-events-none absolute -right-24 -top-10 w-[28rem] opacity-[0.05] dark:hidden" />
      <Image src={media.logo.onDark} alt="" width={520} height={520} aria-hidden className="pointer-events-none absolute -right-24 -top-10 hidden w-[28rem] opacity-[0.05] dark:block" />
      <div className="container-x relative py-16">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-3xl tracking-[0.18em]">SCAR</p>
            <p className="mt-4 max-w-xs font-display text-xl italic text-muted">Men deserve fine things too.</p>
            <Newsletter />
          </div>
          <div>
            <p className="eyebrow mb-4">Shop</p>
            <ul className="space-y-2.5 text-sm text-muted">
              {navLinks.map((l) => <li key={l.label}><Link href={l.href} className="hover:text-gold">{l.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4">Help</p>
            <ul className="space-y-2.5 text-sm text-muted">{help.map((h) => <li key={h}><Link href="#" className="hover:text-gold">{h}</Link></li>)}</ul>
          </div>
          <div>
            <p className="eyebrow mb-4">Legal</p>
            <ul className="space-y-2.5 text-sm text-muted">{legal.map((h) => <li key={h}><Link href="#" className="hover:text-gold">{h}</Link></li>)}</ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-muted md:flex-row">
          <p>© 2026 Scar. All rights reserved.</p>
          <p>Made for men who care how they show up.</p>
        </div>
      </div>
    </footer>
  );
}
