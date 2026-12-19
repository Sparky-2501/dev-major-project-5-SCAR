import type { Product } from "./types";
import { catalog } from "./catalog";

/**
 * Small typo-tolerant search (no external service).
 * "chnios" -> chinos, "tshirt" -> T-shirts, "pants" -> trackpants / chinos / jeans.
 * It handles a few hundred products easily. Elasticsearch can replace it later
 * without touching the pages: just keep the same `searchProducts` signature.
 */

const SYNONYMS: Record<string, string[]> = {
  tee: ["tshirt"], tees: ["tshirt"], tshirt: ["tshirt"],
  pant: ["trackpant", "jogger", "chino", "jean"], trouser: ["chino"], trousers: ["chino"],
  track: ["trackpant"], tracksuit: ["trackpant"], jogger: ["jogger", "trackpant"],
  kurti: ["kurta"], panjabi: ["kurta"],
  chain: ["necklace"], pendant: ["necklace"],
  band: ["bracelet"], wristband: ["bracelet"], handband: ["bracelet"], cuff: ["bracelet"],
  timepiece: ["watch"], denim: ["jean"], purse: ["wallet"],
};

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9\s-]/g, " ");

function stem(w: string): string {
  if (w.length > 3 && w.endsWith("es") && /(ch|sh|x|ss)$/.test(w.slice(0, -2))) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function words(s: string): string[] {
  const parts = norm(s).split(/[\s-]+/).filter(Boolean);
  const out = parts.map(stem);
  const compact = norm(s).replace(/[\s-]+/g, "");
  if (parts.length > 1 && compact.length <= 20) out.push(stem(compact)); // "t-shirts" -> "tshirt"
  return out;
}

/** Optimal string alignment distance: counts a swapped pair of letters as one typo. */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

type Indexed = { strong: Set<string>; weak: Set<string> };

function index(p: Product): Indexed {
  const strong = new Set<string>([
    ...words(p.name), ...words(p.subcategory), ...words(catalog[p.category].label), ...p.tags.flatMap(words),
  ]);
  const weak = new Set<string>(words(p.description));
  return { strong, weak };
}

function scoreToken(alts: string[], idx: Indexed): number {
  let best = 0;
  for (const q of alts) {
    for (const [set, weight] of [[idx.strong, 1], [idx.weak, 0.35]] as const) {
      for (const term of set) {
        let s = 0;
        if (term === q) s = 3;
        else if (q.length >= 3 && term.startsWith(q)) s = 2;
        else if (q.length >= 4 && distance(q, term) <= (q.length >= 7 ? 2 : 1)) s = 1.5;
        if (s * weight > best) best = s * weight;
      }
    }
  }
  return best;
}

export function searchProducts(products: Product[], query: string): Product[] {
  const tokens = norm(query).split(/\s+/).filter(Boolean).map(stem);
  if (!tokens.length) return products;
  const alts = tokens.map((t) => [t, ...(SYNONYMS[t] ?? [])]);
  return products
    .map((p) => {
      const idx = index(p);
      let total = 0;
      for (const a of alts) {
        const s = scoreToken(a, idx);
        if (s === 0) return { p, score: 0 }; // every word must match something
        total += s;
      }
      return { p, score: total };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || b.p.createdAt.localeCompare(a.p.createdAt))
    .map((r) => r.p);
}
