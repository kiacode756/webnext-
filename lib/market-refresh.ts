import { prisma } from "@/lib/prisma";

const REFRESH_INTERVAL_MS = 12 * 60 * 60 * 1000;
const SUPPORTED_KEYS = [
  "sanjagh:corporate:any",
  "sanjagh:ecommerce:any",
  "irantarah:corporate:wordpress",
  "irantarah:corporate:custom",
  "irantarah:ecommerce:wordpress",
  "irantarah:ecommerce:custom",
];

const SANJAGH_URL =
  "https://sanjaghapp.com/price/%D8%B7%D8%B1%D8%A7%D8%AD%DB%8C-%D8%B3%D8%A7%DB%8C%D8%AA";
const IRANTARAH_URL = "https://irantarah.com/services/web-design/pricing/";

type MarketObservation = {
  sourceKey: string;
  sourceName: string;
  sourceUrl: string;
  projectType: "corporate" | "ecommerce";
  implementation: "any" | "wordpress" | "custom";
  quoteKind: "RANGE";
  minPrice: bigint;
  maxPrice: bigint;
  note: string;
};

type RefreshResult = {
  skipped: boolean;
  updatedCount: number;
  checkedAt: string;
  errors: string[];
};

let inFlightRefresh: Promise<RefreshResult> | null = null;
let lastAttemptAt = 0;

function normalizeDigits(value: string) {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const faIndex = persian.indexOf(digit);
    return String(faIndex >= 0 ? faIndex : arabic.indexOf(digit));
  });
}

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_match, code: string) => {
      try {
        return String.fromCodePoint(parseInt(code, 16));
      } catch {
        return " ";
      }
    })
    .replace(/&#(\d+);/g, (_match, code: string) => {
      try {
        return String.fromCodePoint(Number(code));
      } catch {
        return " ";
      }
    });
}

