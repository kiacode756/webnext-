import { prisma } from "@/lib/prisma";

const USD_URL = "https://nerkhara.com/api/v1/latest/usd.json";
const MEHR_RSS_URL = "https://www.mehrnews.com/rss/tp/25";
const SANJEH_CPI_URL = "https://sanjehnews.com/numbers/cpi-1400-reported.json";

const USD_REFRESH_MS = 10 * 60 * 1000;
const CPI_REFRESH_MS = 12 * 60 * 60 * 1000;
const USD_MAX_AGE_MS = 6 * 60 * 60 * 1000;

type IndicatorInput = {
  id: "USD_TOMAN" | "CPI_INDEX";
  value: string;
  unit: string;
  sourceName: string;
  sourceUrl: string;
  referencePeriod?: string;
  observedAt: Date;
};

type RefreshResult = {
  checkedAt: string;
  updated: number;
  skipped: number;
  errors: string[];
};

const monthNumbers: Record<string, string> = {
  "فروردین": "01",
  "اردیبهشت": "02",
  "خرداد": "03",
  "تیر": "04",
  "مرداد": "05",
  "شهریور": "06",
  "مهر": "07",
  "آبان": "08",
  "آذر": "09",
  "دی": "10",
  "بهمن": "11",
  "اسفند": "12",
};

let inFlight: Promise<RefreshResult> | null = null;

function normalizeDigits(input: string) {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  return input.replace(/[۰-۹٠-٩]/g, (digit) => {
    const faIndex = persian.indexOf(digit);
    return String(faIndex >= 0 ? faIndex : arabic.indexOf(digit));
  });
}

