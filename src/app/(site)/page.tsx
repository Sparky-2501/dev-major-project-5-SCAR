import { media } from "@/lib/media";
import { isPortraitMap } from "@/lib/image-info";
import { getStore } from "@/lib/store";
import { totalStock } from "@/lib/types";
import { demoCards, toCard } from "@/lib/product-view";
import { Hero } from "@/components/home/hero";
import { ScrollStory } from "@/components/home/scroll-story";
import { Categories } from "@/components/home/categories";
import { NewArrivals } from "@/components/home/new-arrivals";
import { Promise } from "@/components/home/promise";
import { Manifesto } from "@/components/home/manifesto";

export const dynamic = "force-dynamic";

export default async function Home() {
  const portrait = await isPortraitMap(media.story.map((p) => p.src));
  // newest live products from the admin; demo cards until you add some
  const live = await getStore().list({ status: "live" }).catch(() => []);
  const inStock = [...live].sort((a, b) => Number(totalStock(a) === 0) - Number(totalStock(b) === 0)); // sold out last
  const arrivals = inStock.length ? inStock.slice(0, 8).map(toCard) : demoCards;
  return (
    <>
      <Hero />
      <ScrollStory portrait={portrait} />
      <Categories />
      <NewArrivals products={arrivals} />
      <Promise />
      <Manifesto />
    </>
  );
}
