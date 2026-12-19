import type { Metadata } from "next";
import { CartView } from "@/components/checkout/cart-view";

export const metadata: Metadata = { title: "Your bag" };

export default function CartPage() {
  return (
    <div className="container-x pb-10 pt-28 md:pt-32">
      <p className="eyebrow mb-3">Shopping bag</p>
      <h1 className="font-display text-5xl font-medium md:text-6xl">Your bag</h1>
      <CartView />
    </div>
  );
}
