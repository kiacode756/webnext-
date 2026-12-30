import { prisma } from "@/lib/prisma";
import type { DesignLevel, PricingFeatures, ProjectKind } from "@/lib/pricing";

export type ImplementationKind = "wordpress" | "custom";

export type MarketPricingInput = {
  projectType: ProjectKind;
  implementation: ImplementationKind;
  pages: number;
  designLevel: DesignLevel;
  features: PricingFeatures;
};

const baseLabels = {
  landing: { fa: "لندینگ‌پیج", en: "Landing page" },
  corporate: { fa: "وب‌سایت شرکتی", en: "Business website" },
  ecommerce: { fa: "فروشگاه اینترنتی", en: "E-commerce store" },
  webapp: { fa: "وب‌اپلیکیشن اختصاصی", en: "Custom web application" },
} as const;

function median(values: bigint[]) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / BigInt(2);
}

function minBigInt(values: bigint[]) {
  return values.reduce((min, value) => value < min ? value : min, values[0]);
}

function maxBigInt(values: bigint[]) {
  return values.reduce((max, value) => value > max ? value : max, values[0]);
}

function roundToHundredThousand(value: bigint) {
  const unit = BigInt(100000);
  return ((value + unit / BigInt(2)) / unit) * unit;
}

function applyScopeFactor(amount: bigint, input: MarketPricingInput) {
  let basisPoints = 10000;
  basisPoints += Math.max(0, input.pages - 5) * 250;
  if (input.designLevel === "premium") basisPoints += 1500;
  if (input.features.login) basisPoints += 400;
  if (input.features.dashboard) basisPoints += 1000;
  if (input.features.payment) basisPoints += 800;
  if (input.features.multilingual) basisPoints += 800;
  if (input.features.ai) basisPoints += 1500;
  if (input.features.seo) basisPoints += 300;
  return amount * BigInt(basisPoints) / BigInt(10000);
}

export async function calculateMarketEstimate(input: MarketPricingInput) {
  const [config, allObservations] = await Promise.all([
    prisma.pricingConfig.findUnique({ where: { id: "default" } }),
    prisma.marketPriceObservation.findMany({
      where: { projectType: input.projectType, active: true },
      orderBy: { fetchedAt: "desc" },
    }),
  ]);

  if (!config || !config.enabled) {
    throw new Error("ماشین‌حساب قیمت هنوز توسط مدیر سایت فعال نشده است.");
  }

  // Keep method-specific prices separate from general marketplace references.
  const observations = allObservations.filter(
    (item) => item.implementation === input.implementation || item.implementation === "any"
  );
  if (observations.length === 0) {
    throw new Error("برای این نوع پروژه دادهٔ قابل استناد بازار در دسترس نیست؛ بررسی دستی لازم است.");
  }

  // Only bounded ranges and fixed packages contribute to the market median/range.
  // "Starting at" prices are displayed as references but never treated as market ceilings.
  const bounded = observations.filter(
    (item) =>
      (item.quoteKind === "RANGE" || item.quoteKind === "FIXED") &&
      item.maxPrice !== null &&
      item.maxPrice >= item.minPrice
  );
  const startingPrices = observations
    .filter((item) => item.quoteKind === "STARTING_AT")
    .map((item) => item.minPrice);

  const pricePoints = bounded.map(
    (item) => (item.minPrice + (item.maxPrice as bigint)) / BigInt(2)
  );
  const marketMedian = median(pricePoints);
  const rawFloor = bounded.length > 0
    ? minBigInt(bounded.map((item) => item.minPrice))
    : startingPrices.length > 0
      ? minBigInt(startingPrices)
      : null;
  const rawCeiling = bounded.length > 0
    ? maxBigInt(bounded.map((item) => item.maxPrice as bigint))
    : null;
  const base = marketMedian ?? rawFloor;

  if (base === null) {
    throw new Error("برای این نوع پروژه دادهٔ قابل استناد بازار در دسترس نیست؛ بررسی دستی لازم است.");
  }

  const scopeAdjusted = applyScopeFactor(base, input);
  const positionPercent = config.marketPositionPercent || 100;
  const suggested = roundToHundredThousand(
    scopeAdjusted * BigInt(positionPercent) / BigInt(100)
  );

  const distinctSources = new Set(observations.map((item) => item.sourceName));
  const confidence = distinctSources.size >= 4 ? "high" : distinctSources.size >= 2 ? "medium" : "low";
  const checkedAt = observations.reduce(
    (oldest, item) => item.fetchedAt < oldest ? item.fetchedAt : oldest,
    observations[0].fetchedAt
  );

  const extraPageCount = Math.max(0, input.pages - 5);
  const scopeAdjustment = scopeAdjusted - base;
  const breakdown = [
    {
      key: "market",
      labelFa: marketMedian === null ? "کمترین قیمت شروع منتشرشده" : "میانهٔ قیمت منابع قابل مقایسه",
      labelEn: marketMedian === null ? "Lowest published starting price" : "Median of comparable market references",
      amount: base.toString(),
    },
    ...(scopeAdjustment > BigInt(0)
      ? [{
          key: "scope",
          labelFa: "تعدیل برآوردی تعداد صفحات و امکانات",
          labelEn: "Estimated scope and feature adjustment",
          amount: scopeAdjustment.toString(),
        }]
      : []),
  ];

  return {
    projectType: input.projectType,
    implementation: input.implementation,
    projectLabelFa: baseLabels[input.projectType].fa,
    projectLabelEn: baseLabels[input.projectType].en,
    pages: input.pages,
    designLevel: input.designLevel,
    designPercent: input.designLevel === "premium" ? 115 : 100,
    currencyCode: "TOMAN",
    currencyLabelFa: "تومان",
    currencyLabelEn: "Toman",
    includedPages: 5,
    extraPageCount,
    subtotal: scopeAdjusted.toString(),
    total: suggested.toString(),
    breakdown,
    marketMedian: marketMedian?.toString() ?? null,
    rangeMin: rawFloor?.toString() ?? base.toString(),
    rangeMax: rawCeiling?.toString() ?? null,
    sourceCount: distinctSources.size,
    confidence,
    needsManualReview:
      marketMedian === null ||
      bounded.length < 2 ||
      distinctSources.size < 2 ||
      input.projectType === "webapp",
    positionPercent,
    updatedAt: checkedAt.toISOString(),
    sources: observations.map((item) => ({
      name: item.sourceName,
      url: item.sourceUrl,
      kind: item.quoteKind,
      minPrice: item.minPrice.toString(),
      maxPrice: item.maxPrice?.toString() ?? null,
      fetchedAt: item.fetchedAt.toISOString(),
      sourceUpdatedAt: item.sourceUpdatedAt?.toISOString() ?? null,
      note: item.note ?? "",
    })),
  };
}
