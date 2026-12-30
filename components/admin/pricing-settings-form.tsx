"use client";

import { useState, type FormEvent } from "react";

type PricingFormState = {
  enabled: boolean;
  currencyCode: string;
  currencyLabelFa: string;
  currencyLabelEn: string;
  includedPages: string;
  premiumDesignPercent: string;
  baseLanding: string;
  baseCorporate: string;
  baseEcommerce: string;
  baseWebApp: string;
  extraPagePrice: string;
  featureLogin: string;
  featureDashboard: string;
  featurePayment: string;
  featureMultilingual: string;
  featureAI: string;
  featureSEO: string;
  updatedAt?: string;
};

const baseFields: Array<{ key: keyof PricingFormState; label: string }> = [
  { key: "baseLanding", label: "لندینگ‌پیج" },
  { key: "baseCorporate", label: "وب‌سایت شرکتی" },
  { key: "baseEcommerce", label: "فروشگاه اینترنتی" },
  { key: "baseWebApp", label: "وب‌اپلیکیشن اختصاصی" },
];

const featureFields: Array<{ key: keyof PricingFormState; label: string }> = [
  { key: "featureLogin", label: "ثبت‌نام و ورود کاربران" },
  { key: "featureDashboard", label: "پنل مدیریت اختصاصی" },
  { key: "featurePayment", label: "درگاه پرداخت آنلاین" },
  { key: "featureMultilingual", label: "چندزبانه‌سازی" },
  { key: "featureAI", label: "اتصال به هوش مصنوعی" },
  { key: "featureSEO", label: "وبلاگ و سئوی پایه" },
];

export function PricingSettingsForm({ initialValues }: { initialValues: PricingFormState }) {
  const [values, setValues] = useState<PricingFormState>(initialValues);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  function changeField(key: keyof PricingFormState, value: string | boolean) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice("");

    const payload = {
      ...values,
      includedPages: Number(values.includedPages),
      premiumDesignPercent: Number(values.premiumDesignPercent),
    };

    try {
      const response = await fetch("/api/admin/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNotice(result.error || "ذخیره تنظیمات انجام نشد.");
        return;
      }

      setValues((current) => ({ ...current, updatedAt: result.updatedAt }));
      setNotice("تعرفه‌ها با موفقیت ذخیره شدند. برآوردهای جدید از همین مقادیر استفاده می‌کنند.");
    } catch {
      setNotice("ارتباط با سرور برقرار نشد. دوباره تلاش کن.");
    } finally {
      setSaving(false);
    }
  }

  function moneyInput(key: keyof PricingFormState, label: string) {
    return (
      <label key={key} className="admin-pricing-field">
        <span>{label}</span>
        <input
          type="text"
          inputMode="numeric"
          dir="ltr"
          value={String(values[key] ?? "")}
          onChange={(event) => changeField(key, event.target.value.replace(/[^\d]/g, ""))}
          placeholder="0"
          required
        />
      </label>
    );
  }

  return (
    <form className="admin-pricing-form" onSubmit={saveSettings}>
      <section className="admin-panel-card">
        <div className="admin-card-heading">
          <div><span className="admin-eyebrow">01 / CURRENCY</span><h2>واحد پول و وضعیت ماشین‌حساب</h2></div>
          <label className="admin-pricing-toggle">
            <input type="checkbox" checked={values.enabled} onChange={(event) => changeField("enabled", event.target.checked)} />
            <span>{values.enabled ? "ماشین‌حساب فعال" : "ماشین‌حساب غیرفعال"}</span>
          </label>
        </div>
        <p className="admin-pricing-help">تا وقتی تعرفه‌ها را کامل نکرده‌ای، ماشین‌حساب را غیرفعال نگه دار. مبلغ‌ها دقیقاً با واحدی محاسبه می‌شوند که در این بخش تعریف می‌کنی.</p>
        <div className="admin-fields-grid">
          <label><span>کد واحد پول (مثلاً IRR یا EUR)</span><input value={values.currencyCode} onChange={(event) => changeField("currencyCode", event.target.value.toUpperCase())} maxLength={8} required /></label>
          <label><span>عنوان فارسی واحد پول</span><input value={values.currencyLabelFa} onChange={(event) => changeField("currencyLabelFa", event.target.value)} maxLength={24} required /></label>
          <label><span>عنوان انگلیسی واحد پول</span><input value={values.currencyLabelEn} onChange={(event) => changeField("currencyLabelEn", event.target.value)} maxLength={24} required /></label>
          <label><span>تعداد صفحات پایه</span><input type="number" min={1} max={50} value={values.includedPages} onChange={(event) => changeField("includedPages", event.target.value)} required /></label>
        </div>
      </section>

      <section className="admin-panel-card">
        <div className="admin-card-heading"><div><span className="admin-eyebrow">02 / BASE RATES</span><h2>تعرفه پایه انواع پروژه</h2></div></div>
        <p className="admin-pricing-help">این مبلغ شامل تعداد صفحات پایه و امکانات اضافه نمی‌شود؛ قیمت امکانات و صفحات بیشتر در بخش‌های بعدی جداگانه اضافه می‌شوند.</p>
        <div className="admin-pricing-money-grid">{baseFields.map((field) => moneyInput(field.key, field.label))}</div>
      </section>

      <section className="admin-panel-card">
        <div className="admin-card-heading"><div><span className="admin-eyebrow">03 / COMPLEXITY</span><h2>صفحات و سطح طراحی</h2></div></div>
        <div className="admin-fields-grid">
          {moneyInput("extraPagePrice", "هزینه هر صفحه اضافه")}
          <label><span>افزایش درصدی طراحی اختصاصی</span><input type="number" min={100} max={300} value={values.premiumDesignPercent} onChange={(event) => changeField("premiumDesignPercent", event.target.value)} required /></label>
        </div>
        <p className="admin-pricing-help">برای مثال، مقدار ۱۴۰ یعنی طراحی اختصاصی، ۴۰ درصد به مجموع قیمت پایه و امکانات انتخاب‌شده اضافه می‌کند.</p>
      </section>

      <section className="admin-panel-card">
        <div className="admin-card-heading"><div><span className="admin-eyebrow">04 / ADD-ONS</span><h2>هزینه امکانات تکمیلی</h2></div></div>
        <div className="admin-pricing-money-grid">{featureFields.map((field) => moneyInput(field.key, field.label))}</div>
      </section>

      <div className="admin-pricing-save-row">
        <button className="button button-lime" type="submit" disabled={saving}>{saving ? "در حال ذخیره..." : "ذخیره تعرفه‌ها"} <span aria-hidden="true">↗</span></button>
        {values.updatedAt ? <span>آخرین ذخیره: {new Date(values.updatedAt).toLocaleString("fa-IR")}</span> : null}
      </div>
      {notice ? <p className="admin-pricing-notice" role="status">{notice}</p> : null}
    </form>
  );
}
