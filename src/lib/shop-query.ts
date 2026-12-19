import type { Product } from "./types";
import { totalStock } from "./types";
import { catalog, type CategorySlug } from "./catalog";
import { searchProducts } from "./search";

export type RawParams = Record<string, string | string[] | undefined>;
export type ShopFilters = { q: string; type: string; size: string; max: number; sort: "relevance" | "new" | "price-asc" | "price-desc" };

export const PRICE_STEPS = [1000, 2000, 3000, 5000];
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseFilters(raw: RawParams): ShopFilters {
  const sort = one(raw.sort);
  const max = Number(one(raw.max));
  return {
    q: one(raw.q).trim().slice(0, 60),
    type: one(raw.type).toLowerCase(),
    size: one(raw.size),
    max: PRICE_STEPS.includes(max) ? max : 0,
    sort: sort === "new" || sort === "price-asc" || sort === "price-desc" ? sort : "relevance",
  };
}

export function applyFilters(all: Product[], f: ShopFilters, category?: CategorySlug) {
  let list = category ? all.filter((p) => p.category === category) : all;
  const hasQuery = !!f.q;
  if (hasQuery) list = searchProducts(list, f.q);
  if (f.type) list = list.filter((p) => p.subcategory.toLowerCase() === f.type);
  if (f.size) list = list.filter((p) => p.sizes.some((s) => s.label === f.size && s.stock > 0));
  if (f.max) list = list.filter((p) => p.price <= f.max);

  const sort = f.sort === "relevance" ? (hasQuery ? "relevance" : "new") : f.sort;
  if (sort === "new") list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  // sold-out items go last, otherwise order is kept
  return [...list].sort((a, b) => Number(totalStock(a) === 0) - Number(totalStock(b) === 0));
}

export function subcategoriesFor(category?: CategorySlug): string[] {
  return category ? [...catalog[category].subs] : [];
}

export function sizesIn(products: Product[]): string[] {
  const order = ["S", "M", "L", "XL", "XXL"];
  const set = new Set(products.flatMap((p) => p.sizes.filter((s) => s.stock > 0).map((s) => s.label)));
  return [...set].filter((s) => s !== "One size").sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b));
}
