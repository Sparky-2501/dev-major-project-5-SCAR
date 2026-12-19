"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";

const errorText: Record<string, string> = {
  google_off: "Google login is not set up yet. Use the email code instead.",
  google_failed: "Google login did not work. Please try again or use the email code.",
  google_unverified: "That Google account has no verified email.",
};

export function LoginForm({ next, google, initialError }: { next: string; google: boolean; initialError?: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState(initialError ? errorText[initialError] ?? "" : "");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [devCode, setDevCode] = useState("");
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  useEffect(() => { if (step === "code") codeRef.current?.focus(); }, [step]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true); setError("");
    const res = await fetch("/api/auth/otp/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) { setStep("code"); setWait(60); setCode(""); setDevCode(j.devCode ?? ""); return; }
    if (res.status === 429 && j.retryAfter) { setStep("code"); setWait(j.retryAfter); }
    setError(j.error || "Something went wrong.");
  }

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    if (code.length !== 6) return;
    setBusy(true); setError("");
    const res = await fetch("/api/auth/otp/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, code, next }) });
    const j = await res.json().catch(() => ({}));
    if (res.ok) { router.push(j.next || "/account"); router.refresh(); return; }
    setBusy(false); setError(j.error || "Something went wrong."); setCode("");
    codeRef.current?.focus();
  }

  const btn = "w-full rounded-full bg-gold py-4 text-sm font-medium text-gold-fg transition hover:brightness-110 disabled:opacity-50";
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-line bg-card p-8 shadow-2xl md:p-10">
      {step === "email" ? (
        <form onSubmit={send} noValidate>
          <p className="eyebrow">Welcome</p>
          <h1 className="font-display mt-3 text-4xl leading-tight">Log in or sign up</h1>
          <p className="mt-3 text-sm text-muted">We will email you a 6-digit code. No password to remember.</p>
          <label htmlFor="email" className="mt-8 block text-xs uppercase tracking-widest text-muted">Email</label>
          <div className="mt-2 flex items-center gap-3 rounded-xl border border-line bg-bg px-4 focus-within:border-gold">
            <Mail size={16} className="text-muted" />
            <input id="email" type="email" autoFocus autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent py-3.5 outline-none" placeholder="you@example.com" />
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-red-500">{error}</p>}
          <button disabled={busy || !email} className={`${btn} mt-6`}>{busy ? "Sending…" : "Send code"}</button>
          {google && (
            <>
              <div className="my-6 flex items-center gap-4 text-xs text-muted"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
              <a href={`/api/auth/google?next=${encodeURIComponent(next)}`} className="flex w-full items-center justify-center gap-3 rounded-full border border-line py-3.5 text-sm transition hover:border-gold">
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" /><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 010-9.4l-7.9-6.1a24 24 0 000 21.6l7.9-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg>
                Continue with Google
              </a>
            </>
          )}
        </form>
      ) : (
        <form onSubmit={verify}>
          <button type="button" onClick={() => { setStep("email"); setError(""); }} className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold"><ArrowLeft size={14} />Change email</button>
          <h1 className="font-display mt-5 text-4xl leading-tight">Enter your code</h1>
          <p className="mt-3 text-sm text-muted">We sent a 6-digit code to <span className="text-fg">{email}</span>. It works for 10 minutes.</p>
          {devCode && <p className="mt-4 rounded-xl border border-gold/50 bg-gold/10 p-3 text-sm">Development mode: no email is sent. Your code is <b className="font-mono tracking-widest text-gold">{devCode}</b></p>}
          <label htmlFor="code" className="sr-only">6-digit code</label>
          <input id="code" ref={codeRef} value={code} onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 6); setCode(v); if (v.length === 6) setTimeout(() => document.getElementById("verify")?.click(), 50); }}
            inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••"
            className="mt-6 w-full rounded-xl border border-line bg-bg py-4 text-center font-mono text-3xl tracking-[0.5em] outline-none placeholder:text-muted/40 focus:border-gold" />
          {error && <p role="alert" className="mt-3 text-sm text-red-500">{error}</p>}
          <button id="verify" disabled={busy || code.length !== 6} className={`${btn} mt-6`}>{busy ? "Checking…" : "Verify and continue"}</button>
          <p className="mt-5 text-center text-sm text-muted">
            {wait > 0 ? `Send a new code in ${wait}s` : <button type="button" onClick={() => send()} className="text-gold underline underline-offset-4">Send a new code</button>}
          </p>
        </form>
      )}
    </div>
  );
}
