import { db } from "@/db";
import { users, boards } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function seedDatabase() {
  try {
    const adminEmail = "admin@masterspaint.com";
    const userEmail = "user@masterspaint.com";

    // Ensure admin account exists with correct role and password
    const adminRows = await db
      .select()
      .from(users)
      .where(eq(users.email, adminEmail))
      .limit(1);

    const adminPassword = await bcrypt.hash("admin123", 12);

    if (adminRows.length === 0) {
      await db.insert(users).values({
        email: adminEmail,
        password: adminPassword,
        name: "Admin User",
        role: "admin",
      });
      console.log("Created admin user");
    } else if (adminRows[0].role !== "admin") {
      await db
        .update(users)
        .set({ role: "admin", password: adminPassword, name: "Admin User" })
        .where(eq(users.email, adminEmail));
      console.log("Fixed admin user role and password");
    }

    // Ensure regular user account exists
    const userRows = await db
      .select()
      .from(users)
      .where(eq(users.email, userEmail))
      .limit(1);

    const userPassword = await bcrypt.hash("user123", 12);

    if (userRows.length === 0) {
      await db.insert(users).values({
        email: userEmail,
        password: userPassword,
        name: "Regular User",
        role: "user",
      });
      console.log("Created regular user");
    }

    // Seed boards if empty
    const boardCount = await db.select().from(boards).limit(1);

    if (boardCount.length === 0) {
      await db.insert(boards).values([
        {
          name: "Premium Birch Plywood",
          type: "Plywood",
          thickness: "18mm",
          dimensions: "2440mm x 1220mm",
          quantity: 45,
          price: "85.00",
          supplier: "TimberWorld Supplies",
          location: "Warehouse A - Rack 12",
          description:
            "High-quality birch plywood suitable for cabinetry and furniture",
        },
        {
          name: "MDF Standard Board",
          type: "MDF",
          thickness: "12mm",
          dimensions: "2440mm x 1220mm",
          quantity: 120,
          price: "32.50",
          supplier: "BoardMasters Ltd",
          location: "Warehouse B - Rack 3",
          description:
            "Standard medium density fiberboard for general purpose use",
        },
        {
          name: "Marine Grade Plywood",
          type: "Plywood",
          thickness: "25mm",
          dimensions: "2440mm x 1220mm",
          quantity: 18,
          price: "145.00",
          supplier: "OceanTimber Co",
          location: "Warehouse A - Rack 15",
          description:
            "Water-resistant marine plywood for outdoor applications",
        },
        {
          name: "Particle Board White Melamine",
          type: "Particle Board",
          thickness: "16mm",
          dimensions: "2750mm x 1830mm",
          quantity: 65,
          price: "48.00",
          supplier: "MelamineDirect",
          location: "Warehouse C - Rack 8",
          description:
            "White melamine-faced particle board for shelving and cabinets",
        },
        {
          name: "Hardboard Tempered",
          type: "Hardboard",
          thickness: "3.2mm",
          dimensions: "2440mm x 1220mm",
          quantity: 200,
          price: "15.00",
          supplier: "FiberBoard Inc",
          location: "Warehouse B - Rack 1",
          description:
            "Tempered hardboard for backing panels and general use",
        },
        {
          name: "OSB Structural Panel",
          type: "OSB",
          thickness: "18mm",
          dimensions: "2440mm x 1200mm",
          quantity: 80,
          price: "28.00",
          supplier: "StructuralBoards UK",
          location: "Warehouse A - Rack 20",
          description:
            "Oriented strand board for structural applications",
        },
        {
          name: "Chipboard Flooring",
          type: "Chipboard",
          thickness: "22mm",
          dimensions: "2400mm x 600mm",
          quantity: 150,
          price: "22.00",
          supplier: "FloorBoard Pro",
          location: "Warehouse C - Rack 5",
          description:
            "Tongue and groove chipboard flooring panels",
        },
        {
          name: "Oak Veneer MDF",
          type: "MDF",
          thickness: "18mm",
          dimensions: "2440mm x 1220mm",
          quantity: 30,
          price: "95.00",
          supplier: "VeneerCraft",
          location: "Warehouse A - Rack 8",
          description:
            "MDF with real oak veneer finish for premium projects",
        },
      ]);
      console.log("Seeded boards");
    }

    console.log("Database seed check complete");
  } catch (error) {
    console.error("Seed error:", error);
  }
}
