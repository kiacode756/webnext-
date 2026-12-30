import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";
import { calculateEstimate, type PricingFeatures, type PricingInput, type ProjectKind } from "@/lib/pricing";

const projectKinds: ProjectKind[] = ["landing", "corporate", "ecommerce", "webapp"];

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Pricing is not configured yet." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = consumeRateLimit(`pricing-estimate:${ip}`, 60, 5 * 60 * 1000);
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
  const pages = Number(value.pages);
  const designLevel = value.designLevel;
  const rawFeatures = value.features && typeof value.features === "object"
    ? value.features as Record<string, unknown>
    : {};

  if (
    typeof projectType !== "string" ||
    !projectKinds.includes(projectType as ProjectKind) ||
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
    const config = await prisma.pricingConfig.findUnique({ where: { id: "default" } });
    if (!config || !config.enabled) {
      return NextResponse.json({ error: "Pricing has not been enabled by the site owner yet." }, { status: 503 });
    }

    const input: PricingInput = {
      projectType: projectType as ProjectKind,
      pages,
      designLevel,
      features,
    };

    const estimate = calculateEstimate(config, input);
    return NextResponse.json(estimate, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof Error && error.message.includes("تعرفه‌گذاری")) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("[Webnext] Pricing estimate failed:", error);
    return NextResponse.json({ error: "Could not calculate the estimate right now." }, { status: 500 });
  }
}
