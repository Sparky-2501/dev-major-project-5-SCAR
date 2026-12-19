"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { navLinks } from "@/lib/nav";
import { useCart } from "@/components/cart/cart-provider";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const [term, setTerm] = useState("");
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 60);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setMenu(false); setSearch(false); }, [pathname]);
  // is somebody logged in? (decides between "Login" and the account icon)
  useEffect(() => {
    let live = true;
    fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()).then((d) => live && setLoggedIn(!!d.user)).catch(() => live && setLoggedIn(false));
    return () => { live = false; };
  }, [pathname]);

  // over the dark hero (not scrolled, home) we force light text
  const overHero = isHome && !scrolled && !menu;
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${overHero ? "text-white" : "border-b border-line bg-bg/80 text-fg backdrop-blur-xl"}`}>
        <div className="container-x flex h-[4.5rem] items-center justify-between">
          <div className="flex items-center md:hidden">
            <button aria-label="Open menu" onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-fg/10"><Menu size={20} /></button>
          </div>
          <Logo onHero={overHero} size={30} />
          <nav className="hidden items-center gap-9 md:flex" aria-label="Main">
            {navLinks.map((l) => (
              <div key={l.label} className="group relative py-6">
                <Link href={l.href} className="text-sm tracking-wide transition hover:text-gold">{l.label}</Link>
                {l.sub.length > 0 && (
                  <div className="invisible absolute left-1/2 top-full w-48 -translate-x-1/2 translate-y-2 rounded-xl border border-line bg-card p-2 text-fg opacity-0 shadow-2xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {l.sub.map((s) => (
                      <Link key={s} href={`${l.href}?type=${encodeURIComponent(s.toLowerCase())}`} className="block rounded-lg px-3 py-2 text-sm hover:bg-bg-soft hover:text-gold">{s}</Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <button aria-label="Search" onClick={() => setSearch(true)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-fg/10"><Search size={18} /></button>
            <ThemeToggle />
            {loggedIn === false && (
              <Link href="/login" className="hidden h-9 items-center rounded-full border border-current/30 px-4 text-sm hover:bg-fg/10 sm:inline-flex">Login</Link>
            )}
            <Link href={loggedIn ? "/account" : "/login"} aria-label={loggedIn ? "My account" : "Login"} className={"relative grid h-10 w-10 place-items-center rounded-full hover:bg-fg/10 " + (loggedIn === false ? "sm:hidden" : "")}>
              <User size={18} />
              {loggedIn && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold" />}
            </Link>
            <Link href="/cart" aria-label="Cart" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-fg/10">
              <ShoppingBag size={18} />
              {count > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-gold-fg">{count}</span>}
            </Link>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div className={`fixed inset-0 z-50 bg-bg text-fg transition duration-500 md:hidden ${menu ? "visible opacity-100" : "invisible opacity-0"}`}>
        <div className="container-x flex h-[4.5rem] items-center justify-between">
          <Logo />
          <button aria-label="Close menu" onClick={() => setMenu(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-fg/10"><X size={22} /></button>
        </div>
        <div className="container-x mt-8 space-y-7">
          {navLinks.map((l) => (
            <div key={l.label}>
              <Link href={l.href} className="font-display text-4xl">{l.label}</Link>
              {l.sub.length > 0 && <p className="mt-1 text-sm text-muted">{l.sub.join(" · ")}</p>}
            </div>
          ))}
          <Link href={loggedIn ? "/account" : "/login"} className="block pt-4 text-sm text-gold">{loggedIn ? "My account" : "Login / Sign up"}</Link>
        </div>
      </div>

      {/* search overlay (UI only; Elasticsearch comes in step 2/3) */}
      <div className={`fixed inset-0 z-50 bg-bg/95 backdrop-blur-xl transition duration-300 ${search ? "visible opacity-100" : "invisible opacity-0"}`} onClick={() => setSearch(false)}>
        <div className="container-x pt-28" onClick={(e) => e.stopPropagation()}>
          <form onSubmit={(e) => { e.preventDefault(); const q = term.trim(); if (q) { setSearch(false); router.push(`/shop?q=${encodeURIComponent(q)}`); } }}>
            <label className="eyebrow">Search Scar</label>
            <input autoFocus={search} value={term} onChange={(e) => setTerm(e.target.value)} placeholder="chinos, joggers, watch…" className="mt-4 w-full border-b border-line bg-transparent pb-4 font-display text-4xl outline-none placeholder:text-muted/50 focus:border-gold md:text-6xl" />
          </form>
          <p className="mt-6 flex flex-wrap gap-x-2 gap-y-2 text-sm text-muted">Popular:
            {["Chinos", "Joggers", "Shirt", "Watch"].map((w) => (
              <Link key={w} href={`/shop?q=${w.toLowerCase()}`} onClick={() => setSearch(false)} className="rounded-full border border-line px-3 py-1 hover:border-gold hover:text-gold">{w}</Link>
            ))}
          </p>
        </div>
        <button aria-label="Close search" onClick={() => setSearch(false)} className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full hover:bg-fg/10"><X size={22} /></button>
      </div>
    </>
  );
}
