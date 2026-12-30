"use client";

import { useState, type FormEvent } from "react";

type MarketSource = {
  sourceKey: string;
  sourceName: string;
  sourceUrl: string;
  projectType: string;
  implementation: string;
  quoteKind: string;
  minPrice: string;
  maxPrice: string | null;
  sourceUpdatedAt: string | null;
  fetchedAt: string;
  note: string | null;
};

const typeLabels: Record<string, string> = {
  landing: "لندینگ‌پیج",
  corporate: "سایت شرکتی",
  ecommerce: "فروشگاه اینترنتی",
  webapp: "وب‌اپلیکیشن",
};

const implementationLabels: Record<string, string> = {
  any: "عمومی",
  wordpress: "وردپرس",
  custom: "اختصاصی",
};

function money(value: string) {
  try {
    return new Intl.NumberFormat("fa-IR").format(BigInt(value)) + " تومان";
  } catch {
    return value + " تومان";
  }
}

export function MarketPricingSettingsForm({
  enabled: initialEnabled,
  marketPositionPercent: initialPosition,
  sources,
}: {
  enabled: boolean;
  marketPositionPercent: number;
  sources: MarketSource[];
}) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [position, setPosition] = useState(String(initialPosition));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/pricing/market", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled, marketPositionPercent: Number(position) }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNotice(result.error || "ذخیره تنظیمات انجام نشد.");
        return;
      }
      setNotice("تنظیمات ماشین‌حساب بازار ذخیره شد.");
    } catch {
      setNotice("ارتباط با سرور برقرار نشد.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-market-pricing">
      <form className="admin-pricing-form" onSubmit={save}>
        <section className="admin-panel-card">
          <div className="admin-card-heading">
            <div><span className="admin-eyebrow">01 / MARKET POSITION</span><h2>تنظیم قیمت پیشنهادی Webnext</h2></div>
            <label className="admin-pricing-toggle">
              <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
              <span>{enabled ? "ماشین‌حساب فعال" : "ماشین‌حساب غیرفعال"}</span>
            </label>
          </div>
          <p className="admin-pricing-help">
            دیگر نیازی به واردکردن قیمت پایه نداری. موتور محاسبه از داده‌های مرجع بازار استفاده می‌کند.
            این درصد فقط جایگاه پیشنهادی Webnext را نسبت به میانهٔ منابع تنظیم می‌کند.
          </p>
          <label className="admin-pricing-field">
            <span>جایگاه قیمتی نسبت به بازار (درصد)</span>
            <input type="number" dir="ltr" min={70} max={150} step={1} value={position} onChange={(event) => setPosition(event.target.value)} required />
          </label>
          <div className="admin-pricing-help">
            ۱۰۰٪ یعنی نزدیک میانهٔ داده‌های قابل‌مقایسه؛ کمتر از ۱۰۰٪ یعنی اقتصادی‌تر و بیشتر از ۱۰۰٪ یعنی جایگاه بالاتر.
            این درصد تضمین قیمت نهایی یا سود Webnext نیست.
          </div>
          <div className="admin-pricing-save-row">
            <button type="submit" className="button button-lime" disabled={saving}>{saving ? "در حال ذخیره..." : "ذخیره تنظیمات"} <span aria-hidden="true">↗</span></button>
          </div>
          {notice ? <p className="admin-pricing-notice" role="status">{notice}</p> : null}
        </section>
      </form>

      <section className="admin-panel-card">
        <div className="admin-card-heading">
          <div><span className="admin-eyebrow">02 / REFERENCE SOURCES</span><h2>منابع قیمت بازار</h2></div>
        </div>
        <p className="admin-pricing-help">
          «قیمت شروع»، «تعرفهٔ ثابت» و «بازهٔ بازار» جدا از هم نگهداری می‌شوند تا مقدار شروع یک شرکت به‌عنوان سقف قیمت بازار نمایش داده نشود.
        </p>
        <div className="admin-market-source-list">
          {sources.map((source) => (
            <article className="admin-market-source" key={source.sourceKey}>
              <div className="admin-market-source-top">
                <strong>{source.sourceName}</strong>
                <span>{typeLabels[source.projectType] || source.projectType} · {implementationLabels[source.implementation] || source.implementation}</span>
              </div>
              <p>{source.quoteKind === "STARTING_AT" ? "قیمت شروع" : source.quoteKind === "FIXED" ? "تعرفهٔ ثابت منتشرشده" : "بازهٔ منتشرشده"}</p>
              <b>{money(source.minPrice)}{source.maxPrice && source.maxPrice !== source.minPrice ? " — " + money(source.maxPrice) : source.maxPrice ? "" : " به بالا"}</b>
              {source.note ? <small>{source.note}</small> : null}
              <div className="admin-market-source-meta">
                <a href={source.sourceUrl} target="_blank" rel="noreferrer">مشاهدهٔ منبع ↗</a>
                <span>ثبت در سامانه: {new Date(source.fetchedAt).toLocaleDateString("fa-IR")}</span>
              </div>
            </article>
          ))}
        </div>
        <p className="admin-pricing-help">
          این فهرست، داده‌های گردآوری‌شده در زمان راه‌اندازی موتور را نشان می‌دهد. برای تازه‌سازی خودکار روزانه باید یک API یا منبع دادهٔ مجاز و قابل اتکا متصل شود؛ صرف اتصال مدل هوش مصنوعی، دسترسی زنده به وب ایجاد نمی‌کند.
        </p>
      </section>
    </div>
  );
}
