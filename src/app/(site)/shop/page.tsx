import type { Metadata } from "next";
import { ShopView } from "@/components/shop/shop-view";
import type { RawParams } from "@/lib/shop-query";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop", description: "Men's clothing and accessories: T-shirts, shirts, kurtas, joggers, chinos, watches and more." };

export default async function ShopPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  return <ShopView params={await searchParams} />;
}
