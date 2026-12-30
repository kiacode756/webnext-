import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { refreshIranMarketPrices } from "@/lib/market-refresh";

export async function POST() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  try {
    const refresh = await refreshIranMarketPrices(true);
    const sources = await prisma.marketPriceObservation.findMany({
      where: { active: true },
      orderBy: [{ projectType: "asc" }, { sourceName: "asc" }],
    });

    return NextResponse.json({
      ok: refresh.updatedCount > 0,
      updatedCount: refresh.updatedCount,
      checkedAt: refresh.checkedAt,
      errors: refresh.errors,
      sources: sources.map((source) => ({
        sourceKey: source.sourceKey,
        sourceName: source.sourceName,
        sourceUrl: source.sourceUrl,
        projectType: source.projectType,
        implementation: source.implementation,
        quoteKind: source.quoteKind,
        minPrice: source.minPrice.toString(),
        maxPrice: source.maxPrice?.toString() ?? null,
        sourceUpdatedAt: source.sourceUpdatedAt?.toISOString() ?? null,
        fetchedAt: source.fetchedAt.toISOString(),
        note: source.note,
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[Webnext] Admin market refresh failed:", error);
    return NextResponse.json({ error: "به‌روزرسانی منابع قیمت انجام نشد." }, { status: 502 });
  }
}
