"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { DesignLevel, PricingFeatures, ProjectKind } from "@/lib/pricing";
import type { ImplementationKind } from "@/lib/market-pricing";
import type { Locale } from "@/lib/site";

type Estimate = {
  projectType: ProjectKind;
  implementation: ImplementationKind;
  projectLabelFa: string;
  projectLabelEn: string;
  pages: number;
  designLevel: DesignLevel;
  designPercent: number;
  currencyCode: string;
  currencyLabelFa: string;
  currencyLabelEn: string;
  includedPages: number;
  extraPageCount: number;
  subtotal: string;
  total: string;
  breakdown: Array<{ key: string; labelFa: string; labelEn: string; amount: string }>;
  rangeMin: string;
  rangeMax: string | null;
  marketMedian: string | null;
  sourceCount: number;
  confidence: "high" | "medium" | "low";
  needsManualReview: boolean;
  positionPercent: number;
  sources: Array<{ name: string; url: string; kind: string; minPrice: string; maxPrice: string | null; fetchedAt: string; sourceUpdatedAt: string | null; note: string }>;
  updatedAt: string;
};

const initialFeatures: PricingFeatures = {
  login: false,
  dashboard: false,
  payment: false,
  multilingual: false,
  ai: false,
  seo: false,
};

const projectOptions = [
  { value: "landing", fa: "لندینگ‌پیج", en: "Landing page" },
  { value: "corporate", fa: "وب‌سایت شرکتی", en: "Business website" },
  { value: "ecommerce", fa: "فروشگاه اینترنتی", en: "E-commerce store" },
  { value: "webapp", fa: "وب‌اپلیکیشن اختصاصی", en: "Custom web application" },
] as const;

const featureOptions: Array<{ key: keyof PricingFeatures; fa: string; en: string }> = [
  { key: "login", fa: "ثبت‌نام و ورود کاربران", en: "User accounts and login" },
  { key: "dashboard", fa: "پنل مدیریت اختصاصی", en: "Custom admin dashboard" },
  { key: "payment", fa: "درگاه پرداخت آنلاین", en: "Online payment gateway" },
  { key: "multilingual", fa: "چندزبانه‌سازی", en: "Multiple languages" },
  { key: "ai", fa: "اتصال به هوش مصنوعی", en: "AI integration" },
  { key: "seo", fa: "وبلاگ و سئوی پایه", en: "Blog and basic SEO" },
];

