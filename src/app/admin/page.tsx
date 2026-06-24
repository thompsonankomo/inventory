import { redirect } from "next/navigation";
import { getUser, requireAdmin } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed";
import InventoryPage from "@/components/InventoryPage";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    redirect("/user");
  }

  await seedDatabase();

  return <InventoryPage user={user} />;
}
