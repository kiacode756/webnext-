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
  const [config, observations] = await Promise.all([
    prisma.pricingConfig.findUnique({ where: { id: "default" } }),
    prisma.marketPriceObservation.findMany({
      where: {
        projectType: input.projectType,
        active: true,
        implementation: { in: [input.implementation, "any"] },
      },
      orderBy: { fetchedAt: "desc" },
    }),
  ]);

  if (!config || !config.enabled) {
    throw new Error("ماشین‌حساب قیمت هنوز توسط مدیر سایت فعال نشده است.");
  }
  if (observations.length === 0) {
    throw new Error("برای این نوع پروژه دادهٔ قابل استناد بازار در دسترس نیست؛ بررسی دستی لازم است.");
  }

  const ranges = observations.filter((item) => item.quoteKind === "RANGE" && item.maxPrice !== null);
  const pricedPoints = observations
    .filter((item) => item.quoteKind === "RANGE" || item.quoteKind === "FIXED")
    .map((item) => item.maxPrice === null ? item.minPrice : (item.minPrice + item.maxPrice) / BigInt(2));

  const marketMedian = median(pricedPoints);
  const floorCandidates = observations.map((item) => item.minPrice);
  const ceilingCandidates = observations
    .filter((item) => item.maxPrice !== null)
    .map((item) => item.maxPrice as bigint);

  const rawFloor = minBigInt(floorCandidates);
  const rawCeiling = ceilingCandidates.length > 0 ? maxBigInt(ceilingCandidates) : null;
  const base = marketMedian ?? rawFloor;

  const scopeAdjusted = applyScopeFactor(base, input);
  const positionPercent = config.marketPositionPercent || 100;
  const suggested = roundToHundredThousand(scopeAdjusted * BigInt(positionPercent) / BigInt(100));
  const distinctSources = new Set(observations.map((item) => item.sourceName));
  const confidence = distinctSources.size >= 4 ? "high" : distinctSources.size >= 2 ? "medium" : "low";
  const checkedAt = observations.reduce(
    (oldest, item) => item.fetchedAt < oldest ? item.fetchedAt : oldest,
    observations[0].fetchedAt
  );

  return {
    projectType: input.projectType,
    implementation: input.implementation,
    pages: input.pages,
    designLevel: input.designLevel,
    currencyCode: "TOMAN",
    currencyLabelFa: "تومان",
    currencyLabelEn: "Toman",
    total: suggested.toString(),
    marketMedian: marketMedian?.toString() ?? null,
    rangeMin: rawFloor.toString(),
    rangeMax: rawCeiling?.toString() ?? null,
    sourceCount: distinctSources.size,
    confidence,
    needsManualReview: marketMedian === null || ranges.length === 0,
    positionPercent,
    updatedAt: checkedAt.toISOString(),
    breakdown: [],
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
