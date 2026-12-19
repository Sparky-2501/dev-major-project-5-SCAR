import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/store";
import { OrdersTable } from "@/components/admin/orders-table";

export const dynamic = "force-dynamic";

export default async function AdminOrders() {
  if (!(await isAdmin())) redirect("/admin");
  const orders = await getStore().listOrders();
  return (
    <div className="container-x py-8">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold"><ArrowLeft size={15} />All products</Link>
      <h1 className="font-display mt-3 text-4xl">Orders</h1>
      <OrdersTable orders={orders} />
    </div>
  );
}
