import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed";
import InventoryPage from "@/components/InventoryPage";

export const dynamic = "force-dynamic";

export default async function UserPage() {
  const user = await getUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role === "admin") {
    redirect("/admin");
  }

  await seedDatabase();

  return <InventoryPage user={user} />;
}
