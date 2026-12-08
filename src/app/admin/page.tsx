import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getStoreSettings,
  listCategories,
  listEnquiries,
  queryProducts,
} from "@/lib/repository";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const [productsRes, categories, enquiries, settings] = await Promise.all([
    queryProducts({ includeUnpublished: true, pageSize: 48 }),
    listCategories(true),
    listEnquiries(),
    getStoreSettings(),
  ]);

  return (
    <AdminDashboardClient
      admin={admin}
      initialProducts={productsRes.products}
      initialCategories={categories}
      initialEnquiries={enquiries}
      initialSettings={settings}
    />
  );
}
