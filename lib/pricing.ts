import type { PricingConfig } from "@prisma/client";

export type ProjectKind = "landing" | "corporate" | "ecommerce" | "webapp";
export type DesignLevel = "standard" | "premium";

export type PricingFeatures = {
  login: boolean;
  dashboard: boolean;
  payment: boolean;
  multilingual: boolean;
  ai: boolean;
  seo: boolean;
};

export type PricingInput = {
  projectType: ProjectKind;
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

export function calculateEstimate(config: PricingConfig, input: PricingInput) {
  const basePrice = {
    landing: config.baseLanding,
    corporate: config.baseCorporate,
    ecommerce: config.baseEcommerce,
    webapp: config.baseWebApp,
  }[input.projectType];

  if (basePrice <= BigInt(0)) {
    throw new Error("این نوع پروژه هنوز تعرفه‌گذاری نشده است.");
  }

  const extraPageCount = Math.max(0, input.pages - config.includedPages);
  const extraPagesPrice = BigInt(extraPageCount) * config.extraPagePrice;

  const featureRows: Array<{
    key: keyof PricingFeatures;
    amount: bigint;
    labelFa: string;
    labelEn: string;
  }> = [
    { key: "login", amount: config.featureLogin, labelFa: "ثبت‌نام و ورود کاربران", labelEn: "User accounts and login" },
    { key: "dashboard", amount: config.featureDashboard, labelFa: "پنل مدیریت اختصاصی", labelEn: "Admin dashboard" },
    { key: "payment", amount: config.featurePayment, labelFa: "درگاه پرداخت آنلاین", labelEn: "Online payment gateway" },
    { key: "multilingual", amount: config.featureMultilingual, labelFa: "چندزبانه‌سازی", labelEn: "Multiple languages" },
    { key: "ai", amount: config.featureAI, labelFa: "اتصال به هوش مصنوعی", labelEn: "AI integration" },
    { key: "seo", amount: config.featureSEO, labelFa: "راه‌اندازی وبلاگ و سئوی پایه", labelEn: "Blog and basic SEO setup" },
  ];

  const selectedFeatures = featureRows.filter((feature) => input.features[feature.key]);
  const addOnsPrice = selectedFeatures.reduce((total, feature) => total + feature.amount, BigInt(0));
  const subtotal = basePrice + extraPagesPrice + addOnsPrice;
  const designPercent = input.designLevel === "premium" ? config.premiumDesignPercent : 100;
  const total = (subtotal * BigInt(designPercent)) / BigInt(100);

  const breakdown = [
    { key: "base", labelFa: baseLabels[input.projectType].fa, labelEn: baseLabels[input.projectType].en, amount: basePrice.toString() },
    ...(extraPageCount > 0
      ? [{ key: "pages", labelFa: `${extraPageCount} صفحه اضافه`, labelEn: `${extraPageCount} extra pages`, amount: extraPagesPrice.toString() }]
      : []),
    ...selectedFeatures.map((feature) => ({
      key: feature.key,
      labelFa: feature.labelFa,
      labelEn: feature.labelEn,
      amount: feature.amount.toString(),
    })),
  ];

  return {
    projectType: input.projectType,
    projectLabelFa: baseLabels[input.projectType].fa,
    projectLabelEn: baseLabels[input.projectType].en,
    pages: input.pages,
    designLevel: input.designLevel,
    designPercent,
    currencyCode: config.currencyCode,
    currencyLabelFa: config.currencyLabelFa,
    currencyLabelEn: config.currencyLabelEn,
    includedPages: config.includedPages,
    extraPageCount,
    subtotal: subtotal.toString(),
    total: total.toString(),
    breakdown,
    updatedAt: config.updatedAt.toISOString(),
  };
}
