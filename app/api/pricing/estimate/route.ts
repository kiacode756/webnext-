import { NextResponse, type NextRequest } from "next/server";
import { consumeRateLimit } from "@/lib/rate-limit";
import { refreshIranEconomicIndicators, ensureMarketMacroBaselines } from "@/lib/iran-macro";
import { refreshIranMarketPrices } from "@/lib/market-refresh";
import {
  calculateMarketEstimate,
  type ImplementationKind,
  type ProductVolume,
  type ContentReadiness,
  type BrandPackage,
  type LaunchSpeed,
  type SupportMonths,
  type AdvancedFeatures,
} from "@/lib/market-pricing";
import type { DesignLevel, PricingFeatures, ProjectKind } from "@/lib/pricing";

const projectKinds: ProjectKind[] = ["landing", "corporate", "ecommerce", "webapp"];

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Pricing is not configured yet." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = consumeRateLimit("pricing-estimate:" + ip, 60, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many estimate requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid estimate request." }, { status: 400 });
  }

  const value = body as Record<string, unknown>;
  const projectType = value.projectType;
  const implementation = value.implementation;
  const pages = Number(value.pages);
  const designLevel = value.designLevel;
  const productVolume: ProductVolume =
    value.productVolume === "51to200" || value.productVolume === "201to1000" || value.productVolume === "over1000"
      ? value.productVolume
      : "upTo50";
  const contentReadiness: ContentReadiness =
    value.contentReadiness === "partial" || value.contentReadiness === "needed"
      ? value.contentReadiness
      : "ready";
  const brandPackage: BrandPackage =
    value.brandPackage === "logo" || value.brandPackage === "full"
      ? value.brandPackage
      : "existing";
  const launchSpeed: LaunchSpeed =
    value.launchSpeed === "fast" || value.launchSpeed === "urgent"
      ? value.launchSpeed
      : "standard";
  const supportValue = Number(value.supportMonths);
  const supportMonths: SupportMonths =
    supportValue === 3 || supportValue === 6 || supportValue === 12 ? supportValue : 0;
  const rawFeatures = value.features && typeof value.features === "object"
    ? value.features as Record<string, unknown>
    : {};
  const rawAdvanced = value.advancedFeatures && typeof value.advancedFeatures === "object"
    ? value.advancedFeatures as Record<string, unknown>
    : {};

  if (
    typeof projectType !== "string" ||
    !projectKinds.includes(projectType as ProjectKind) ||
    (implementation !== "wordpress" && implementation !== "custom") ||
    !Number.isInteger(pages) || pages < 1 || pages > 50 ||
    (designLevel !== "standard" && designLevel !== "premium")
  ) {
    return NextResponse.json({ error: "Please check the project details." }, { status: 400 });
  }

  const features: PricingFeatures = {
    login: rawFeatures.login === true,
    dashboard: rawFeatures.dashboard === true,
    payment: rawFeatures.payment === true,
    multilingual: rawFeatures.multilingual === true,
    ai: rawFeatures.ai === true,
    seo: rawFeatures.seo === true,
  };
  const advancedFeatures: AdvancedFeatures = {
    booking: rawAdvanced.booking === true,
    shipping: rawAdvanced.shipping === true,
    sms: rawAdvanced.sms === true,
    crm: rawAdvanced.crm === true,
    advancedSearch: rawAdvanced.advancedSearch === true,
    subscriptions: rawAdvanced.subscriptions === true,
    reports: rawAdvanced.reports === true,
  };

  try {
    try {
      const macroRefresh = await refreshIranEconomicIndicators(false);
      if (macroRefresh.errors.length) {
        console.warn("[Webnext] Economic indicators refresh had warnings:", macroRefresh.errors);
      }
    } catch (macroError) {
      console.warn("[Webnext] Economic indicators refresh failed; saved observations will be checked:", macroError);
    }

    try {
      await ensureMarketMacroBaselines();
    } catch (baselineError) {
      console.warn("[Webnext] Could not initialize economic baselines:", baselineError);
    }

    try {
      const marketRefresh = await refreshIranMarketPrices(false);
      if (marketRefresh.errors.length) {
        console.warn("[Webnext] Market price refresh had warnings:", marketRefresh.errors);
      }
    } catch (refreshError) {
      console.warn("[Webnext] Market refresh was skipped; using saved observations:", refreshError);
    }

    try {
      await ensureMarketMacroBaselines();
    } catch (baselineError) {
      console.warn("[Webnext] Could not finish economic baseline initialization:", baselineError);
    }

    const estimate = await calculateMarketEstimate({
      projectType: projectType as ProjectKind,
      implementation: implementation as ImplementationKind,
      pages,
      productVolume,
      designLevel: designLevel as DesignLevel,
      contentReadiness,
      brandPackage,
      launchSpeed,
      supportMonths,
      features,
      advancedFeatures,
    });

    // The public response intentionally contains no exchange-rate, CPI, or macro-factor fields.
    return NextResponse.json(estimate, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("ماشین‌حساب") || message.includes("دادهٔ قابل استناد")) {
      return NextResponse.json({ error: message }, { status: 503 });
    }
    console.error("[Webnext] Market estimate failed:", error);
    return NextResponse.json({ error: "Could not calculate the market estimate right now." }, { status: 500 });
  }
}
