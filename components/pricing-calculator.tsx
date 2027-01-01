"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { DesignLevel, PricingFeatures, ProjectKind } from "@/lib/pricing";
import type { ImplementationKind } from "@/lib/market-pricing";
import type { Locale } from "@/lib/site";

type ProductVolume = "upTo50" | "51to200" | "201to1000" | "over1000";
type ContentReadiness = "ready" | "partial" | "needed";
type BrandPackage = "existing" | "logo" | "full";
type LaunchSpeed = "standard" | "fast" | "urgent";
type SupportMonths = 0 | 3 | 6 | 12;

type AdvancedFeatures = {
  booking: boolean;
  shipping: boolean;
  sms: boolean;
  crm: boolean;
  advancedSearch: boolean;
  subscriptions: boolean;
  reports: boolean;
};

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

const initialAdvancedFeatures: AdvancedFeatures = {
  booking: false,
  shipping: false,
  sms: false,
  crm: false,
  advancedSearch: false,
  subscriptions: false,
  reports: false,
};

const projectOptions = [
  { value: "landing", fa: "لندینگ‌پیج", en: "Landing page" },
  { value: "corporate", fa: "وب‌سایت شرکتی", en: "Business website" },
  { value: "ecommerce", fa: "فروشگاه اینترنتی", en: "E-commerce store" },
  { value: "webapp", fa: "وب‌اپلیکیشن اختصاصی", en: "Custom web application" },
] as const;

const featureOptions: Array<{ key: keyof PricingFeatures; fa: string; en: string; faHelp: string; enHelp: string }> = [
  {
    key: "login",
    fa: "ثبت‌نام و ورود کاربران",
    en: "User accounts and login",
    faHelp: "بازدیدکننده حساب می‌سازد، وارد می‌شود و اطلاعات یا سفارش‌های خودش را می‌بیند. مناسب سایت‌هایی با مشتری ثابت یا پنل کاربری.",
    enHelp: "Visitors can create accounts, sign in, and view their profile or orders. Useful for sites with returning customers or member areas.",
  },
  {
    key: "dashboard",
    fa: "پنل مدیریت اختصاصی",
    en: "Custom admin dashboard",
    faHelp: "از یک محیط مدیریتی، محتوا، محصولات، سفارش‌ها و کاربران را کنترل می‌کنی؛ بدون اینکه برای هر تغییر سراغ برنامه‌نویس بروی.",
    enHelp: "Manage content, products, orders, and users from one private dashboard without needing a developer for every routine update.",
  },
  {
    key: "payment",
    fa: "درگاه پرداخت آنلاین",
    en: "Online payment gateway",
    faHelp: "مشتری هزینه را اینترنتی پرداخت می‌کند و نتیجه پرداخت به سفارش وصل می‌شود. برای فروش محصول یا دریافت هزینه خدمات آنلاین.",
    enHelp: "Customers pay online and the payment result is linked to their order. Useful for selling products or collecting service fees.",
  },
  {
    key: "multilingual",
    fa: "چندزبانه‌سازی",
    en: "Multiple languages",
    faHelp: "محتوا و بخش‌های سایت به دو یا چند زبان نمایش داده می‌شوند و کاربر می‌تواند زبان دلخواهش را انتخاب کند.",
    enHelp: "Shows your site content in two or more languages so visitors can switch to their preferred language.",
  },
  {
    key: "ai",
    fa: "اتصال به هوش مصنوعی",
    en: "AI integration",
    faHelp: "امکان‌هایی مثل چت‌بات پاسخ‌گو، پیشنهاد هوشمند یا تولید و دسته‌بندی محتوا را به سایت اضافه می‌کند؛ نوع اتصال باید مشخص شود.",
    enHelp: "Adds features such as an AI support assistant, smart recommendations, or content generation. The exact integration is scoped separately.",
  },
  {
    key: "seo",
    fa: "وبلاگ و سئوی پایه",
    en: "Blog and basic SEO",
    faHelp: "بخش مقالات و تنظیمات پایه عنوان‌ها، توضیحات و ساختار صفحات را فراهم می‌کند تا موتورهای جست‌وجو بهتر سایت را بشناسند؛ رتبه اول را تضمین نمی‌کند.",
    enHelp: "Adds a blog and basic page metadata and structure to help search engines understand your site. It does not guarantee rankings.",
  },
];

