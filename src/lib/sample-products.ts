// Temporary demo data. In step 3 products come from MongoDB via the admin page.
export type DemoProduct = { id: string; name: string; category: string; price: number; image: string; tag?: string };
export const demoProducts: DemoProduct[] = [
  { id: "1", name: "Heavyweight Boxy Tee", category: "T-shirts", price: 1499, image: "/media/product-1.webp", tag: "New" },
  { id: "2", name: "Linen Camp Shirt", category: "Shirts", price: 2299, image: "/media/product-2.webp" },
  { id: "3", name: "Festive Cotton Kurta", category: "Kurtas", price: 2799, image: "/media/product-3.webp", tag: "New" },
  { id: "4", name: "Tapered Joggers", category: "Joggers", price: 1799, image: "/media/product-4.webp" },
  { id: "5", name: "Slim Fit Chinos", category: "Chinos", price: 2199, image: "/media/product-5.webp" },
  { id: "6", name: "Steel Minimal Watch", category: "Watches", price: 3999, image: "/media/product-6.webp", tag: "Few left" },
];
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
