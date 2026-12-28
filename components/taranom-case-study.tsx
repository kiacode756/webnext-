import Link from "next/link";

type TaranomCaseStudyProps = { locale?: "en" | "fa"; coverImage?: string | null };

// Replace this one URL when Taranom Poost moves to its final domain.
const previewWebsiteUrl = "https://taranom-poost-preview-production.up.railway.app/";

export function TaranomCaseStudy({ locale = "en", coverImage }: TaranomCaseStudyProps) {
  const fa = locale === "fa";
  const features = fa
    ? [
        ["01", "کشف و جست‌وجوی محصولات", "فروشگاه با دسته‌بندی، فیلتر برند و نوع پوست، مرتب‌سازی و جست‌وجوی محصولات."],
        ["02", "صفحه اختصاصی محصول", "گالری تصاویر، مشخصات، ترکیبات، روش مصرف و هشدارهای هر محصول."],
        ["03", "فرایند خرید", "سبد خرید، کد تخفیف، حساب مشتری، علاقه‌مندی‌ها، دیدگاه‌ها و تسویه‌حساب."],
        ["04", "پنل مدیریت فروشگاه", "مدیریت محصولات، برندها، دسته‌بندی‌ها، موجودی، سفارش‌ها، مشتریان و کدهای رهگیری."],
      ]
    : [
        ["01", "Product discovery", "A searchable storefront with categories, brand and skin-type filters, and sorting."],
        ["02", "Detailed product pages", "Product galleries, specifications, ingredients, usage instructions, and warnings."],
        ["03", "Shopping flow", "Cart, discount codes, customer accounts, wishlists, reviews, and checkout."],
        ["04", "Store administration", "Manage products, brands, categories, stock, orders, customers, and tracking codes."],
      ];

  const stack = ["PHP 8.2+", "MySQL / MariaDB", "HTML", "CSS", "JavaScript", "PDO"];
  const homeHref = fa ? "/fa#work" : "/#work";
  const contactHref = fa ? "/fa#contact" : "/#contact";

  return (
    <main className={`case-study-page ${fa ? "case-study-fa" : ""}`} dir={fa ? "rtl" : "ltr"}>
      <section className="case-study-hero">
        <div className="container">
          <div className="case-breadcrumb">
            <Link href={homeHref}>{fa ? "نمونه‌کارها" : "Work"}</Link>
            <span>/</span><span>ترنم پوست</span>
          </div>
          <div className="case-hero-grid">
            <div className="case-hero-copy">
              <p className="section-index">{fa ? "مطالعه موردی ۰۱ / فروشگاه اینترنتی" : "CASE STUDY 01 / E-COMMERCE"}</p>
              <h1>{fa ? "ترنم پوست" : "Taranom Poost"}<span>.</span></h1>
              <p className="case-lead">
                {fa
                  ? "یک فروشگاه فارسی و راست‌چین برای محصولات مراقبت از پوست؛ با تجربه خرید منظم، اطلاعات شفاف محصول و پنل مدیریت اختصاصی."
                  : "A Persian, right-to-left skincare store built around clear product information, a considered shopping experience, and a dedicated admin workflow."}
              </p>
              <div className="case-status-row">
                <span className="case-status"><i />{fa ? "نسخه آزمایشی آنلاین" : "Live preview"}</span>
                <span className="case-year">2026</span>
              </div>
              <div className="case-hero-actions">
                <a className="button button-lime" href={previewWebsiteUrl} target="_blank" rel="noreferrer">
                  {fa ? "مشاهده وب‌سایت زنده" : "View live website"} <span aria-hidden="true">↗</span>
                </a>
                <a className="button button-ghost" href={contactHref}>
                  {fa ? "درخواست پروژه مشابه" : "Build something similar"}
                </a>
              </div>
            </div>
            <div className="case-hero-image-wrap">
              <img className="case-hero-image" src={coverImage || "/projects/taranom-poost/hero-slide-01.png"}
                alt={fa ? "بنر تبلیغاتی محصولات مراقبت پوست ترنم پوست" : "Taranom Poost skincare campaign banner"} />
              <span className="case-image-note">{fa ? "بنر اسلایدر صفحه اصلی" : "HOMEPAGE CAMPAIGN BANNER"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="case-overview-section">
        <div className="container case-overview-grid">
          <div>
            <p className="section-index">{fa ? "درباره پروژه" : "THE OVERVIEW"}</p>
            <h2>{fa ? "تجربه خرید محصولات پوستی، از کشف تا ثبت سفارش." : "A clearer path from product discovery to checkout."}</h2>
          </div>
          <div className="case-overview-copy">
            <p>{fa
              ? "ترنم پوست با هدف ارائه یک تجربه خرید ساده و قابل فهم برای محصولات مراقبت از پوست طراحی و توسعه داده شد. رابط کاربری فارسی و راست‌چین است و ساختار فروشگاه به بازدیدکننده کمک می‌کند محصولات را بر اساس دسته‌بندی، برند و نوع پوست پیدا کند."
              : "Taranom Poost was designed and developed as a focused online store for skincare products. Its Persian RTL interface helps visitors browse by category, brand, and skin type, then review product details before adding items to their cart."}</p>
            <p>{fa
              ? "در کنار تجربه مشتری، پنل مدیریتی اختصاصی برای اداره روزمره فروشگاه در نظر گرفته شده تا محصولات، موجودی، سفارش‌ها و محتوای صفحه اصلی بدون ویرایش مستقیم کد مدیریت شوند."
              : "Alongside the customer experience, a dedicated admin panel supports day-to-day store operations, so products, inventory, orders, and homepage content can be managed without editing the source code."}</p>
          </div>
        </div>
      </section>

      <section className="case-features-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="section-index">{fa ? "قابلیت‌های اصلی" : "CORE FEATURES"}</p>
              <h2>{fa ? "فروشگاه از دو سمت ساخته شد." : "Built for shoppers and store owners."}</h2>
            </div>
            <p className="section-intro">{fa
              ? "هم تجربه مشتری و هم ابزارهای مدیریتی در یک محصول یکپارچه قرار گرفته‌اند."
              : "The customer-facing shopping experience and store-management tools live in one integrated product."}</p>
          </div>
          <div className="case-feature-grid">
            {features.map(([number, title, body]) => (
              <article className="case-feature-card" key={number}>
                <span>{number}</span><h3>{title}</h3><p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="case-gallery-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="section-index">{fa ? "هویت بصری فروشگاه" : "VISUAL DIRECTION"}</p>
              <h2>{fa ? "بنرها و معرفی برندها." : "Campaigns and brand showcases."}</h2>
            </div>
            <p className="section-intro">{fa
              ? "نمونه‌هایی از بنرهای طراحی‌شده برای اسلایدر و معرفی برندهای فروشگاه."
              : "A selection of campaign banners created for the store homepage slider and brand discovery."}</p>
          </div>
          <div className="case-gallery-grid">
            <figure className="case-gallery-item case-gallery-item-wide">
              <img src="/projects/taranom-poost/hero-slide-01.png" alt={fa ? "بنر اول فروشگاه ترنم پوست" : "Taranom Poost homepage banner one"} loading="lazy" />
              <figcaption>{fa ? "بنر تبلیغاتی اول" : "Homepage banner 01"}</figcaption>
            </figure>
            <figure className="case-gallery-item">
              <img src="/projects/taranom-poost/hero-slide-02.png" alt={fa ? "بنر دوم فروشگاه ترنم پوست" : "Taranom Poost homepage banner two"} loading="lazy" />
              <figcaption>{fa ? "بنر تبلیغاتی دوم" : "Homepage banner 02"}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="case-tech-section">
        <div className="container case-tech-grid">
          <div>
            <p className="section-index">{fa ? "فناوری‌های استفاده‌شده" : "THE STACK"}</p>
            <h2>{fa ? "فناوری متناسب با میزبانی پروژه." : "A practical stack for the target hosting."}</h2>
            <p className="case-tech-note">{fa
              ? "نسخه فعلی با PHP و MySQL توسعه داده شده و برای اجرا به محیط میزبانی سازگار با PHP و Apache یا LiteSpeed نیاز دارد."
              : "The current build uses PHP and MySQL and targets a hosting environment that supports PHP with Apache or LiteSpeed."}</p>
          </div>
          <div className="case-tech-tags">
            {stack.map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>
        <div className="container case-integrations-note">
          <span className="case-integrations-mark">i</span>
          <p>{fa
            ? "یادداشت انتشار: اتصال سمت سرور زرین‌پال در پروژه پیش‌بینی شده، اما فعال‌سازی پرداخت واقعی به شناسه پذیرنده نیاز دارد. هزینه ارسال و کد رهگیری در پنل مدیریت ثبت می‌شوند؛ اتصال خودکار API شرکت‌های حمل‌ونقل در این نسخه وجود ندارد."
            : "Release note: server-side Zarinpal support is prepared, but live payments require the store's merchant ID. Shipping fees and tracking codes are managed in the admin panel; automatic carrier API integration is not included in this version."}</p>
        </div>
      </section>

      <section className="case-cta-section">
        <div className="container case-cta-inner">
          <div>
            <p className="section-index">{fa ? "پروژه بعدی تو؟" : "YOUR NEXT PROJECT"}</p>
            <h2>{fa ? "برای ایده‌ات فروشگاه یا وب‌اپ بسازیم؟" : "Have a digital product in mind?"}</h2>
          </div>
          <a className="button button-lime" href={contactHref}>{fa ? "شروع گفتگو" : "Let's talk"} <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </main>
  );
}
