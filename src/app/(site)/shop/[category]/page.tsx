import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalog, type CategorySlug } from "@/lib/catalog";
import { ShopView } from "@/components/shop/shop-view";
import type { RawParams } from "@/lib/shop-query";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<RawParams> };
const valid = (c: string): c is CategorySlug => c in catalog;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  if (!valid(category)) return {};
  return { title: catalog[category].label, description: `Shop men's ${catalog[category].label.toLowerCase()}: ${catalog[category].subs.join(", ")}.` };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  if (!valid(category)) notFound();
  return <ShopView category={category} params={await searchParams} />;
}
