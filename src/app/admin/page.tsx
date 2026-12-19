import { isAdmin } from "@/lib/admin-auth";
import { getStore, usingMongo } from "@/lib/store";
import { cloudinaryOn } from "@/lib/upload";
import { LoginForm } from "@/components/admin/login-form";
import { Dashboard } from "@/components/admin/dashboard";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  if (!(await isAdmin())) return <LoginForm />;
  const products = await getStore().list();
  return <Dashboard products={products} db={usingMongo() ? "MongoDB" : "Local file (dev)"} images={cloudinaryOn() ? "Cloudinary" : "Local disk (dev)"} />;
}