const advancedFeatureOptions: Array<{ key: keyof AdvancedFeatures; fa: string; en: string; faHelp: string; enHelp: string }> = [
  {
    key: "booking",
    fa: "رزرو و نوبت‌دهی آنلاین",
    en: "Online booking and appointments",
    faHelp: "مشتری زمان یا خدمت موردنظرش را انتخاب می‌کند و درخواست رزرو ثبت می‌شود؛ مناسب کلینیک، سالن، مشاور و کسب‌وکارهای نوبت‌محور.",
    enHelp: "Customers choose a service or time slot and submit a booking. Useful for clinics, salons, consultants, and appointment-based businesses.",
  },
  {
    key: "shipping",
    fa: "محاسبه و مدیریت ارسال",
    en: "Shipping and delivery management",
    faHelp: "روش و هزینه ارسال را در سفارش مشخص می‌کند و می‌تواند وضعیت آماده‌سازی یا تحویل را نمایش دهد؛ مناسب فروشگاه‌های کالا محور.",
    enHelp: "Adds shipping methods, delivery fees, and order fulfillment status. Useful for stores that deliver physical products.",
  },
  {
    key: "sms",
    fa: "پیامک و اعلان خودکار",
    en: "SMS and automated notifications",
    faHelp: "برای رویدادهایی مثل ثبت سفارش، تغییر وضعیت، یادآوری نوبت یا کد ورود پیامک می‌فرستد؛ هزینه پنل پیامکی جداست.",
    enHelp: "Sends messages for events such as new orders, status updates, appointment reminders, or login codes. SMS provider fees are separate.",
  },
  {
    key: "crm",
    fa: "اتصال به CRM یا حسابداری",
    en: "CRM or accounting integration",
    faHelp: "اطلاعات مشتری و سفارش را بین سایت و نرم‌افزارهای مدیریت مشتری یا حسابداری منتقل می‌کند و ورود دستی اطلاعات را کمتر می‌کند.",
    enHelp: "Connects customer and order data to CRM or accounting software, reducing manual data entry.",
  },
  {
    key: "advancedSearch",
    fa: "جست‌وجو و فیلتر پیشرفته",
    en: "Advanced search and filters",
    faHelp: "کاربر می‌تواند بر اساس قیمت، دسته‌بندی، ویژگی‌ها یا مشخصات مختلف سریع‌تر محصول یا محتوا را پیدا کند.",
    enHelp: "Lets visitors narrow products or content by price, category, attributes, and other criteria.",
  },
  {
    key: "subscriptions",
    fa: "اشتراک و پرداخت دوره‌ای",
    en: "Subscriptions and recurring payments",
    faHelp: "پلن‌های ماهانه یا سالانه و دسترسی مبتنی بر اشتراک ایجاد می‌کند؛ مناسب عضویت ویژه، آموزش و خدمات دوره‌ای.",
    enHelp: "Creates monthly or yearly plans with subscription-based access. Useful for memberships, courses, and recurring services.",
  },
  {
    key: "reports",
    fa: "گزارش‌ها و داشبورد آماری",
    en: "Analytics and reporting dashboard",
    faHelp: "آمارهایی مثل سفارش‌ها، فروش، کاربران و عملکرد سایت را در پنل مدیریتی خلاصه می‌کند تا تصمیم‌گیری ساده‌تر شود.",
    enHelp: "Summarizes metrics such as orders, sales, users, and site performance in the admin area to support better decisions.",
  },
];

const stepLabels = [
  { fa: "نوع پروژه", en: "Project" },
  { fa: "طراحی و محتوا", en: "Design" },
  { fa: "امکانات", en: "Features" },
  { fa: "تحویل و پشتیبانی", en: "Delivery" },
  { fa: "ثبت درخواست", en: "Inquiry" },
];