function stripHtml(input: string) {
  return input
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(?:p|div|li|h[1-6]|article|section)>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchText(url: string, accept = "application/json,text/plain,*/*") {
  const response = await fetch(url, {
    headers: {
      Accept: accept,
      "User-Agent": "Webnext-Economic-Adjustment/1.0",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error("HTTP " + response.status + " from " + new URL(url).hostname);
  }

  const text = await response.text();
  if (text.length > 3_000_000) throw new Error("Economic data response is too large.");
  return text;
}

function parseUtc(value: unknown, fallback: Date) {
  if (typeof value !== "string" || !value.trim()) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const dateOnly = new Date(value + "T12:00:00Z");
    return Number.isNaN(dateOnly.getTime()) ? fallback : dateOnly;
  }
  const withColonOffset = value.replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const normalized = withColonOffset.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(withColonOffset)
    ? withColonOffset
    : withColonOffset + "Z";
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

async function fetchUsdToman(): Promise<IndicatorInput> {
  const raw = await fetchText(USD_URL);
  const data = JSON.parse(raw);
  const item = data?.item;

  if (
    data?.api !== "nerkhara/v1" ||
    item?.id !== "usd" ||
    item?.unit !== "IRT" ||
    item?.stale === true
  ) {
    throw new Error("نرخ دلار معتبر یا تازه از منبع دریافت نشد.");
  }

  const price = Number(item.price);
  if (!Number.isFinite(price) || price < 10_000 || price > 10_000_000) {
    throw new Error("مقدار نرخ دلار خارج از محدودهٔ معتبر است.");
  }

  const observedAt = parseUtc(item.updated_utc || data.generated_utc, new Date());
  if (Date.now() - observedAt.getTime() > 6 * 60 * 60 * 1000) {
    throw new Error("آخرین نرخ دلار منبع بیش از حد قدیمی است.");
  }

  return {
    id: "USD_TOMAN",
    value: String(Math.round(price)),
    unit: "toman_per_usd",
    sourceName: "NerkhAra — Tehran free-market USD",
    sourceUrl: "https://nerkhara.com/en/api/",
    observedAt,
  };
}

function getXmlTag(block: string, tag: string) {
  const match = block.match(new RegExp("<" + tag + "[^>]*>([\\s\\S]*?)</" + tag + ">", "i"));
  if (!match) return "";
  return match[1]
    .replace(/^<!\[CDATA\[/, "")
    .replace(/\]\]>$/, "")
    .trim();
}

async function parseMehrCpi(): Promise<IndicatorInput | null> {
  const rss = await fetchText(MEHR_RSS_URL, "application/rss+xml,application/xml,text/xml,*/*");
  const items = [...rss.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)]
    .map((match) => match[1])
    .filter((block) => /تورم|شاخص قیمت|بهای کالا/i.test(getXmlTag(block, "title")))
    .slice(0, 12);

  for (const block of items) {
    const linkRaw = stripHtml(getXmlTag(block, "link"));
    const pubDate = getXmlTag(block, "pubDate");
    if (!linkRaw) continue;

    let articleUrl: URL;
    try {
      articleUrl = new URL(linkRaw, "https://www.mehrnews.com");
    } catch {
      continue;
    }

    if (
      articleUrl.protocol !== "https:" ||
      !/(^|\.)mehrnews\.com$/i.test(articleUrl.hostname)
    ) {
      continue;
    }

    const html = await fetchText(articleUrl.toString(), "text/html,application/xhtml+xml");
    const content = normalizeDigits(stripHtml(html));
    const monthName = Object.keys(monthNumbers).join("|");
    const periodRegex = new RegExp(
      "شاخص\\s*قیمت\\s*مصرف[‌\\s-]*کننده[\\s\\S]{0,180}?در\\s*(" +
      monthName +
      ")\\s*ماه?\\s*(14\\d{2})",
      "i"
    );
    const periodMatch = periodRegex.exec(content);
    if (!periodMatch) continue;

    const year = periodMatch[2];
    const month = monthNumbers[periodMatch[1]];
    const relevantText = content.slice(periodMatch.index, periodMatch.index + 280);
    const indexMatch = relevantText.match(/(?:به\s*(?:عدد\s*)?|عدد\s*)([\d,]+(?:\.\d+)?)/);
    if (!indexMatch) continue;

    const index = Number(indexMatch[1].replace(/,/g, ""));
    if (!Number.isFinite(index) || index < 50 || index > 100_000) continue;

    const referencePeriod = year + "-" + month;
    const observedAt = parseUtc(pubDate, new Date(referencePeriod + "-28T12:00:00Z"));

    return {
      id: "CPI_INDEX",
      value: String(index),
      unit: "cpi_index_1400_100",
      sourceName: "Statistical Centre of Iran (reported by Mehr News)",
      sourceUrl: articleUrl.toString(),
      referencePeriod,
      observedAt,
    };
  }

  return null;
}

async function parseSanjehCpi(): Promise<IndicatorInput> {
  const raw = await fetchText(SANJEH_CPI_URL);
  const data = JSON.parse(raw);
  const rows = Array.isArray(data?.rows) ? data.rows : [];
  const latest = rows
    .filter((row: Record<string, unknown>) =>
      row?.slug === "cpi-1400-reported" &&
      row?.unit === "index" &&
      row?.status === "current" &&
      typeof row?.period === "string" &&
      typeof row?.value === "number"
    )
    .sort((a: Record<string, unknown>, b: Record<string, unknown>) =>
      String(b.period).localeCompare(String(a.period))
    )[0];

  if (!latest) throw new Error("شاخص CPI معتبر از منبع پشتیبان پیدا نشد.");

  return {
    id: "CPI_INDEX",
    value: String(latest.value),
    unit: "cpi_index_1400_100",
    sourceName: String(latest.source || "Statistical Centre of Iran via Sanjeh"),
    sourceUrl: String(latest.source_url || "https://sanjehnews.com/en/numbers/cpi-1400-reported"),
    referencePeriod: String(latest.period),
    observedAt: parseUtc(latest.release_date, new Date(String(latest.period) + "-28T12:00:00Z")),
  };
}

async function fetchCpi(): Promise<IndicatorInput> {
  try {
    const mehr = await parseMehrCpi();
    if (mehr) return mehr;
  } catch (error) {
    console.warn("[Webnext] Mehr CPI lookup failed; trying verified Sanjeh snapshot:", error);
  }
  return parseSanjehCpi();
}

async function saveIndicator(input: IndicatorInput) {
  const existing = await prisma.economicIndicator.findUnique({ where: { id: input.id } });

  if (existing) {
    if (input.id === "CPI_INDEX") {
      const oldPeriod = existing.referencePeriod || "";
      const newPeriod = input.referencePeriod || "";
      if (newPeriod < oldPeriod) return false;
      if (newPeriod === oldPeriod && input.observedAt.getTime() < existing.observedAt.getTime()) {
        return false;
      }
    } else if (input.observedAt.getTime() < existing.observedAt.getTime()) {
      return false;
    }
  }

  await prisma.economicIndicator.upsert({
    where: { id: input.id },
    create: {
      ...input,
      fetchedAt: new Date(),
      stale: false,
    },
    update: {
      value: input.value,
      unit: input.unit,
      sourceName: input.sourceName,
      sourceUrl: input.sourceUrl,
      referencePeriod: input.referencePeriod ?? null,
      observedAt: input.observedAt,
      fetchedAt: new Date(),
      stale: false,
    },
  });

  return true;
}

export async function refreshIranEconomicIndicators(force = false): Promise<RefreshResult> {
  if (inFlight) return inFlight;

  inFlight = (async () => {
    const checkedAt = new Date().toISOString();
    const errors: string[] = [];
    let updated = 0;
    let skipped = 0;

    const [usdExisting, cpiExisting] = await Promise.all([
      prisma.economicIndicator.findUnique({ where: { id: "USD_TOMAN" } }),
      prisma.economicIndicator.findUnique({ where: { id: "CPI_INDEX" } }),
    ]);

    const now = Date.now();
    const usdDue = force || !usdExisting || now - usdExisting.fetchedAt.getTime() >= USD_REFRESH_MS;
    const cpiDue = force || !cpiExisting || now - cpiExisting.fetchedAt.getTime() >= CPI_REFRESH_MS;

    if (usdDue) {
      try {
        if (await saveIndicator(await fetchUsdToman())) updated += 1;
        else skipped += 1;
      } catch (error) {
        errors.push("نرخ دلار: " + (error instanceof Error ? error.message : "خطای نامشخص"));
      }
    } else {
      skipped += 1;
    }

    if (cpiDue) {
      try {
        if (await saveIndicator(await fetchCpi())) updated += 1;
        else skipped += 1;
      } catch (error) {
        errors.push("شاخص تورم: " + (error instanceof Error ? error.message : "خطای نامشخص"));
      }
    } else {
      skipped += 1;
    }

    return { checkedAt, updated, skipped, errors };
  })();

  try {
    return await inFlight;
  } finally {
    inFlight = null;
  }
}

export async function ensureMarketMacroBaselines() {
  const [usd, cpi] = await Promise.all([
    prisma.economicIndicator.findUnique({ where: { id: "USD_TOMAN" } }),
    prisma.economicIndicator.findUnique({ where: { id: "CPI_INDEX" } }),
  ]);

  const now = Date.now();
  const fresh = Boolean(
    usd && cpi &&
    !usd.stale && !cpi.stale &&
    now - usd.observedAt.getTime() >= 0 &&
    now - usd.observedAt.getTime() <= 6 * 60 * 60 * 1000 &&
    now - cpi.observedAt.getTime() >= 0 &&
    now - cpi.observedAt.getTime() <= 45 * 24 * 60 * 60 * 1000
  );
  if (!fresh || !usd || !cpi) return 0;

  const missing = await prisma.marketPriceObservation.findMany({
    where: {
      active: true,
      OR: [
        { baseUsdToman: null },
        { baseCpiIndex: null },
        { macroBaselineAt: null },
      ],
    },
    select: { id: true },
  });

  if (missing.length === 0) return 0;

  await prisma.marketPriceObservation.updateMany({
    where: { id: { in: missing.map((row) => row.id) } },
    data: {
      baseUsdToman: usd.value,
      baseCpiIndex: cpi.value,
      macroBaselineAt: new Date(),
    },
  });

  return missing.length;
}
