import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, databaseUnavailable } from "@/lib/admin-api";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("[Webnext] Order list failed:", error);
    return NextResponse.json({ error: "Could not load orders." }, { status: 500 });
  }
}
