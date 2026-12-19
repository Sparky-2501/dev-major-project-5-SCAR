"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Lock } from "lucide-react";
import { media } from "@/lib/media";

export function LoginForm() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (res.ok) { router.refresh(); return; }
    setErr((await res.json().catch(() => ({}))).error || "Something went wrong");
    setBusy(false);
  }

  return (
    <div className="grid min-h-screen place-items-center px-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-line bg-card p-8 shadow-2xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src={media.logo.onLight} alt="" width={64} height={64} className="h-16 w-auto dark:hidden" />
          <Image src={media.logo.onDark} alt="" width={64} height={64} className="hidden h-16 w-auto dark:block" />
          <h1 className="font-display mt-4 text-3xl tracking-[0.18em]">SCAR</h1>
          <p className="eyebrow mt-2">Admin</p>
        </div>
        <label className="text-xs text-muted" htmlFor="pw">Password</label>
        <div className="mt-2 flex items-center gap-3 rounded-xl border border-line bg-bg px-4 focus-within:border-gold">
          <Lock size={16} className="text-muted" />
          <input id="pw" type="password" autoFocus autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className="w-full bg-transparent py-3.5 outline-none" />
        </div>
        {err && <p role="alert" className="mt-3 text-sm text-red-500">{err}</p>}
        <button disabled={busy || !pw} className="mt-6 w-full rounded-full bg-gold py-3.5 text-sm font-medium text-gold-fg transition hover:brightness-110 disabled:opacity-50">
          {busy ? "Checking…" : "Enter"}
        </button>
      </form>
    </div>
  );
}
