import { AdminShell } from "@/components/admin/admin-shell";
import { MarketPricingSettingsForm } from "@/components/admin/market-pricing-settings-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type MacroStatus = {
  id: string;
  value: string;
  unit: string;
  sourceName: string;
  sourceUrl: string;
  referencePeriod: string | null;
  observedAt: string;
  fetchedAt: string;
  fresh: boolean;
};

export default async function AdminPricingPage() {
  let enabled = false;
  let marketPositionPercent = 100;
  let sources: Array<{
    sourceKey: string;
    sourceName: string;
    sourceUrl: string;
    projectType: string;
    implementation: string;
    quoteKind: string;
    minPrice: string;
    maxPrice: string | null;
    sourceUpdatedAt: string | null;
    fetchedAt: string;
    note: string | null;
  }> = [];
  let indicators: MacroStatus[] = [];

  if (process.env.DATABASE_URL) {
    try {
      const [config, observations, economicRows] = await Promise.all([
        prisma.pricingConfig.upsert({
          where: { id: "default" },
          create: {
            id: "default",
            currencyCode: "TOMAN",
            currencyLabelFa: "تومان",
            currencyLabelEn: "Toman",
            enabled: true,
            marketPositionPercent: 100,
          },
          update: {},
        }),
        prisma.marketPriceObservation.findMany({
          where: { active: true },
          orderBy: [{ projectType: "asc" }, { sourceName: "asc" }],
        }),
        prisma.economicIndicator.findMany({
          where: { id: { in: ["USD_TOMAN", "CPI_INDEX"] } },
        }),
      ]);

      enabled = config.enabled;
      marketPositionPercent = config.marketPositionPercent;
      sources = observations.map((source) => ({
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
      }));

      const now = Date.now();
      indicators = economicRows.map((item) => ({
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
    } catch (error) {
      console.error("[Webnext] Could not load market pricing:", error);
    }
  }

  return (
    <AdminShell active="pricing">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">IRAN / TOMAN / MARKET DATA</span>
          <h1>ماشین‌حساب هوشمند قیمت</h1>
          <p>قیمت پیشنهادی را بر اساس داده‌های منتشرشدهٔ بازار ایران تنظیم کن.</p>
        </div>
      </div>
      {!process.env.DATABASE_URL ? (
        <div className="admin-config-alert">اتصال PostgreSQL در Railway فعال نیست.</div>
      ) : null}
      <MarketPricingSettingsForm
        enabled={enabled}
        marketPositionPercent={marketPositionPercent}
        sources={sources}
        indicators={indicators}
      />
    </AdminShell>
  );
}
