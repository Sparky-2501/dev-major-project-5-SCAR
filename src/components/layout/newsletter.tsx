"use client";
export function Newsletter() {
  return (
    <form className="mt-8 flex max-w-xs border-b border-line focus-within:border-gold" onSubmit={(e) => e.preventDefault()}>
      <input type="email" placeholder="Email for new drops" className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted/60" />
      <button className="text-sm text-gold">Join</button>
    </form>
  );
}
