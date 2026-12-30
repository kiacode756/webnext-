import { getPortfolioProjects } from "@/lib/portfolio";
import { optimizeCloudinaryImage } from "@/lib/cloudinary-url";
import { OrderForm } from "@/components/order-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const services = [
  { number: "۰۱", title: "طراحی وب‌سایت", detail: "رابط‌های کاربری شفاف و حرفه‌ای برای اولین برخوردی ماندگار." },
  { number: "۰۲", title: "توسعه وب", detail: "وب‌سایت‌های سریع و واکنش‌گرا، متناسب با هدف کسب‌وکار شما." },
  { number: "۰۳", title: "فروشگاه اینترنتی", detail: "فروشگاه‌هایی با تجربه خرید ساده، منظم و قابل اعتماد." },
  { number: "۰۴", title: "وب‌اپلیکیشن اختصاصی", detail: "ابزارهای دیجیتال متناسب با نیازها و فرایندهای واقعی شما." },
];

export const dynamic = "force-dynamic";

export default async function PersianHomePage() {
  const projects = await getPortfolioProjects("fa");
  return (
    <>
      <SiteHeader locale="fa" />
      <main>
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><span className="status-dot" /> توسعه‌دهنده مستقل وب</div>
              <h1>ایده‌ها را به <span>واقعیت</span> دیجیتال تبدیل می‌کنم.</h1>
              <p className="hero-description">
                طراحی و توسعه وب‌سایت‌ها و محصولات دیجیتال مدرن برای افرادی که ایده‌هایی ارزشمند برای اجرا دارند.
              </p>
              <div className="hero-actions">
                <a className="button button-lime" href="#work">مشاهده نمونه‌کارها <span aria-hidden="true">↗</span></a>
                <a className="button button-ghost" href="/fa/pricing">محاسبه هزینه پروژه</a>
              </div>
              <div className="hero-meta"><span>طراحی</span><i /> <span>توسعه</span><i /> <span>جزئیات</span></div>
            </div>
            <div className="hero-art" aria-label="پیش‌نمایش گرافیکی پروژه دیجیتال">
              <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
              <div className="art-sticker">MAKE<br />IT<br /><span>MATTER.</span></div>
              <div className="browser-card">
                <div className="browser-top"><span /><span /><span /><b>webnext / studio</b><i>↗</i></div>
                <div className="browser-content">
                  <div className="browser-kicker">تجربه‌های دیجیتال / ۰۰۱</div>
                  <div className="browser-heading">ایده‌ها را<br /><em>واقعی کن.</em></div>
                  <div className="browser-line" />
                  <div className="browser-bottom"><span>طراحی × کدنویسی</span><strong>WN—01</strong></div>
                </div>
              </div>
              <div className="floating-label label-top">طراحی و<br />توسعه خلاقانه</div>
              <div className="floating-label label-bottom"><span>●</span> آماده همکاری با پروژه‌های جدید</div>
              <div className="art-cross">✳</div>
            </div>
          </div>
          <div className="hero-scroll"><span /> برای کشف بیشتر اسکرول کنید</div>
        </section>

        <section className="ticker" aria-label="توانمندی‌های وب‌نکست">
          <div className="ticker-track"><span>طراحی هدفمند <b>✳</b> کدنویسی حرفه‌ای <b>✳</b> تبدیل ایده به محصول <b>✳</b></span><span>طراحی هدفمند <b>✳</b> کدنویسی حرفه‌ای <b>✳</b> تبدیل ایده به محصول <b>✳</b></span></div>
        </section>

        <section className="section work-section" id="work">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-index">۰۱ / نمونه‌کارها</p><h2>کار خوب.<br /><span>تأثیر واقعی.</span></h2></div>
              <p className="section-intro">مجموعه‌ای در حال رشد از وب‌سایت‌ها، تجربه‌ها و محصولات دیجیتال. هر پروژه با هدف بهتر کردن چیزی آغاز می‌شود.</p>
            </div>
            <div className="work-project-grid" dir="rtl">
              {projects.map((project, index) => (
                <article className="work-project-card" key={project.id}>
                  <a href={`/fa/projects/${project.slug}`} className="work-project-cover">
                    <img src={optimizeCloudinaryImage(project.cover, "f_auto,q_auto,w_960,c_limit")} alt={`تصویر پروژه ${project.title}`} loading="lazy" />
                    <span className="work-project-cover-label">مطالعه موردی {String(index + 1).padStart(2, "0")}</span>
                    <span className="work-project-cover-arrow">↗</span>
                  </a>
                  <div className="work-project-info">
                    <div className="work-project-meta">
                      <span>{project.category}</span>
                      <span className="work-project-status"><i /> {project.featured ? "پروژه ویژه" : "نمونه‌کار"}</span>
                    </div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <div className="work-project-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                    <a className="work-project-link" href={`/fa/projects/${project.slug}`}>مشاهده جزئیات پروژه <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-index">۰۲ / خدمات من</p><h2>از اولین طرح<br />تا <span>نسخه نهایی.</span></h2></div>
              <p className="section-intro">یک همراه فنی و خلاق برای تمام مسیر؛ از شکل دادن ایده تا ساخت و انتشار محصول.</p>
            </div>
            <div className="service-list">
              {services.map((service) => (
                <article className="service-row" key={service.number}>
                  <span className="service-number">{service.number}</span><h3>{service.title}</h3><p>{service.detail}</p><span className="service-arrow">↗</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="container about-grid">
            <div className="about-mark"><span>W</span><i>×</i><b>N</b><small>برند شخصی / ۲۰۲۶</small></div>
            <div className="about-copy">
              <p className="section-index">۰۳ / درباره من</p>
              <h2>ساخته‌شده با کنجکاوی.<br /><span>باورمند به کیفیت.</span></h2>
              <p>من یک توسعه‌دهنده مستقل فول‌استک هستم و از تبدیل ایده‌های پیچیده به تجربه‌های دیجیتال ساده، کاربردی و ماندگار لذت می‌برم.</p>
              <p>وب‌نکست جایی است برای نمایش کارهایی که می‌سازم، مسائلی که حل می‌کنم و ایده‌هایی که در مسیر توسعه هستند.</p>
              <div className="skill-tags"><span>فول‌استک</span><span>فرانت‌اند</span><span>بک‌اند</span><span>تفکر محصول</span></div>
            </div>
          </div>
        </section>

        <section className="section process-section">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-index">۰۴ / روند همکاری</p><h2>فرایند ساده.<br /><span>نتیجه قوی.</span></h2></div>
              <p className="section-intro">همکاری خوب باید از اولین پیام تا تحویل نهایی، شفاف و قابل پیش‌بینی باشد.</p>
            </div>
            <div className="process-grid">
              {[["۰۱","شناخت","هدف، مخاطب و مسئله را دقیق می‌شناسیم."],["۰۲","برنامه‌ریزی","دامنه پروژه و راهکار مناسب را مشخص می‌کنیم."],["۰۳","ساخت","طراحی، توسعه، تست و اصلاح انجام می‌شود."],["۰۴","انتشار","محصول را منتشر می‌کنیم و برای قدم بعد آماده می‌شویم."]].map(([number,title,detail]) => (
                <article className="process-card" key={number}><span>{number}</span><h3>{title}</h3><p>{detail}</p></article>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="container contact-container">
            <div className="contact-heading">
              <p className="section-index">۰۵ / پروژه‌ای در ذهن داری؟</p>
              <h2>بیا با هم<br /><span>بسازیمش.</span></h2>
              <p>ایده، چالش یا حتی یک نقطه شروع داری؟ کمی درباره‌اش بنویس تا قدم بعدی را با هم مشخص کنیم.</p>
              <div className="contact-aside"><span className="status-dot" /> آماده بررسی پروژه‌های جدید</div>
            </div>
            <div className="contact-form-wrap"><OrderForm locale="fa" /></div>
          </div>
        </section>
      </main>
      <SiteFooter locale="fa" />
    </>
  );
}
