import { AdminShell } from "@/components/admin/admin-shell";
import { PricingSettingsForm } from "@/components/admin/pricing-settings-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const emptyConfig = {
  enabled: false,
  currencyCode: "IRR",
  currencyLabelFa: "تومان",
  currencyLabelEn: "Toman",
  includedPages: "5",
  premiumDesignPercent: "140",
  baseLanding: "0",
  baseCorporate: "0",
  baseEcommerce: "0",
  baseWebApp: "0",
  extraPagePrice: "0",
  featureLogin: "0",
  featureDashboard: "0",
  featurePayment: "0",
  featureMultilingual: "0",
  featureAI: "0",
  featureSEO: "0",
};

export default async function AdminPricingPage() {
  let initialValues: typeof emptyConfig & { updatedAt?: string } = emptyConfig;

  if (process.env.DATABASE_URL) {
    try {
      const config = await prisma.pricingConfig.upsert({
        where: { id: "default" },
        create: { id: "default" },
        update: {},
      });
      initialValues = {
        enabled: config.enabled,
        currencyCode: config.currencyCode,
        currencyLabelFa: config.currencyLabelFa,
        currencyLabelEn: config.currencyLabelEn,
        includedPages: String(config.includedPages),
        premiumDesignPercent: String(config.premiumDesignPercent),
        baseLanding: config.baseLanding.toString(),
        baseCorporate: config.baseCorporate.toString(),
        baseEcommerce: config.baseEcommerce.toString(),
        baseWebApp: config.baseWebApp.toString(),
        extraPagePrice: config.extraPagePrice.toString(),
        featureLogin: config.featureLogin.toString(),
        featureDashboard: config.featureDashboard.toString(),
        featurePayment: config.featurePayment.toString(),
        featureMultilingual: config.featureMultilingual.toString(),
        featureAI: config.featureAI.toString(),
        featureSEO: config.featureSEO.toString(),
        updatedAt: config.updatedAt.toISOString(),
      };
    } catch (error) {
      console.error("[Webnext] Could not load pricing configuration:", error);
    }
  }

  return (
    <AdminShell active="pricing">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">LIVE PRICING ENGINE</span><h1>مدیریت تعرفه‌ها</h1><p>قیمت‌هایی که مشتری در ماشین‌حساب می‌بیند از این بخش خوانده می‌شوند.</p></div>
      </div>
      {!process.env.DATABASE_URL ? <div className="admin-config-alert">برای ذخیره تعرفه‌ها، ابتدا اتصال PostgreSQL را در Railway فعال کن.</div> : null}
      <PricingSettingsForm initialValues={initialValues} />
    </AdminShell>
  );
}
