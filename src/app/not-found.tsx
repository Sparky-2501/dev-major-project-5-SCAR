import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="grid min-h-[70vh] place-items-center px-5 pt-24 text-center">
        <div>
          <p className="eyebrow">Error 404</p>
          <h1 className="font-display mt-4 text-6xl md:text-7xl">Lost your way?</h1>
          <p className="mx-auto mt-4 max-w-sm text-muted">That page doesn&apos;t exist, or the piece has been taken down.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/" className="rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-gold-fg hover:brightness-110">Go home</Link>
            <Link href="/shop" className="rounded-full border border-line px-7 py-3.5 text-sm hover:border-gold">Shop</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
