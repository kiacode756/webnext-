import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, databaseUnavailable } from "@/lib/admin-api";

type RouteContext = { params: Promise<{ id: string }> };
const allowedStatuses = new Set<string>(Object.values(OrderStatus));

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const status = typeof body?.status === "string" ? body.status : "";
  if (!allowedStatuses.has(status)) {
    return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  }

  try {
    const order = await prisma.order.update({
      where: { id },
      data: { status: status as OrderStatus },
    });
    return NextResponse.json({ order });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === "P2025") return NextResponse.json({ error: "Order not found." }, { status: 404 });
    console.error("[Webnext] Order update failed:", error);
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }
}
