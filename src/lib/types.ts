import type { CategorySlug } from "./catalog";

export type SizeStock = { label: string; stock: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  subcategory: string;
  price: number; // rupees
  mrp?: number; // crossed-out price, optional
  description: string;
  details: string[];
  sizes: SizeStock[];
  images: string[];
  tags: string[];
  status: "live" | "draft";
  createdAt: string;
  updatedAt: string;
};

export const totalStock = (p: Pick<Product, "sizes">) => p.sizes.reduce((n, s) => n + s.stock, 0);
