import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const moneyFields = [
  "baseLanding",
  "baseCorporate",
  "baseEcommerce",
  "baseWebApp",
  "extraPagePrice",
  "featureLogin",
  "featureDashboard",
  "featurePayment",
  "featureMultilingual",
  "featureAI",
  "featureSEO",
] as const;

type MoneyField = (typeof moneyFields)[number];

function serializeConfig(config: Awaited<ReturnType<typeof prisma.pricingConfig.findUnique>>) {
  if (!config) return null;
  return {
    ...config,
    ...Object.fromEntries(moneyFields.map((field) => [field, config[field].toString()])),
    updatedAt: config.updatedAt.toISOString(),
  };
}

function parseMoney(value: unknown): bigint | null {
  const normalized = typeof value === "number" && Number.isSafeInteger(value) ? String(value) : value;
  if (typeof normalized !== "string" || !/^\d{1,18}$/.test(normalized)) return null;
  try {
    return BigInt(normalized);
  } catch {
    return null;
  }
}

function parseInteger(value: unknown, min: number, max: number): number | null {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

export async function GET() {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

  try {
    const config = await prisma.pricingConfig.upsert({
      where: { id: "default" },
      create: { id: "default" },
      update: {},
    });
    return NextResponse.json(serializeConfig(config), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[Webnext] Could not load pricing settings:", error);
    return NextResponse.json({ error: "Could not load pricing settings." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
  const value = body as Record<string, unknown>;

  const money = Object.fromEntries(moneyFields.map((field) => [field, parseMoney(value[field])])) as Record<MoneyField, bigint | null>;
  if (moneyFields.some((field) => money[field] === null)) {
    return NextResponse.json({ error: "همه فیلدهای مبلغ باید عدد صحیح صفر یا بیشتر باشند." }, { status: 400 });
  }

  const includedPages = parseInteger(value.includedPages, 1, 50);
  const premiumDesignPercent = parseInteger(value.premiumDesignPercent, 100, 300);
  const currencyCode = typeof value.currencyCode === "string" ? value.currencyCode.trim().slice(0, 8) : "";
  const currencyLabelFa = typeof value.currencyLabelFa === "string" ? value.currencyLabelFa.trim().slice(0, 24) : "";
  const currencyLabelEn = typeof value.currencyLabelEn === "string" ? value.currencyLabelEn.trim().slice(0, 24) : "";

  if (!includedPages || !premiumDesignPercent || !/^[A-Za-z0-9_-]{2,8}$/.test(currencyCode) || !currencyLabelFa || !currencyLabelEn) {
    return NextResponse.json({ error: "واحد پول، تعداد صفحات پایه و درصد طراحی ویژه را بررسی کن." }, { status: 400 });
  }

  const enabled = value.enabled === true;
  if (enabled && ["baseLanding", "baseCorporate", "baseEcommerce", "baseWebApp"].some((field) => money[field as MoneyField] === BigInt(0))) {
    return NextResponse.json({ error: "برای فعال‌کردن ماشین‌حساب، تعرفه پایه هر چهار نوع پروژه را وارد کن." }, { status: 400 });
  }

  const data = {
    enabled,
    currencyCode,
    currencyLabelFa,
    currencyLabelEn,
    includedPages,
    premiumDesignPercent,
    ...money as Record<MoneyField, bigint>,
  };

  try {
    const config = await prisma.pricingConfig.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });
    return NextResponse.json(serializeConfig(config));
  } catch (error) {
    console.error("[Webnext] Could not save pricing settings:", error);
    return NextResponse.json({ error: "Could not save pricing settings." }, { status: 500 });
  }
}