export function PricingCalculator({ locale = "en" }: { locale?: Locale }) {
  const isPersian = locale === "fa";
  const [activeStep, setActiveStep] = useState(0);
  const [projectType, setProjectType] = useState<ProjectKind>("corporate");
  const [implementation, setImplementation] = useState<ImplementationKind>("custom");
  const [pages, setPages] = useState(5);
  const [productVolume, setProductVolume] = useState<ProductVolume>("upTo50");
  const [designLevel, setDesignLevel] = useState<DesignLevel>("standard");
  const [contentReadiness, setContentReadiness] = useState<ContentReadiness>("ready");
  const [brandPackage, setBrandPackage] = useState<BrandPackage>("existing");
  const [launchSpeed, setLaunchSpeed] = useState<LaunchSpeed>("standard");
  const [supportMonths, setSupportMonths] = useState<SupportMonths>(3);
  const [features, setFeatures] = useState<PricingFeatures>(initialFeatures);
  const [advancedFeatures, setAdvancedFeatures] = useState<AdvancedFeatures>(initialAdvancedFeatures);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [estimateError, setEstimateError] = useState("");
  const [estimateLoading, setEstimateLoading] = useState(true);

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
          body: JSON.stringify({
            projectType,
            implementation,
            pages,
            productVolume,
            designLevel,
            contentReadiness,
            brandPackage,
            launchSpeed,
            supportMonths,
            features,
            advancedFeatures,
          }),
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
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    projectType, implementation, pages, productVolume, designLevel, contentReadiness,
    brandPackage, launchSpeed, supportMonths, features, advancedFeatures, isPersian,
  ]);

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

  function toggleFeature(key: keyof PricingFeatures, checked: boolean) {
    setFeatures((current) => ({ ...current, [key]: checked }));
  }

  function toggleAdvancedFeature(key: keyof AdvancedFeatures, checked: boolean) {
    setAdvancedFeatures((current) => ({ ...current, [key]: checked }));
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!estimate) return;

    setSubmitting(true);
    setOrderNotice("");
    const selectedProject = projectOptions.find((item) => item.value === projectType);
    const featureText = featureOptions
      .filter((feature) => features[feature.key])
      .map((feature) => isPersian ? feature.fa : feature.en);
    const advancedFeatureText = advancedFeatureOptions
      .filter((feature) => advancedFeatures[feature.key])
      .map((feature) => isPersian ? feature.fa : feature.en);
    const totalText = `${formatMoney(estimate.total)} ${currencyLabel() || estimate.currencyCode}`;

    const selections = [
      isPersian ? `حجم محصولات: ${({ upTo50: "تا ۵۰ محصول", "51to200": "۵۱ تا ۲۰۰ محصول", "201to1000": "۲۰۱ تا ۱۰۰۰ محصول", over1000: "بیش از ۱۰۰۰ محصول" } as const)[productVolume]}` : `Product volume: ${productVolume}`,
      isPersian ? `وضعیت محتوا: ${({ ready: "آماده", partial: "بخشی آماده", needed: "نیازمند تولید محتوا" } as const)[contentReadiness]}` : `Content readiness: ${contentReadiness}`,
      isPersian ? `هویت بصری: ${({ existing: "دارای هویت بصری", logo: "طراحی لوگو", full: "هویت بصری کامل" } as const)[brandPackage]}` : `Branding: ${brandPackage}`,
      isPersian ? `زمان‌بندی: ${({ standard: "عادی", fast: "فشرده", urgent: "فوری" } as const)[launchSpeed]}` : `Timeline: ${launchSpeed}`,
      isPersian ? `پشتیبانی: ${supportMonths === 0 ? "بدون پشتیبانی" : supportMonths + " ماه"}` : `Support: ${supportMonths} months`,
    ];

    const details = [
      isPersian ? "ثبت درخواست از ماشین‌حساب پیشرفته Webnext" : "Inquiry submitted from the Webnext advanced calculator",
      isPersian ? `نوع پروژه: ${selectedProject?.fa}` : `Project type: ${selectedProject?.en}`,
      isPersian ? `روش اجرا: ${implementation === "wordpress" ? "وردپرس" : "توسعه اختصاصی"}` : `Implementation: ${implementation}`,
      isPersian ? `تعداد صفحات: ${pages}` : `Pages: ${pages}`,
      isPersian ? `سطح طراحی: ${designLevel === "premium" ? "اختصاصی و پیشرفته" : "استاندارد"}` : `Design level: ${designLevel}`,
      ...selections,
      isPersian ? `امکانات اصلی: ${featureText.join("، ") || "بدون امکان اضافه"}` : `Core features: ${featureText.join(", ") || "None"}`,
      isPersian ? `امکانات پیشرفته: ${advancedFeatureText.join("، ") || "بدون امکان اضافه"}` : `Advanced features: ${advancedFeatureText.join(", ") || "None"}`,
      isPersian ? `برآورد پیشنهادی Webnext: ${totalText}` : `Webnext estimate: ${totalText}`,
      isPersian ? `بازه مرجع: ${formatMoney(estimate.rangeMin)} تا ${estimate.rangeMax ? formatMoney(estimate.rangeMax) : "بالاتر؛ نیازمند بررسی"}` : `Reference range: ${formatMoney(estimate.rangeMin)} to ${estimate.rangeMax ? formatMoney(estimate.rangeMax) : "open-ended; review required"}`,
      isPersian ? `تعداد منابع: ${estimate.sourceCount}` : `Sources: ${estimate.sourceCount}`,
      isPersian ? `سطح اطمینان: ${estimate.confidence}` : `Data confidence: ${estimate.confidence}`,
      customerNote ? (isPersian ? `توضیحات تکمیلی: ${customerNote}` : `Additional notes: ${customerNote}`) : "",
      isPersian ? "این مبلغ برآورد اولیه است و پس از بررسی محدوده پروژه تأیید می‌شود." : "This is an indicative estimate and will be confirmed after scope review.",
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

  const stepHeading = [
    isPersian ? "مشخصات اصلی پروژه" : "Project basics",
    isPersian ? "طراحی و محتوای سایت" : "Design and content",
    isPersian ? "امکانات و اتصال‌ها" : "Features and integrations",
    isPersian ? "زمان تحویل و پشتیبانی" : "Delivery and support",
    isPersian ? "ثبت درخواست پروژه" : "Project inquiry",
  ][activeStep];

  return (
    <section className={`pricing-calculator ${isPersian ? "pricing-calculator-fa" : ""}`} dir={isPersian ? "rtl" : "ltr"}>
      <div className="pricing-intro">
        <p className="pricing-eyebrow">{isPersian ? "WEBNEXT / ماشین‌حساب پیشرفته" : "WEBNEXT / ADVANCED CALCULATOR"}</p>
        <h1>{isPersian ? <>هزینه پروژه‌ات را<br /><span>دقیق‌تر برآورد کن.</span></> : <>Plan your next<br /><span>digital project.</span></>}</h1>
        <p>{isPersian
          ? "با انتخاب نوع پروژه، طراحی، امکانات و زمان‌بندی، برآورد اولیه بر اساس داده‌های بازار ایران محاسبه می‌شود."
          : "Choose your project type, design, features and timeline to receive an indicative estimate based on Iranian market references."}</p>
      </div>

      <div className="pricing-layout pricing-layout-single">
        <div className="pricing-form-column">
          <div className="pricing-card pricing-wizard-card">
            <div className="pricing-wizard-top">
              <div>
                <span className="pricing-step">{String(activeStep + 1).padStart(2, "0")} / 05</span>
                <h2>{stepHeading}</h2>
              </div>
              <span className="pricing-wizard-percent">{Math.round(((activeStep + 1) / stepLabels.length) * 100)}%</span>
            </div>

            <div className="pricing-stepper">
              {stepLabels.map((step, index) => (
                <button
                  type="button"
                  key={step.en}
                  className={`pricing-stepper-item ${activeStep === index ? "is-active" : ""} ${activeStep > index ? "is-complete" : ""}`}
                  onClick={() => setActiveStep(index)}
                  aria-current={activeStep === index ? "step" : undefined}
                >
                  <span>{activeStep > index ? "✓" : index + 1}</span>
                  <small>{isPersian ? step.fa : step.en}</small>
                </button>
              ))}
            </div>

            {activeStep === 0 ? (
              <div className="pricing-wizard-section">
                <div className="pricing-fields-grid">
                  <label className="pricing-field">
                    <span>{isPersian ? "نوع پروژه" : "Project type"}</span>
                    <select value={projectType} onChange={(event) => setProjectType(event.target.value as ProjectKind)}>
                      {projectOptions.map((option) => <option key={option.value} value={option.value}>{isPersian ? option.fa : option.en}</option>)}
                    </select>
                  </label>
                  <label className="pricing-field">
                    <span>{isPersian ? "روش اجرا" : "Implementation"}</span>
                    <select value={implementation} onChange={(event) => setImplementation(event.target.value as ImplementationKind)}>
                      <option value="wordpress">{isPersian ? "وردپرس" : "WordPress"}</option>
                      <option value="custom">{isPersian ? "توسعه و برنامه‌نویسی اختصاصی" : "Custom development"}</option>
                    </select>
                  </label>
                  <label className="pricing-field">
                    <span>{isPersian ? "تعداد صفحات" : "Number of pages"}</span>
                    <input type="number" min={1} max={50} value={pages} onChange={(event) => setPages(Math.min(50, Math.max(1, Number(event.target.value) || 1)))} />
                  </label>
                  {projectType === "ecommerce" ? (
                    <label className="pricing-field">
                      <span>{isPersian ? "تعداد تقریبی محصولات" : "Approximate product count"}</span>
                      <select value={productVolume} onChange={(event) => setProductVolume(event.target.value as ProductVolume)}>
                        <option value="upTo50">{isPersian ? "تا ۵۰ محصول" : "Up to 50 products"}</option>
                        <option value="51to200">{isPersian ? "۵۱ تا ۲۰۰ محصول" : "51–200 products"}</option>
                        <option value="201to1000">{isPersian ? "۲۰۱ تا ۱۰۰۰ محصول" : "201–1,000 products"}</option>
                        <option value="over1000">{isPersian ? "بیش از ۱۰۰۰ محصول" : "Over 1,000 products"}</option>
                      </select>
                    </label>
                  ) : null}
                </div>
                <p className="pricing-field-hint">
                  {isPersian
                    ? "اگر فروشگاه انتخاب کنی، تعداد محصولات هم در پیچیدگی ورود اطلاعات، جست‌وجو و مدیریت فروشگاه اثر می‌گذارد."
                    : "For stores, product volume affects catalog setup, search, and management complexity."}
                </p>
              </div>
            ) : null}

            {activeStep === 1 ? (
              <div className="pricing-wizard-section">
                <div className="pricing-label">{isPersian ? "سطح طراحی" : "Design level"}</div>
                <div className="pricing-choice-row">
                  <label className={designLevel === "standard" ? "is-selected" : ""}>
                    <input type="radio" name="designLevel" checked={designLevel === "standard"} onChange={() => setDesignLevel("standard")} />
                    <span><b>{isPersian ? "استاندارد" : "Standard"}</b><small>{isPersian ? "طراحی تمیز و حرفه‌ای بر اساس ساختارهای متداول" : "Clean, professional design using common patterns"}</small></span>
                  </label>
                  <label className={designLevel === "premium" ? "is-selected" : ""}>
                    <input type="radio" name="designLevel" checked={designLevel === "premium"} onChange={() => setDesignLevel("premium")} />
                    <span><b>{isPersian ? "اختصاصی و پیشرفته" : "Premium / custom"}</b><small>{isPersian ? "چیدمان و جزئیات بصری اختصاصی‌تر" : "More custom layouts and visual details"}</small></span>
                  </label>
                </div>

                <div className="pricing-fields-grid pricing-fields-grid-spaced">
                  <label className="pricing-field">
                    <span>{isPersian ? "وضعیت محتوای متنی و تصاویر" : "Content readiness"}</span>
                    <select value={contentReadiness} onChange={(event) => setContentReadiness(event.target.value as ContentReadiness)}>
                      <option value="ready">{isPersian ? "محتوا و تصاویر آماده است" : "Content and images are ready"}</option>
                      <option value="partial">{isPersian ? "بخشی از محتوا آماده است" : "Some content is ready"}</option>
                      <option value="needed">{isPersian ? "تولید محتوا هم لازم دارم" : "Content creation is needed"}</option>
                    </select>
                  </label>
                  <label className="pricing-field">
                    <span>{isPersian ? "هویت بصری و برندینگ" : "Branding and visual identity"}</span>
                    <select value={brandPackage} onChange={(event) => setBrandPackage(event.target.value as BrandPackage)}>
                      <option value="existing">{isPersian ? "لوگو و هویت بصری دارم" : "I already have branding"}</option>
                      <option value="logo">{isPersian ? "طراحی یا اصلاح لوگو لازم است" : "Logo design or refinement"}</option>
                      <option value="full">{isPersian ? "هویت بصری کامل لازم دارم" : "Full visual identity is needed"}</option>
                    </select>
                  </label>
                </div>
              </div>
            ) : null}

            {activeStep === 2 ? (
              <div className="pricing-wizard-section">
                <div className="pricing-label">{isPersian ? "امکانات اصلی" : "Core features"}</div>
                <div className="pricing-feature-grid">
                  {featureOptions.map((feature) => (
                    <label key={feature.key} className={features[feature.key] ? "is-selected" : ""}>
                      <input type="checkbox" checked={features[feature.key]} onChange={(event) => toggleFeature(feature.key, event.target.checked)} />
                      <span className="pricing-feature-copy">
                        <b>{isPersian ? feature.fa : feature.en}</b>
                        <small>{isPersian ? feature.faHelp : feature.enHelp}</small>
                      </span>
                    </label>
                  ))}
                </div>

                <div className="pricing-label pricing-label-spaced">{isPersian ? "امکانات پیشرفته و اتصال‌ها" : "Advanced features and integrations"}</div>
                <div className="pricing-feature-grid">
                  {advancedFeatureOptions.map((feature) => (
                    <label key={feature.key} className={advancedFeatures[feature.key] ? "is-selected" : ""}>
                      <input type="checkbox" checked={advancedFeatures[feature.key]} onChange={(event) => toggleAdvancedFeature(feature.key, event.target.checked)} />
                      <span className="pricing-feature-copy">
                        <b>{isPersian ? feature.fa : feature.en}</b>
                        <small>{isPersian ? feature.faHelp : feature.enHelp}</small>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="pricing-field-hint">
                  {isPersian
                    ? "فقط امکاناتی را انتخاب کن که واقعاً برای پروژه لازم داری؛ انتخاب موارد بیشتر مبلغ برآورد را افزایش می‌دهد."
                    : "Select only the features your project actually needs. Each additional feature affects the estimate."}
                </p>
              </div>
            ) : null}

            {activeStep === 3 ? (
              <div className="pricing-wizard-section">
                <div className="pricing-fields-grid">
                  <label className="pricing-field">
                    <span>{isPersian ? "زمان مورد انتظار برای تحویل" : "Expected delivery timeline"}</span>
                    <select value={launchSpeed} onChange={(event) => setLaunchSpeed(event.target.value as LaunchSpeed)}>
                      <option value="standard">{isPersian ? "زمان‌بندی عادی و منعطف" : "Standard / flexible"}</option>
                      <option value="fast">{isPersian ? "تحویل فشرده (حدود ۲ تا ۳ هفته)" : "Fast delivery (about 2–3 weeks)"}</option>
                      <option value="urgent">{isPersian ? "تحویل فوری (حدود ۱ هفته)" : "Urgent delivery (about 1 week)"}</option>
                    </select>
                  </label>
                  <label className="pricing-field">
                    <span>{isPersian ? "پشتیبانی پس از تحویل" : "Post-launch support"}</span>
                    <select value={supportMonths} onChange={(event) => setSupportMonths(Number(event.target.value) as SupportMonths)}>
                      <option value={0}>{isPersian ? "بدون پشتیبانی اضافه" : "No additional support"}</option>
                      <option value={3}>{isPersian ? "۳ ماه" : "3 months"}</option>
                      <option value={6}>{isPersian ? "۶ ماه" : "6 months"}</option>
                      <option value={12}>{isPersian ? "۱۲ ماه" : "12 months"}</option>
                    </select>
                  </label>
                </div>
                <div className="pricing-delivery-note">
                  <span>✳</span>
                  <p>{isPersian
                    ? "زمان تحویل فشرده به ظرفیت اجرایی و تأیید محدوده پروژه بستگی دارد؛ زمان قطعی پس از بررسی اعلام می‌شود."
                    : "Expedited delivery depends on availability and final scope. A confirmed timeline is provided after review."}</p>
                </div>
              </div>
            ) : null}

            {activeStep < 4 ? (
              <div className="pricing-wizard-actions">
                <button type="button" className="button button-ghost" onClick={() => setActiveStep((step) => Math.max(0, step - 1))} disabled={activeStep === 0}>
                  {isPersian ? "مرحله قبل" : "Back"}
                </button>
                <button type="button" className="button button-lime" onClick={() => setActiveStep((step) => Math.min(4, step + 1))}>
                  {activeStep === 3 ? (isPersian ? "مشاهده برآورد و ثبت درخواست" : "Review and send inquiry") : (isPersian ? "مرحله بعد" : "Continue")}
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
            ) : (
              <div className="pricing-review-summary">
                <div>
                  <b>{isPersian ? "مشخصات انتخاب‌شده" : "Selected project scope"}</b>
                  <p>{isPersian
                    ? `${projectOptions.find((item) => item.value === projectType)?.fa} · ${pages} صفحه · ${implementation === "wordpress" ? "وردپرس" : "توسعه اختصاصی"}`
                    : `${projectOptions.find((item) => item.value === projectType)?.en} · ${pages} pages · ${implementation}`}</p>
                </div>
                <button type="button" className="pricing-edit-link" onClick={() => setActiveStep(0)}>
                  {isPersian ? "ویرایش مشخصات" : "Edit scope"}
                </button>
              </div>
            )}
          </div>

          <div className="pricing-inline-result" aria-live="polite">
            <div className="pricing-inline-result-main">
              <span>{isPersian ? "برآورد اولیه Webnext" : "WEBNEXT INDICATIVE ESTIMATE"}</span>
              {estimateLoading && !estimate ? (
                <strong>{isPersian ? "در حال محاسبه..." : "Calculating..."}</strong>
              ) : estimate ? (
                <strong>{formatMoney(estimate.total)} {currencyLabel()}</strong>
              ) : (
                <strong className="pricing-inline-result-error">
                  {estimateError || (isPersian ? "فعلاً امکان محاسبه وجود ندارد." : "An estimate is not available yet.")}
                </strong>
              )}
            </div>
            {estimate ? (
              <p>
                {isPersian
                  ? "این مبلغ یک برآورد اولیه بر اساس محدوده انتخاب‌شده است و پس از بررسی نهایی تأیید می‌شود."
                  : "This is an indicative estimate based on the selected scope and will be confirmed after review."}
                {estimate.needsManualReview
                  ? (isPersian ? " این پروژه به بررسی دقیق‌تر نیاز دارد." : " This project requires a closer review.")
                  : ""}
              </p>
            ) : null}
          </div>

          {activeStep === 4 && estimate ? (
            <div className="pricing-card pricing-order-card">
              <div className="pricing-card-heading">
                <span className="pricing-step">05</span>
                <div><h2>{isPersian ? "ثبت درخواست همین برآورد" : "Send this estimate"}</h2><p>{isPersian ? "اطلاعات تماس را وارد کن تا جزئیات پروژه بررسی شود." : "Share your contact details so the project can be reviewed."}</p></div>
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
                  <button type="submit" className="button button-lime" disabled={submitting || !estimate || estimateLoading}>
                    {submitting ? (isPersian ? "در حال ثبت..." : "Submitting...") : (isPersian ? "ارسال درخواست پروژه" : "Submit project inquiry")}
                    <span aria-hidden="true">↗</span>
                  </button>
                  {orderNotice ? <p className="pricing-feedback" role="status">{orderNotice}</p> : null}
                </form>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
