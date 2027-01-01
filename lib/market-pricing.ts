import { prisma } from "@/lib/prisma";
import type { DesignLevel, PricingFeatures, ProjectKind } from "@/lib/pricing";

export type ProductVolume = "upTo50" | "51to200" | "201to1000" | "over1000";
export type ContentReadiness = "ready" | "partial" | "needed";
export type BrandPackage = "existing" | "logo" | "full";
export type LaunchSpeed = "standard" | "fast" | "urgent";
export type SupportMonths = 0 | 3 | 6 | 12;

export type AdvancedFeatures = {
  booking: boolean;
  shipping: boolean;
  sms: boolean;
  crm: boolean;
  advancedSearch: boolean;
  subscriptions: boolean;
  reports: boolean;
};

export type ImplementationKind = "wordpress" | "custom";

export type MarketPricingInput = {
  projectType: ProjectKind;
  implementation: ImplementationKind;
  pages: number;
  productVolume: ProductVolume;
  designLevel: DesignLevel;
  contentReadiness: ContentReadiness;
  brandPackage: BrandPackage;
  launchSpeed: LaunchSpeed;
  supportMonths: SupportMonths;
  features: PricingFeatures;
  advancedFeatures: AdvancedFeatures;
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

function scaleMoney(value: bigint, basisPoints: number) {
  return value * BigInt(basisPoints) / BigInt(10000);
}

function applyScopeFactor(amount: bigint, input: MarketPricingInput) {
  const adjustments: Array<{ key: string; fa: string; en: string; basisPoints: number }> = [];

  const extraPages = Math.max(0, input.pages - 5);
  if (extraPages > 0) {
    adjustments.push({
      key: "pages",
      fa: extraPages + " صفحه اضافه",
      en: extraPages + " extra pages",
      basisPoints: Math.min(extraPages * 250, 10000),
    });
  }

  if (input.designLevel === "premium") {
    adjustments.push({ key: "design", fa: "طراحی اختصاصی و پیشرفته", en: "Premium custom design", basisPoints: 1500 });
  }

  if (input.projectType === "ecommerce") {
    const productBasisPoints = {
      upTo50: 0,
      "51to200": 500,
      "201to1000": 1200,
      over1000: 2000,
    }[input.productVolume];
    if (productBasisPoints > 0) {
      adjustments.push({
        key: "products",
        fa: "حجم کاتالوگ محصولات",
        en: "Product catalogue volume",
        basisPoints: productBasisPoints,
      });
    }
  }

  if (input.contentReadiness === "partial") {
    adjustments.push({ key: "content", fa: "تکمیل بخشی از محتوا", en: "Partial content preparation", basisPoints: 400 });
  } else if (input.contentReadiness === "needed") {
    adjustments.push({ key: "content", fa: "تولید و آماده‌سازی محتوا", en: "Content creation and preparation", basisPoints: 1200 });
  }

  if (input.brandPackage === "logo") {
    adjustments.push({ key: "branding", fa: "طراحی یا اصلاح لوگو", en: "Logo design or refinement", basisPoints: 300 });
  } else if (input.brandPackage === "full") {
    adjustments.push({ key: "branding", fa: "طراحی هویت بصری کامل", en: "Full visual identity", basisPoints: 800 });
  }

  const coreRows: Array<{ key: keyof PricingFeatures; fa: string; en: string; basisPoints: number }> = [
    { key: "login", fa: "ثبت‌نام و ورود کاربران", en: "User accounts and login", basisPoints: 400 },
    { key: "dashboard", fa: "پنل مدیریت اختصاصی", en: "Custom admin dashboard", basisPoints: 1000 },
    { key: "payment", fa: "درگاه پرداخت آنلاین", en: "Online payment gateway", basisPoints: 800 },
    { key: "multilingual", fa: "چندزبانه‌سازی", en: "Multiple languages", basisPoints: 800 },
    { key: "ai", fa: "اتصال به هوش مصنوعی", en: "AI integration", basisPoints: 1500 },
    { key: "seo", fa: "وبلاگ و سئوی پایه", en: "Blog and basic SEO", basisPoints: 300 },
  ];
  for (const item of coreRows) {
    if (input.features[item.key]) {
      adjustments.push({ key: item.key, fa: item.fa, en: item.en, basisPoints: item.basisPoints });
    }
  }

  const advancedRows: Array<{ key: keyof AdvancedFeatures; fa: string; en: string; basisPoints: number }> = [
    { key: "booking", fa: "رزرو و نوبت‌دهی آنلاین", en: "Online booking", basisPoints: 700 },
    { key: "shipping", fa: "مدیریت ارسال و تحویل", en: "Shipping management", basisPoints: 450 },
    { key: "sms", fa: "پیامک و اعلان خودکار", en: "SMS and automated notifications", basisPoints: 350 },
    { key: "crm", fa: "اتصال به CRM یا حسابداری", en: "CRM or accounting integration", basisPoints: 800 },
    { key: "advancedSearch", fa: "جست‌وجو و فیلتر پیشرفته", en: "Advanced search and filters", basisPoints: 500 },
    { key: "subscriptions", fa: "اشتراک و پرداخت دوره‌ای", en: "Subscriptions and recurring payments", basisPoints: 1000 },
    { key: "reports", fa: "گزارش‌ها و داشبورد آماری", en: "Analytics and reporting", basisPoints: 500 },
  ];
  for (const item of advancedRows) {
    if (input.advancedFeatures[item.key]) {
      adjustments.push({ key: item.key, fa: item.fa, en: item.en, basisPoints: item.basisPoints });
    }
  }

  const deliveryBasisPoints = { standard: 0, fast: 800, urgent: 1800 }[input.launchSpeed];
  if (deliveryBasisPoints > 0) {
    adjustments.push({
      key: "delivery",
      fa: input.launchSpeed === "urgent" ? "زمان‌بندی فوری" : "زمان‌بندی فشرده",
      en: input.launchSpeed === "urgent" ? "Urgent delivery" : "Expedited delivery",
      basisPoints: deliveryBasisPoints,
    });
  }

  const supportBasisPoints = { 0: 0, 3: 250, 6: 500, 12: 900 }[input.supportMonths];
  if (supportBasisPoints > 0) {
    adjustments.push({
      key: "support",
      fa: "پشتیبانی " + input.supportMonths + " ماهه پس از تحویل",
      en: input.supportMonths + "-month post-launch support",
      basisPoints: supportBasisPoints,
    });
  }

  const totalBasisPoints = adjustments.reduce((total, item) => total + item.basisPoints, 10000);
  const safeBasisPoints = Math.min(totalBasisPoints, 40000);
  const rows = adjustments.map((item) => ({
    key: item.key,
    labelFa: item.fa,
    labelEn: item.en,
    amount: scaleMoney(amount, item.basisPoints).toString(),
  }));
  const totalAdjustment = scaleMoney(amount, safeBasisPoints - 10000);
  return {
    total: scaleMoney(amount, safeBasisPoints),
    adjustment: totalAdjustment,
    breakdown: rows,
    capped: safeBasisPoints !== totalBasisPoints,
  };
}
function getFxShare(implementation: string, projectType: ProjectKind) {
  if (projectType === "webapp") return 0.4;
  if (implementation === "custom") return 0.3;
  if (implementation === "wordpress") return 0.15;
  return 0.2;
}

function applyHiddenIranMacroFactor(
  observation: {
    quoteKind: string;
    minPrice: bigint;
    maxPrice: bigint | null;
    baseUsdToman: { toString(): string } | null;
    baseCpiIndex: { toString(): string } | null;
    implementation: string;
  },
  projectType: ProjectKind,
  usdCurrent: number | null,
  cpiCurrent: number | null,
  macroReady: boolean
) {
  if (!macroReady || !observation.baseUsdToman || !observation.baseCpiIndex) {
    return { ...observation, macroAdjusted: false, factorCapped: false };
  }

  const usdBase = Number(observation.baseUsdToman.toString());
  const cpiBase = Number(observation.baseCpiIndex.toString());
  if (
    !Number.isFinite(usdBase) || !Number.isFinite(cpiBase) ||
    usdBase <= 0 || cpiBase <= 0 ||
    usdCurrent === null || cpiCurrent === null
  ) {
    return { ...observation, macroAdjusted: false, factorCapped: false };
  }

  const fxShare = getFxShare(observation.implementation, projectType);
  const inflationRatio = cpiCurrent / cpiBase;
  const fxRatio = usdCurrent / usdBase;
  const rawFactor = inflationRatio * (1 - fxShare) + fxRatio * fxShare;
  const factor = Math.max(0.75, Math.min(2.5, rawFactor));
  const basisPoints = Math.round(factor * 10000);

  return {
    ...observation,
    minPrice: scaleMoney(observation.minPrice, basisPoints),
    maxPrice: observation.maxPrice === null
      ? null
      : scaleMoney(observation.maxPrice, basisPoints),
    macroAdjusted: true,
    factorCapped: factor !== rawFactor,
  };
}

export async function calculateMarketEstimate(input: MarketPricingInput) {
  const [config, allObservations, usd, cpi] = await Promise.all([
    prisma.pricingConfig.findUnique({ where: { id: "default" } }),
    prisma.marketPriceObservation.findMany({
      where: { projectType: input.projectType, active: true },
      orderBy: { fetchedAt: "desc" },
    }),
    prisma.economicIndicator.findUnique({ where: { id: "USD_TOMAN" } }),
    prisma.economicIndicator.findUnique({ where: { id: "CPI_INDEX" } }),
  ]);

  if (!config || !config.enabled) {
    throw new Error("ماشین‌حساب قیمت هنوز توسط مدیر سایت فعال نشده است.");
  }

  const observations = allObservations.filter(
    (item) => item.implementation === input.implementation || item.implementation === "any"
  );
  if (observations.length === 0) {
    throw new Error("برای این نوع پروژه دادهٔ قابل استناد بازار در دسترس نیست؛ بررسی دستی لازم است.");
  }

  const now = Date.now();
  const usdCurrent = usd ? Number(usd.value.toString()) : null;
  const cpiCurrent = cpi ? Number(cpi.value.toString()) : null;
  const usdFresh = Boolean(
    usd && !usd.stale && Number.isFinite(usdCurrent) &&
    now - usd.observedAt.getTime() <= 6 * 60 * 60 * 1000
  );
  const cpiFresh = Boolean(
    cpi && !cpi.stale && Number.isFinite(cpiCurrent) &&
    now - cpi.observedAt.getTime() <= 45 * 24 * 60 * 60 * 1000
  );
  const everyObservationHasBaseline = observations.every(
    (item) => Boolean(item.baseUsdToman && item.baseCpiIndex && item.macroBaselineAt)
  );
  const macroReady = usdFresh && cpiFresh && everyObservationHasBaseline;
  let macroNeedsReview = !macroReady;

  const adjustedObservations = observations.map((item) => {
    const adjusted = applyHiddenIranMacroFactor(
      item,
      input.projectType,
      usdFresh ? usdCurrent : null,
      cpiFresh ? cpiCurrent : null,
      macroReady
    );
    if (!adjusted.macroAdjusted || adjusted.factorCapped) macroNeedsReview = true;
    return adjusted;
  });

  const bounded = adjustedObservations.filter(
    (item) =>
      (item.quoteKind === "RANGE" || item.quoteKind === "FIXED") &&
      item.maxPrice !== null &&
      item.maxPrice >= item.minPrice
  );
  const startingPrices = adjustedObservations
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

  const scopeCalculation = applyScopeFactor(base, input);
  const scopeAdjusted = scopeCalculation.total;
  const positionPercent = config.marketPositionPercent || 100;
  // scaleMoney expects basis points (10000 = 100%), while the admin setting is a percentage (100 = 100%).
  const positionBasisPoints = positionPercent * 100;
  const suggested = roundToHundredThousand(
    scaleMoney(scopeAdjusted, positionBasisPoints)
  );

  const distinctSources = new Set(observations.map((item) => item.sourceName));
  const marketDataFresh = observations.every(
    (item) => now - item.fetchedAt.getTime() >= 0 &&
      now - item.fetchedAt.getTime() <= 30 * 24 * 60 * 60 * 1000
  );
  const confidence = macroNeedsReview || !marketDataFresh
    ? "low"
    : distinctSources.size >= 4
      ? "high"
      : distinctSources.size >= 2
        ? "medium"
        : "low";

  const timestamps = [
    ...observations.map((item) => item.fetchedAt),
    ...(usd ? [usd.observedAt] : []),
    ...(cpi ? [cpi.observedAt] : []),
  ];
  const checkedAt = timestamps.reduce(
    (oldest, item) => item < oldest ? item : oldest,
    timestamps[0]
  );

  const extraPageCount = Math.max(0, input.pages - 5);
  const breakdown = [
    {
      key: "market",
      labelFa: marketMedian === null ? "کمترین قیمت شروع منتشرشده" : "میانهٔ قیمت منابع قابل مقایسه",
      labelEn: marketMedian === null ? "Lowest published starting price" : "Median of comparable market references",
      amount: base.toString(),
    },
    ...scopeCalculation.breakdown,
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
    scopeComplexityCapped: scopeCalculation.capped,
    needsManualReview:
      scopeCalculation.capped ||
      macroNeedsReview ||
      !marketDataFresh ||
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
