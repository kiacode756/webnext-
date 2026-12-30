import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

  try {
    const [config, sources] = await Promise.all([
      prisma.pricingConfig.upsert({
        where: { id: "default" },
        create: { id: "default", currencyCode: "TOMAN", currencyLabelFa: "تومان", currencyLabelEn: "Toman", enabled: true },
        update: {},
      }),
      prisma.marketPriceObservation.findMany({
        where: { active: true },
        orderBy: [{ projectType: "asc" }, { sourceName: "asc" }],
      }),
    ]);
    return NextResponse.json({
      enabled: config.enabled,
      marketPositionPercent: config.marketPositionPercent,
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
    console.error("[Webnext] Could not load market pricing settings:", error);
    return NextResponse.json({ error: "Could not load market pricing settings." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid market pricing settings." }, { status: 400 });
  }

  const value = body as Record<string, unknown>;
  const enabled = value.enabled === true;
  const marketPositionPercent = Number(value.marketPositionPercent);

  if (!Number.isInteger(marketPositionPercent) || marketPositionPercent < 70 || marketPositionPercent > 150) {
    return NextResponse.json({ error: "درصد جایگاه قیمتی باید عددی بین ۷۰ تا ۱۵۰ باشد." }, { status: 400 });
  }

  try {
    const config = await prisma.pricingConfig.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        currencyCode: "TOMAN",
        currencyLabelFa: "تومان",
        currencyLabelEn: "Toman",
        enabled,
        marketPositionPercent,
      },
      update: { enabled, currencyCode: "TOMAN", currencyLabelFa: "تومان", currencyLabelEn: "Toman", marketPositionPercent },
    });
    return NextResponse.json({
      ok: true,
      enabled: config.enabled,
      marketPositionPercent: config.marketPositionPercent,
      updatedAt: config.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("[Webnext] Could not save market pricing settings:", error);
    return NextResponse.json({ error: "Could not save market pricing settings." }, { status: 500 });
  }
}
