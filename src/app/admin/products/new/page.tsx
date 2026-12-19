import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProduct() {
  if (!(await isAdmin())) redirect("/admin");
  return <ProductForm />;
}
