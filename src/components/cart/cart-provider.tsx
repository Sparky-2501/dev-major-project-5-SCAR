"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  key: string; // productId + size
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  qty: number;
  max: number; // stock for that size when it was added
};

type CartCtx = {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  replace: (items: CartItem[]) => void;
  ready: boolean;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE = "scar-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(STORAGE) || "[]")); } catch { /* ignore */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items, ready]);

  const add = useCallback((item: Omit<CartItem, "key">) => {
    const key = `${item.productId}:${item.size}`;
    setItems((cur) => {
      const found = cur.find((i) => i.key === key);
      if (found) return cur.map((i) => (i.key === key ? { ...i, max: item.max, price: item.price, qty: Math.min(item.max, i.qty + item.qty) } : i));
      return [...cur, { ...item, key, qty: Math.min(item.max, item.qty) }];
    });
  }, []);
  const setQty = useCallback((key: string, qty: number) => setItems((c) => c.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(i.max, qty)) } : i))), []);
  const remove = useCallback((key: string) => setItems((c) => c.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);
  const replace = useCallback((next: CartItem[]) => setItems(next), []);

  const value = useMemo<CartCtx>(() => ({
    items, add, setQty, remove, clear, replace, ready,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + i.qty * i.price, 0),
  }), [items, add, setQty, remove, clear, replace, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}
