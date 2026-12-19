import type { MetadataRoute } from "next";
import { getStore } from "@/lib/store";
import { categorySlugs } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const pages: MetadataRoute.Sitemap = [{ url: base }, { url: `${base}/shop` }, ...categorySlugs.map((c) => ({ url: `${base}/shop?category=${c}` }))];
  try {
    const live = await getStore().list({ status: "live" });
    return [...pages, ...live.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt }))];
  } catch { return pages; }
}
