import type { Product } from "./types";
import { totalStock } from "./types";
import { demoProducts } from "./sample-products";

/** The small shape the product card needs. */
export type CardProduct = {
  slug: string;
  name: string;
  subcategory: string;
  price: number;
  mrp?: number;
  image: string;
  stock: number;
  isNew?: boolean;
  href?: string;
};

const NEW_DAYS = 14;

export function toCard(p: Product): CardProduct {
  return {
    slug: p.slug,
    name: p.name,
    subcategory: p.subcategory,
    price: p.price,
    mrp: p.mrp,
    image: p.images[0] ?? "",
    stock: totalStock(p),
    isNew: Date.now() - new Date(p.createdAt).getTime() < NEW_DAYS * 86_400_000,
  };
}

/** Placeholder cards for the home page until you add real products in /admin. */
export const demoCards: CardProduct[] = demoProducts.map((d) => ({
  slug: d.id, name: d.name, subcategory: d.category, price: d.price, image: d.image,
  stock: d.tag === "Few left" ? 2 : 10, isNew: d.tag === "New", href: "/shop",
}));

export const isLocalUpload = (src: string) => src.startsWith("/api/media/");