export function PricingCalculator({ locale = "en" }: { locale?: Locale }) {
  const isPersian = locale === "fa";
  const [projectType, setProjectType] = useState<ProjectKind>("corporate");
  const [implementation, setImplementation] = useState<ImplementationKind>("custom");
  const [pages, setPages] = useState(5);
  const [designLevel, setDesignLevel] = useState<DesignLevel>("standard");
  const [features, setFeatures] = useState<PricingFeatures>(initialFeatures);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [estimateError, setEstimateError] = useState("");
  const [estimateLoading, setEstimateLoading] = useState(true);

  const [description, setDescription] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderNotice, setOrderNotice] = useState("");
  const [orderSent, setOrderSent] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setEstimateLoading(true);
      setEstimateError("");
      try {
        const response = await fetch("/api/pricing/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectType, implementation, pages, designLevel, features }),
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          setEstimate(null);
          setEstimateError(
            response.status === 503
              ? (isPersian ? "برای این نوع پروژه دادهٔ کافی بازار ثبت نشده است یا ماشین‌حساب غیرفعال است." : "There is not enough market data for this project type, or the calculator is disabled.")
              : (result.error || (isPersian ? "محاسبه قیمت انجام نشد." : "The estimate could not be calculated."))
          );
          return;
        }
        setEstimate(result as Estimate);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setEstimate(null);
        setEstimateError(isPersian ? "ارتباط با سرور برقرار نشد." : "Could not connect to the pricing service.");
      } finally {
        if (!controller.signal.aborted) setEstimateLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [projectType, implementation, pages, designLevel, features, isPersian]);

  function formatMoney(value: string) {
    try {
      return new Intl.NumberFormat(isPersian ? "fa-IR" : "en-US").format(BigInt(value));
    } catch {
      return value;
    }
  }

  function currencyLabel() {
    return isPersian ? estimate?.currencyLabelFa : estimate?.currencyLabelEn;
  }

  async function analyzeWithAI() {
    setAiNotice("");
    setAiSummary("");
    setAiLoading(true);
    try {
      const response = await fetch("/api/pricing/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, locale }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setAiNotice(result.error || (isPersian ? "تحلیل هوش مصنوعی انجام نشد." : "AI analysis could not be completed."));
        return;
      }

      setProjectType(result.projectType as ProjectKind);
      setImplementation(result.implementation === "wordpress" ? "wordpress" : "custom");
      setPages(Number(result.pages) || 5);
      setDesignLevel(result.designLevel === "premium" ? "premium" : "standard");
      setFeatures({ ...initialFeatures, ...(result.features || {}) });
      setAiSummary(typeof result.summary === "string" ? result.summary : "");
      setAiNotice(isPersian ? "نیازهای پروژه تحلیل شد؛ می‌توانی گزینه‌ها را تغییر بدهی." : "Project requirements analyzed. You can adjust any selection below.");
    } catch {
      setAiNotice(isPersian ? "ارتباط با سرویس هوش مصنوعی برقرار نشد." : "Could not connect to the AI service.");
    } finally {
      setAiLoading(false);
    }
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!estimate) return;

    setSubmitting(true);
    setOrderNotice("");
    const selectedProject = projectOptions.find((item) => item.value === projectType);
    const featureText = featureOptions
      .filter((feature) => features[feature.key])
      .map((feature) => isPersian ? feature.fa : feature.en)
      .join(isPersian ? "، " : ", ");
    const totalText = `${formatMoney(estimate.total)} ${currencyLabel() || estimate.currencyCode}`;
    const details = [
      isPersian ? "ثبت درخواست از ماشین‌حساب قیمت Webnext" : "Inquiry submitted from the Webnext price calculator",
      isPersian ? `نوع پروژه: ${selectedProject?.fa}` : `Project type: ${selectedProject?.en}`,
      isPersian ? `روش اجرا: ${implementation === "wordpress" ? "وردپرس" : "توسعه اختصاصی"}` : `Implementation: ${implementation}`,
      isPersian ? `تعداد صفحات: ${pages}` : `Pages: ${pages}`,
      isPersian ? `سطح طراحی: ${designLevel === "premium" ? "اختصاصی" : "استاندارد"}` : `Design: ${designLevel}`,
      isPersian ? `امکانات: ${featureText || "بدون امکان اضافه"}` : `Features: ${featureText || "No additional features"}`,
      isPersian ? `برآورد پیشنهادی Webnext: ${totalText}` : `Webnext suggested estimate: ${totalText}`,
      isPersian ? `بازه مرجع: ${formatMoney(estimate.rangeMin)} تا ${estimate.rangeMax ? formatMoney(estimate.rangeMax) : "بالاتر؛ نیازمند بررسی"}` : `Reference range: ${formatMoney(estimate.rangeMin)} to ${estimate.rangeMax ? formatMoney(estimate.rangeMax) : "open-ended; manual review required"}`,
      isPersian ? `تعداد منابع: ${estimate.sourceCount}` : `Sources: ${estimate.sourceCount}`,
      isPersian ? `میانه بازار: ${estimate.marketMedian ? formatMoney(estimate.marketMedian) + " تومان" : "ثبت نشده"}` : `Market median: ${estimate.marketMedian ? formatMoney(estimate.marketMedian) + " Toman" : "not available"}`,
      isPersian ? `سطح اطمینان: ${estimate.confidence}` : `Data confidence: ${estimate.confidence}`,
      isPersian ? `قدیمی‌ترین داده: ${new Date(estimate.updatedAt).toISOString()}` : `Oldest observation: ${new Date(estimate.updatedAt).toISOString()}`,
      aiSummary ? (isPersian ? `خلاصه تحلیل هوش مصنوعی: ${aiSummary}` : `AI analysis: ${aiSummary}`) : "",
      description ? (isPersian ? `توضیحات مشتری: ${description}` : `Client brief: ${description}`) : "",
      customerNote ? (isPersian ? `توضیحات تکمیلی: ${customerNote}` : `Additional notes: ${customerNote}`) : "",
      isPersian ? "این مبلغ برآورد اولیه بر اساس تعرفه‌های فعلی است و پیشنهاد یا قرارداد نهایی محسوب نمی‌شود." : "This is a preliminary estimate based on current rates, not a final offer or contract.",
    ].filter(Boolean).join("\n").slice(0, 5000);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customerName,
          email: customerEmail,
          phone: customerPhone,
          projectType: selectedProject?.en || projectType,
          budget: totalText,
          details,
          website: "",
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setOrderNotice(result.error || (isPersian ? "ثبت درخواست انجام نشد." : "The request could not be submitted."));
        return;
      }
      setOrderSent(true);
      setOrderNotice(isPersian ? "درخواست همراه با برآورد قیمت با موفقیت ثبت شد." : "Your request and price estimate have been submitted.");
    } catch {
      setOrderNotice(isPersian ? "ارتباط با سرور برقرار نشد. دوباره تلاش کن." : "Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`pricing-calculator ${isPersian ? "pricing-calculator-fa" : ""}`} dir={isPersian ? "rtl" : "ltr"}>
      <div className="pricing-intro">
        <p className="pricing-eyebrow">{isPersian ? "WEBNEXT / برآورد هوشمند" : "WEBNEXT / SMART ESTIMATE"}</p>
        <h1>{isPersian ? <>هزینه پروژه‌ات را<br /><span>شفاف محاسبه کن.</span></> : <>Know what your<br /><span>next idea may cost.</span></>}</h1>
        <p>{isPersian
          ? "توضیحات پروژه را به هوش مصنوعی بده تا نیازها را استخراج کند؛ سپس بازهٔ بازار ایران و پیشنهاد Webnext با داده‌های مرجع محاسبه می‌شود."
          : "Let AI structure your brief, then compare public Iranian market references and a Webnext estimate."}</p>
      </div>

      <div className="pricing-layout">
        <div className="pricing-form-column">
          <div className="pricing-card pricing-ai-card">
            <div className="pricing-card-heading">
              <span className="pricing-step">01</span>
              <div><h2>{isPersian ? "توضیح پروژه با کمک هوش مصنوعی" : "Describe it with AI"}</h2><p>{isPersian ? "به زبان خودت بنویس چه سایتی می‌خواهی." : "Tell us what you want to build in your own words."}</p></div>
            </div>
            <label className="pricing-label" htmlFor="pricing-description">{isPersian ? "توضیحات پروژه" : "Project description"}</label>
            <textarea
              id="pricing-description"
              className="pricing-textarea"
              rows={4}
              maxLength={4000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={isPersian ? "مثلاً یک فروشگاه اینترنتی برای فروش محصولات با پنل مدیریت، درگاه پرداخت و امکان ثبت‌نام کاربران می‌خواهم..." : "For example: I need an online store with product management, payments, and customer accounts..."}
            />
            <div className="pricing-ai-action">
              <button type="button" className="button button-lime" onClick={analyzeWithAI} disabled={aiLoading || description.trim().length < 20}>
                {aiLoading ? (isPersian ? "در حال تحلیل..." : "Analyzing...") : (isPersian ? "تحلیل با هوش مصنوعی" : "Analyze with AI")}
                <span aria-hidden="true">✳</span>
              </button>
              <span>{isPersian ? "هوش مصنوعی نیازها را استخراج می‌کند؛ مبلغ از داده‌های مرجع بازار و ضرایب شفاف محاسبه می‌شود." : "AI extracts scope; the estimate uses market references and explicit scope adjustments."}</span>
            </div>
            {aiNotice ? <p className="pricing-feedback" role="status">{aiNotice}</p> : null}
            {aiSummary ? <div className="pricing-ai-summary"><b>{isPersian ? "خلاصه نیاز پروژه" : "Project brief"}</b><p>{aiSummary}</p></div> : null}
          </div>

          <div className="pricing-card">
            <div className="pricing-card-heading">
              <span className="pricing-step">02</span>
              <div><h2>{isPersian ? "تنظیمات پروژه" : "Project details"}</h2><p>{isPersian ? "پیشنهاد هوش مصنوعی را بررسی یا اصلاح کن." : "Review or adjust the AI suggestions."}</p></div>
            </div>

            <div className="pricing-fields-grid">
              <label className="pricing-field">
                <span>{isPersian ? "نوع پروژه" : "Project type"}</span>
                <select value={projectType} onChange={(event) => setProjectType(event.target.value as ProjectKind)}>
                  {projectOptions.map((option) => <option key={option.value} value={option.value}>{isPersian ? option.fa : option.en}</option>)}
                </select>
              </label>
              <label className="pricing-field">
                <span>{isPersian ? "تعداد صفحات" : "Number of pages"}</span>
                <input type="number" min={1} max={50} value={pages} onChange={(event) => setPages(Math.min(50, Math.max(1, Number(event.target.value) || 1)))} />
              </label>
            </div>

            <label className="pricing-field pricing-field-wide">
              <span>{isPersian ? "روش اجرا" : "Implementation"}</span>
              <select value={implementation} onChange={(event) => setImplementation(event.target.value as ImplementationKind)}>
                <option value="wordpress">{isPersian ? "وردپرس" : "WordPress"}</option>
                <option value="custom">{isPersian ? "توسعه و برنامه‌نویسی اختصاصی" : "Custom development"}</option>
              </select>
            </label>

            <div className="pricing-label">{isPersian ? "سطح طراحی" : "Design level"}</div>
            <div className="pricing-choice-row">
              <label className={designLevel === "standard" ? "is-selected" : ""}>
                <input type="radio" name="designLevel" value="standard" checked={designLevel === "standard"} onChange={() => setDesignLevel("standard")} />
                <span><b>{isPersian ? "استاندارد" : "Standard"}</b><small>{isPersian ? "طراحی تمیز و حرفه‌ای" : "Clean, professional design"}</small></span>
              </label>
              <label className={designLevel === "premium" ? "is-selected" : ""}>
                <input type="radio" name="designLevel" value="premium" checked={designLevel === "premium"} onChange={() => setDesignLevel("premium")} />
                <span><b>{isPersian ? "اختصاصی و پیشرفته" : "Premium / custom"}</b><small>{isPersian ? "جزئیات و طراحی اختصاصی‌تر" : "More custom visual treatment"}</small></span>
              </label>
            </div>

            <div className="pricing-label">{isPersian ? "امکانات مورد نیاز" : "Extra features"}</div>
            <div className="pricing-feature-grid">
              {featureOptions.map((feature) => (
                <label key={feature.key} className={features[feature.key] ? "is-selected" : ""}>
                  <input
                    type="checkbox"
                    checked={features[feature.key]}
                    onChange={(event) => setFeatures((current) => ({ ...current, [feature.key]: event.target.checked }))}
                  />
                  <span>{isPersian ? feature.fa : feature.en}</span>
                </label>
              ))}
            </div>
          </div>

          {estimate ? (
            <div className="pricing-card pricing-order-card">
              <div className="pricing-card-heading">
                <span className="pricing-step">03</span>
                <div><h2>{isPersian ? "ثبت درخواست همین برآورد" : "Send this estimate"}</h2><p>{isPersian ? "اطلاعات تماس را بفرست تا جزئیات پروژه را بررسی کنم." : "Share your contact details so the project can be reviewed."}</p></div>
              </div>
              {orderSent ? (
                <p className="pricing-success" role="status">{orderNotice}</p>
              ) : (
                <form className="pricing-order-form" onSubmit={submitOrder}>
                  <div className="pricing-fields-grid">
                    <label className="pricing-field"><span>{isPersian ? "نام" : "Name"}</span><input value={customerName} onChange={(event) => setCustomerName(event.target.value)} required minLength={2} maxLength={120} /></label>
                    <label className="pricing-field"><span>{isPersian ? "ایمیل" : "Email"}</span><input type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} required maxLength={254} /></label>
                    <label className="pricing-field"><span>{isPersian ? "شماره تماس (اختیاری)" : "Phone (optional)"}</span><input type="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} maxLength={40} /></label>
                    <label className="pricing-field pricing-field-wide"><span>{isPersian ? "توضیحات تکمیلی (اختیاری)" : "Additional notes (optional)"}</span><textarea rows={3} value={customerNote} onChange={(event) => setCustomerNote(event.target.value)} maxLength={3000} /></label>
                  </div>
                  <button type="submit" className="button button-lime" disabled={submitting || !estimate}>
                    {submitting ? (isPersian ? "در حال ثبت..." : "Submitting...") : (isPersian ? "ارسال درخواست پروژه" : "Submit project inquiry")}
                    <span aria-hidden="true">↗</span>
                  </button>
                  {orderNotice ? <p className="pricing-feedback" role="status">{orderNotice}</p> : null}
                </form>
              )}
            </div>
          ) : null}
        </div>

        <aside className="pricing-result-column">
          <div className="pricing-result-card" aria-live="polite">
            <div className="pricing-result-top">
              <span>{isPersian ? "برآورد بر پایه داده‌های بازار" : "MARKET-REFERENCED ESTIMATE"}</span>
              <i />
            </div>
            <p className="pricing-result-kicker">{isPersian ? "پیشنهاد اولیه Webnext" : "WEBNEXT INDICATIVE QUOTE"}</p>
            {estimateLoading && !estimate ? (
              <div className="pricing-result-loading">{isPersian ? "در حال دریافت تعرفه..." : "Loading current rates..."}</div>
            ) : estimate ? (
              <>
                <div className="pricing-result-amount">{formatMoney(estimate.total)}<small>{currencyLabel()}</small></div>
                <div className="pricing-result-meta">{isPersian ? (implementation === "wordpress" ? "مبنای اجرا: وردپرس" : "مبنای اجرا: توسعه اختصاصی") : (implementation === "wordpress" ? "Implementation: WordPress" : "Implementation: custom development")} {" · "} {isPersian ? `${estimate.sourceCount} منبع قیمت` : `${estimate.sourceCount} price sources`}</div>
                <div className="pricing-result-meta">
                  {isPersian
                    ? `اعتبار داده: ${estimate.confidence === "high" ? "بالا" : estimate.confidence === "medium" ? "متوسط" : "محدود"}`
                    : `Data confidence: ${estimate.confidence}`}
                </div>
                {estimate.marketMedian ? (
                  <div className="pricing-result-meta">
                    {isPersian ? "میانهٔ قیمت منابع قابل مقایسه: " : "Comparable market median: "}
                    <b>{formatMoney(estimate.marketMedian)} {currencyLabel()}</b>
                  </div>
                ) : null}
                <div className="pricing-market-range">
                  <span>{isPersian ? "بازهٔ مرجع بازار" : "Market reference range"}</span>
                  <b>
                    {formatMoney(estimate.rangeMin)}
                    {estimate.rangeMax ? (isPersian ? " تا " + formatMoney(estimate.rangeMax) + " تومان" : " – " + formatMoney(estimate.rangeMax) + " Toman") : (isPersian ? " به بالا؛ نیازمند بررسی" : "+; manual review required")}
                  </b>
                </div>
                {estimate.needsManualReview ? <p className="pricing-feedback">{isPersian ? "منابع عمومی برای تعیین سقف قیمت این نوع پروژه کافی نیستند؛ این مبلغ فقط نقطهٔ شروع بررسی است." : "Public references do not establish an upper price for this project type. Treat this as a starting point for manual review."}</p> : null}
                <div className="pricing-breakdown">
                  {estimate.breakdown.map((item) => (
                    <div className="pricing-breakdown-row" key={item.key}>
                      <span>{isPersian ? item.labelFa : item.labelEn}</span>
                      <b>{formatMoney(item.amount)}</b>
                    </div>
                  ))}
                  <div className="pricing-breakdown-total">
                    <span>{isPersian ? "پیشنهاد اولیه" : "Indicative estimate"}</span>
                    <b>{formatMoney(estimate.total)} {currencyLabel()}</b>
                  </div>
                </div>
                <div className="pricing-result-updated">
                  {isPersian ? "قدیمی‌ترین دادهٔ استفاده‌شده در این برآورد:" : "Oldest reference used in this estimate:"}<br />
                  {new Intl.DateTimeFormat(isPersian ? "fa-IR" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(estimate.updatedAt))}
                </div>
                <div className="pricing-result-sources">
                  <b>{isPersian ? "منابع مرجع" : "Reference sources"}</b>
                  {estimate.sources.map((source) => (
                    <a href={source.url} key={source.url + source.name} target="_blank" rel="noreferrer">
                      <span>{source.name}</span>
                      <small>{source.note}</small>
                    </a>
                  ))}
                </div>
                <p className="pricing-result-disclaimer">{isPersian
                  ? "این مبلغ برآورد اولیه است، نه پیشنهاد قطعی. قیمت‌های عمومی ممکن است از نظر دامنهٔ خدمات متفاوت باشند. منابعی که فقط «قیمت شروع» اعلام کرده‌اند، به‌عنوان سقف بازار محاسبه نشده‌اند. برای وب‌اپلیکیشن و پروژه‌های پیچیده، بررسی انسانی ضروری است."
                  : "This is an indicative estimate, not a binding offer. Published packages may differ in scope. Starting prices are not treated as market ceilings. Complex applications require manual review."}</p>
              </>
            ) : (
              <div className="pricing-result-error">{estimateError || (isPersian ? "فعلاً امکان محاسبه وجود ندارد." : "An estimate is not available yet.")}</div>
            )}
          </div>
          <div className="pricing-side-note">
            <span>✳</span>
            <p>{isPersian
              ? "منابع قیمت و جایگاه پیشنهادی Webnext در پنل مدیریت قابل بررسی و تنظیم هستند."
              : "Market references and the suggested Webnext price positioning can be reviewed in the admin panel."}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
