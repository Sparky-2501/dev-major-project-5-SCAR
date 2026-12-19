import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { AccountView } from "@/components/auth/account-view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const orders = await getStore().listOrdersByUser(user.id, user.email);
  return (
    <div className="container-x pb-10 pt-28 md:pt-32">
      <p className="eyebrow mb-3">My account</p>
      <h1 className="font-display text-5xl font-medium md:text-6xl">{user.name ? `Hello, ${user.name.split(" ")[0]}` : "Hello"}</h1>
      <AccountView user={{ email: user.email, name: user.name ?? "", phone: user.phone ?? "" }} orders={orders} />
    </div>
  );
}
