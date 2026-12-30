import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { refreshIranEconomicIndicators, ensureMarketMacroBaselines } from "@/lib/iran-macro";
import { refreshIranMarketPrices } from "@/lib/market-refresh";

export async function POST() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  try {
    const macroRefresh = await refreshIranEconomicIndicators(true);
    await ensureMarketMacroBaselines();

    const marketRefresh = await refreshIranMarketPrices(true);
    await ensureMarketMacroBaselines();

    const [sources, indicators] = await Promise.all([
      prisma.marketPriceObservation.findMany({
      where: { active: true },
        orderBy: [{ projectType: "asc" }, { sourceName: "asc" }],
      }),
      prisma.economicIndicator.findMany({
        where: { id: { in: ["USD_TOMAN", "CPI_INDEX"] } },
      }),
    ]);

    const now = Date.now();
    const serializedIndicators = indicators.map((item) => ({
      id: item.id,
      value: item.value.toString(),
      unit: item.unit,
      sourceName: item.sourceName,
      sourceUrl: item.sourceUrl,
      referencePeriod: item.referencePeriod,
      observedAt: item.observedAt.toISOString(),
      fetchedAt: item.fetchedAt.toISOString(),
      fresh: !item.stale && now - item.observedAt.getTime() <= (
        item.id === "USD_TOMAN" ? 6 * 60 * 60 * 1000 : 45 * 24 * 60 * 60 * 1000
      ),
    }));

    const errors = [...macroRefresh.errors, ...marketRefresh.errors];

    return NextResponse.json({
      ok: errors.length === 0,
      updatedCount: marketRefresh.updatedCount,
      economicUpdatedCount: macroRefresh.updated,
      checkedAt: new Date().toISOString(),
      errors,
      indicators: serializedIndicators,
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
    console.error("[Webnext] Admin macro and market refresh failed:", error);
    return NextResponse.json({ error: "به‌روزرسانی داده‌های اقتصادی یا منابع قیمت انجام نشد." }, { status: 502 });
  }
}
