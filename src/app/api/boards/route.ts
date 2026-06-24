import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { boards } from "@/db/schema";
import { eq, like, or, and, sql, desc } from "drizzle-orm";
import { getSession, requireAdmin } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const type = searchParams.get("type") || "";

    let query = db.select().from(boards);

    if (search && type) {
      const result = await query
        .where(
          and(
            eq(boards.type, type),
            or(
              like(sql`LOWER(${boards.name})`, `%${search.toLowerCase()}%`),
              like(sql`LOWER(${boards.supplier})`, `%${search.toLowerCase()}%`),
              like(sql`LOWER(${boards.location})`, `%${search.toLowerCase()}%`)
            )
          )
        )
        .orderBy(desc(boards.updatedAt));
      return NextResponse.json({ boards: result });
    }

    if (search) {
      const result = await query
        .where(
          or(
            like(sql`LOWER(${boards.name})`, `%${search.toLowerCase()}%`),
            like(sql`LOWER(${boards.supplier})`, `%${search.toLowerCase()}%`),
            like(sql`LOWER(${boards.location})`, `%${search.toLowerCase()}%`)
          )
        )
        .orderBy(desc(boards.updatedAt));
      return NextResponse.json({ boards: result });
    }

    if (type) {
      const result = await query
        .where(eq(boards.type, type))
        .orderBy(desc(boards.updatedAt));
      return NextResponse.json({ boards: result });
    }

    const result = await query.orderBy(desc(boards.updatedAt));
    return NextResponse.json({ boards: result });
  } catch (error) {
    console.error("Get boards error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const {
      name,
      type,
      thickness,
      dimensions,
      quantity,
      price,
      supplier,
      location,
      description,
    } = body;

    if (!name || !type || quantity === undefined) {
      return NextResponse.json(
        { error: "Name, type, and quantity are required" },
        { status: 400 }
      );
    }

    const result = await db
      .insert(boards)
      .values({
        name,
        type,
        thickness: thickness || null,
        dimensions: dimensions || null,
        quantity: Number(quantity),
        price: price ? String(price) : null,
        supplier: supplier || null,
        location: location || null,
        description: description || null,
      })
      .returning();

    return NextResponse.json({ board: result[0] }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Create board error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
