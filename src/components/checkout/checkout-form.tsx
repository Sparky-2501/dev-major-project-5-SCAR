"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { useSyncedCart } from "./use-synced-cart";
import { addressSchema, customerSchema } from "@/lib/order-schema";
import { INDIAN_STATES } from "@/lib/india";
import { inr } from "@/lib/sample-products";
import { shippingFor } from "@/lib/pricing";
import { isLocalUpload } from "@/lib/product-view";

const input = "mt-2 w-full rounded-xl border bg-bg px-4 py-3 text-sm outline-none transition focus:border-gold";
type Errors = Record<string, string>;

export function CheckoutForm({ user }: { user: { email: string; name: string; phone: string } }) {
  const router = useRouter();
  const { items, total, clear, notes, checked, ready } = useSyncedCart();
  const [v, setV] = useState({ name: user.name, phone: user.phone, email: user.email, line1: "", line2: "", city: "", state: "", pincode: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const shipping = shippingFor(total);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setV((s) => ({ ...s, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: "" })); };

  if (!ready || !checked) return <div className="mt-16 h-64 animate-pulse rounded-2xl bg-bg-soft" />;
  if (items.length === 0) {
    return (
      <div className="mx-auto mt-16 max-w-md py-10 text-center">
        <p className="font-display text-4xl">Nothing to check out</p>
        <p className="mt-3 text-muted">Your bag is empty.</p>
        <Link href="/shop" className="mt-8 inline-block rounded-full bg-gold px-8 py-3.5 text-sm font-medium text-gold-fg">Browse the collection</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    const c = customerSchema.safeParse({ name: v.name, phone: v.phone, email: user.email });
    const a = addressSchema.safeParse({ line1: v.line1, line2: v.line2, city: v.city, state: v.state, pincode: v.pincode });
    const errs: Errors = {};
    for (const r of [c, a]) if (!r.success) for (const issue of r.error.issues) errs[String(issue.path[0])] ??= issue.message;
    setErrors(errs);
    if (Object.keys(errs).length || !c.success || !a.success) {
      document.querySelector<HTMLElement>("[data-invalid=true]")?.focus();
      return;
    }
    setBusy(true);
    const res = await fetch("/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer: c.data, address: a.data, items: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })), payment: "test" }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) { clear(); router.push(`/order/${json.id}`); return; }
    if (res.status === 401) { router.push("/login?next=/checkout"); return; } // session ended
    setBusy(false);
    setServerError(json.error || "Something went wrong. Please try again.");
    if (res.status === 409) setTimeout(() => router.push("/cart"), 2500); // cart page re-syncs stock
  }

  const field = (k: keyof typeof v, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={k} className="text-xs uppercase tracking-widest text-muted">{label}</label>
      <input id={k} value={v[k]} onChange={set(k)} data-invalid={!!errors[k]} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined}
        className={`${input} ${errors[k] ? "border-red-500" : "border-line"}`} {...props} />
      {errors[k] && <p id={`${k}-err`} className="mt-1.5 text-xs text-red-500">{errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
      <div className="space-y-8">
        {notes.length > 0 && <div role="status" className="space-y-1 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-500">{notes.map((n) => <p key={n}>{n}</p>)}</div>}

        <section>
          <h2 className="font-display text-3xl">Contact</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">{field("name", "Full name", { autoComplete: "name" })}</div>
            {field("phone", "Mobile number", { autoComplete: "tel", inputMode: "tel", placeholder: "10-digit number", maxLength: 16 })}
            <div>
              <label htmlFor="email" className="text-xs uppercase tracking-widest text-muted">Email</label>
              <input id="email" value={user.email} readOnly aria-describedby="email-note" className={`${input} cursor-not-allowed border-line text-muted`} />
              <p id="email-note" className="mt-1.5 text-xs text-muted">Verified. Order updates are sent here.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-3xl">Delivery address</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">{field("line1", "House no., building, street", { autoComplete: "address-line1" })}</div>
            <div className="sm:col-span-2">{field("line2", "Area, landmark (optional)", { autoComplete: "address-line2" })}</div>
            {field("city", "City", { autoComplete: "address-level2" })}
            {field("pincode", "Pincode", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 })}
            <div className="sm:col-span-2">
              <label htmlFor="state" className="text-xs uppercase tracking-widest text-muted">State</label>
              <select id="state" value={v.state} onChange={set("state")} data-invalid={!!errors.state} autoComplete="address-level1" className={`${input} ${errors.state ? "border-red-500" : "border-line"}`}>
                <option value="">Choose state</option>
                {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
              {errors.state && <p className="mt-1.5 text-xs text-red-500">{errors.state}</p>}
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-3xl">Payment</h2>
          <div className="mt-5 rounded-2xl border border-gold/60 bg-gold/5 p-5">
            <div className="flex items-start gap-3">
              <span className="mt-1 grid h-5 w-5 place-items-center rounded-full border-2 border-gold"><span className="h-2.5 w-2.5 rounded-full bg-gold" /></span>
              <div>
                <p className="font-medium">Test payment</p>
                <p className="mt-1 text-sm text-muted">This is a demo store. No real money is charged and no card details are asked for. A real payment option will be added at launch.</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-line bg-card p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl">Your order</h2>
        <ul className="mt-5 space-y-4">
          {items.map((i) => (
            <li key={i.key} className="flex gap-3">
              <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-lg bg-bg-soft">
                {i.image && <Image src={i.image} alt="" fill sizes="56px" unoptimized={isLocalUpload(i.image)} className="object-cover" />}
                <span className="absolute -right-0 -top-0 grid h-5 min-w-5 place-items-center rounded-bl-lg bg-gold px-1 text-[10px] font-semibold text-gold-fg">{i.qty}</span>
              </div>
              <div className="min-w-0 flex-1 text-sm"><p className="truncate">{i.name}</p><p className="text-muted">{i.size}</p></div>
              <p className="text-sm">{inr(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{inr(total)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{shipping === 0 ? "Free" : inr(shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-4 text-base font-medium"><dt>Total</dt><dd>{inr(total + shipping)}</dd></div>
        </dl>
        {serverError && <p role="alert" className="mt-5 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-500">{serverError}</p>}
        <button disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gold py-4 text-sm font-medium text-gold-fg transition hover:brightness-110 disabled:opacity-60">
          <Lock size={15} />{busy ? "Placing your order…" : `Place order · ${inr(total + shipping)}`}
        </button>
        <p className="mt-3 text-center text-xs text-muted">By placing this order you agree to our Terms and Refund policy.</p>
      </aside>
    </form>
  );
}
