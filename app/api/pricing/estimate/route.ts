import { NextResponse, type NextRequest } from "next/server";
import { consumeRateLimit } from "@/lib/rate-limit";
import { refreshIranEconomicIndicators, ensureMarketMacroBaselines } from "@/lib/iran-macro";
import { refreshIranMarketPrices } from "@/lib/market-refresh";
import { calculateMarketEstimate, type ImplementationKind } from "@/lib/market-pricing";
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
  const rawFeatures = value.features && typeof value.features === "object"
    ? value.features as Record<string, unknown>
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
      designLevel: designLevel as DesignLevel,
      features,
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
