import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/checkout");
  return (
    <div className="container-x pb-10 pt-28 md:pt-32">
      <p className="eyebrow mb-3">Secure checkout</p>
      <h1 className="font-display text-5xl font-medium md:text-6xl">Checkout</h1>
      <CheckoutForm user={{ email: user.email, name: user.name ?? "", phone: user.phone ?? "" }} />
    </div>
  );
}
