"use client";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const options = [
  { value: "system", label: "System", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
] as const;

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const Current = !mounted ? Monitor : resolvedTheme === "dark" ? Moon : Sun;
  return (
    <div ref={ref} className="relative">
      <button aria-label="Change theme" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-fg/10">
        <Current size={18} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-50 w-40 overflow-hidden rounded-xl border border-line bg-card p-1 text-fg shadow-2xl">
          {options.map(({ value, label, Icon }) => (
            <button key={value} role="menuitemradio" aria-checked={mounted && theme === value}
              onClick={() => { setTheme(value); setOpen(false); }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition hover:bg-bg-soft ${mounted && theme === value ? "text-gold" : ""}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