function stripHtml(value: string) {
  return decodeEntities(
    value
      .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/(?:p|div|li|h[1-6]|section)>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function tableRows(html: string) {
  return [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((row) =>
      [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)]
        .map((cell) => stripHtml(cell[1]))
        .filter(Boolean)
    )
    .filter((cells) => cells.length >= 2);
}

function priceValues(cell: string) {
  const normalized = normalizeDigits(cell).replace(/[٬،]/g, ",").replace(/٫/g, ".");
  const inMillions = /میلیون/.test(normalized);
  const tokens = normalized.match(/\d[\d,]*(?:\.\d+)?/g) ?? [];
  const values: bigint[] = [];

  for (const token of tokens) {
    const amount = Number(token.replace(/,/g, ""));
    const toman = amount * (inMillions ? 1_000_000 : 1);
    if (!Number.isFinite(toman) || toman < 1_000_000 || toman > 2_000_000_000) continue;
    values.push(BigInt(Math.round(toman)));
  }

  return values;
}

function safeRange(values: bigint[]) {
  if (values.length < 2) return null;
  const first = values[0];
  const second = values[1];
  if (first <= BigInt(0) || second <= BigInt(0)) return null;
  return first <= second
    ? { minPrice: first, maxPrice: second }
    : { minPrice: second, maxPrice: first };
}

async function fetchHtml(url: string) {
  const response = await fetch(url, {
    headers: {
      Accept: "text/html,application/xhtml+xml",
      "User-Agent": "Webnext-Market-Reference/1.0",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });

  if (!response.ok) {
    throw new Error("منبع در دسترس نبود (HTTP " + response.status + ").");
  }

  const html = await response.text();
  if (html.length > 3_000_000) {
    throw new Error("حجم صفحهٔ منبع بیش از حد مجاز است.");
  }
  return html;
}

function parseSanjagh(html: string): MarketObservation[] {
  const rows = tableRows(html);
  const output: MarketObservation[] = [];

  for (const cells of rows) {
    const label = cells[0];
    const projectType = label.includes("فروشگاهی")
      ? "ecommerce"
      : label.includes("شرکتی")
        ? "corporate"
        : null;

    if (!projectType) continue;
    const range = safeRange(priceValues(cells.slice(1).join(" ")));
    if (!range) continue;

    const projectLabel = projectType === "ecommerce" ? "فروشگاه اینترنتی" : "وب‌سایت شرکتی";
    output.push({
      sourceKey: "sanjagh:" + projectType + ":any",
      sourceName: "سنجاق",
      sourceUrl: SANJAGH_URL,
      projectType,
      implementation: "any",
      quoteKind: "RANGE",
      ...range,
      note:
        "بازهٔ میانهٔ بازار منتشرشده بر پایهٔ پیشنهاد متخصصان سنجاق برای " +
        projectLabel +
        "؛ روش اجرا در این دسته تفکیک نشده است.",
    });
  }

  if (!output.some((item) => item.projectType === "corporate") ||
      !output.some((item) => item.projectType === "ecommerce")) {
    throw new Error("جدول قیمت سنجاق با قالب مورد انتظار خوانده نشد؛ دادهٔ قبلی حفظ شد.");
  }

  return output;
}

function parseIranTarah(html: string): MarketObservation[] {
  const rows = tableRows(html);
  const output: MarketObservation[] = [];

  for (const cells of rows) {
    const label = cells[0];
    const projectType = label.includes("شرکتی")
      ? "corporate"
      : label.includes("فروشگاه")
        ? "ecommerce"
        : null;

    if (!projectType || cells.length < 3) continue;

    const wordpress = safeRange(priceValues(cells[1]));
    const custom = safeRange(priceValues(cells[2]));
    if (!wordpress || !custom) continue;

    const projectLabel = projectType === "corporate" ? "سایت شرکتی" : "فروشگاه اینترنتی";
    output.push({
      sourceKey: "irantarah:" + projectType + ":wordpress",
      sourceName: "ایران‌طراح",
      sourceUrl: IRANTARAH_URL,
      projectType,
      implementation: "wordpress",
      quoteKind: "RANGE",
      ...wordpress,
      note: "بازهٔ قیمت منتشرشدهٔ " + projectLabel + " وردپرسی؛ دامنهٔ امکانات نهایی پروژه را تغییر می‌دهد.",
    });
    output.push({
      sourceKey: "irantarah:" + projectType + ":custom",
      sourceName: "ایران‌طراح",
      sourceUrl: IRANTARAH_URL,
      projectType,
      implementation: "custom",
      quoteKind: "RANGE",
      ...custom,
      note: "بازهٔ قیمت منتشرشدهٔ " + projectLabel + " اختصاصی؛ دامنهٔ امکانات نهایی پروژه را تغییر می‌دهد.",
    });
  }

  if (!output.some((item) => item.projectType === "corporate") ||
      !output.some((item) => item.projectType === "ecommerce")) {
    throw new Error("جدول قیمت ایران‌طراح با قالب مورد انتظار خوانده نشد؛ دادهٔ قبلی حفظ شد.");
  }

  return output;
}

async function upsertObservations(observations: MarketObservation[]) {
  const fetchedAt = new Date();
  const [usd, cpi] = await Promise.all([
    prisma.economicIndicator.findUnique({ where: { id: "USD_TOMAN" } }),
    prisma.economicIndicator.findUnique({ where: { id: "CPI_INDEX" } }),
  ]);
  const macroFresh = Boolean(
    usd && cpi &&
    !usd.stale && !cpi.stale &&
    fetchedAt.getTime() - usd.observedAt.getTime() >= 0 &&
    fetchedAt.getTime() - usd.observedAt.getTime() <= 6 * 60 * 60 * 1000 &&
    fetchedAt.getTime() - cpi.observedAt.getTime() >= 0 &&
    fetchedAt.getTime() - cpi.observedAt.getTime() <= 45 * 24 * 60 * 60 * 1000
  );

  for (const observation of observations) {
    const existing = await prisma.marketPriceObservation.findUnique({
      where: { sourceKey: observation.sourceKey },
    });

    const priceChanged =
      !existing ||
      existing.minPrice !== observation.minPrice ||
      existing.maxPrice !== observation.maxPrice ||
      existing.quoteKind !== observation.quoteKind;

    const baselineMissing = Boolean(
      existing &&
      (!existing.baseUsdToman || !existing.baseCpiIndex || !existing.macroBaselineAt)
    );

    const resetBaseline = priceChanged || baselineMissing;
    const baselineFields = resetBaseline
      ? {
          baseUsdToman: macroFresh ? usd!.value : null,
          baseCpiIndex: macroFresh ? cpi!.value : null,
          macroBaselineAt: macroFresh ? fetchedAt : null,
        }
      : {};

    await prisma.marketPriceObservation.upsert({
      where: { sourceKey: observation.sourceKey },
      create: {
        ...observation,
        fetchedAt,
        active: true,
        baseUsdToman: macroFresh ? usd!.value : null,
        baseCpiIndex: macroFresh ? cpi!.value : null,
        macroBaselineAt: macroFresh ? fetchedAt : null,
      },
      update: {
        sourceName: observation.sourceName,
        sourceUrl: observation.sourceUrl,
        projectType: observation.projectType,
        implementation: observation.implementation,
        quoteKind: observation.quoteKind,
        minPrice: observation.minPrice,
        maxPrice: observation.maxPrice,
        fetchedAt,
        active: true,
        note: observation.note,
        ...baselineFields,
      },
    });
  }
  return observations.length;
}

async function performRefresh(): Promise<RefreshResult> {
  const checkedAt = new Date().toISOString();
  const errors: string[] = [];
  let updatedCount = 0;

  const sources = [
    {
      name: "سنجاق",
      fetch: async () => parseSanjagh(await fetchHtml(SANJAGH_URL)),
    },
    {
      name: "ایران‌طراح",
      fetch: async () => parseIranTarah(await fetchHtml(IRANTARAH_URL)),
    },
  ];

  for (const source of sources) {
    try {
      const observations = await source.fetch();
      updatedCount += await upsertObservations(observations);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "خطای نامشخص";
      errors.push(source.name + ": " + reason);
    }
  }

  return { skipped: false, updatedCount, checkedAt, errors };
}

export async function refreshIranMarketPrices(force = false): Promise<RefreshResult> {
  if (inFlightRefresh) return inFlightRefresh;

  if (!force) {
    const now = Date.now();
    if (now - lastAttemptAt < 60 * 60 * 1000) {
      return {
        skipped: true,
        updatedCount: 0,
        checkedAt: new Date(lastAttemptAt).toISOString(),
        errors: [],
      };
    }

    const latest = await prisma.marketPriceObservation.findFirst({
      where: { sourceKey: { in: SUPPORTED_KEYS } },
      orderBy: { fetchedAt: "desc" },
      select: { fetchedAt: true },
    });

    if (latest && now - latest.fetchedAt.getTime() < REFRESH_INTERVAL_MS) {
      return {
        skipped: true,
        updatedCount: 0,
        checkedAt: latest.fetchedAt.toISOString(),
        errors: [],
      };
    }
  }

  lastAttemptAt = Date.now();
  inFlightRefresh = performRefresh();
  try {
    return await inFlightRefresh;
  } finally {
    inFlightRefresh = null;
  }
}
