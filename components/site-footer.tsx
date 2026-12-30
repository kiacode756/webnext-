import Link from "next/link";
import type { Locale } from "@/lib/site";
import { siteConfig } from "@/lib/site";

type SiteFooterProps = {
  locale?: Locale;
};

export function SiteFooter({ locale = "en" }: SiteFooterProps) {
  const isPersian = locale === "fa";

  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div>
          <Link href={isPersian ? "/fa" : "/"} className="brand footer-brand">
            webnext<span>.</span>
          </Link>
          <p className="footer-tagline">
            {isPersian
              ? "ایده‌های خوب، تجربه‌های دیجیتال بهتر."
              : "Good ideas deserve better digital experiences."}
          </p>
        </div>
        <div className="footer-links">
          <a href={isPersian ? "/fa#work" : "/#work"}>{isPersian ? "نمونه‌کارها" : "Work"}</a>
          <a href={isPersian ? "/fa#services" : "/#services"}>{isPersian ? "خدمات" : "Services"}</a>
          <Link href={isPersian ? "/fa/pricing" : "/pricing"}>{isPersian ? "ماشین‌حساب قیمت" : "Price calculator"}</Link>
          <a href={isPersian ? "/fa#contact" : "/#contact"}>{isPersian ? "ارتباط" : "Contact"}</a>
          <a href={siteConfig.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Webnext</span>
        <span>{isPersian ? "طراحی و توسعه با دقت." : "Designed and built with intention."}</span>
      </div>
    </footer>
  );
}
