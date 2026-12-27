"use client";

import Link from "next/link";
import type { Locale } from "@/lib/site";

type SiteHeaderProps = {
  locale?: Locale;
};

export function SiteHeader({ locale = "en" }: SiteHeaderProps) {
  const isPersian = locale === "fa";
  const navItems = isPersian
    ? [
        { label: "نمونه‌کارها", href: "#work" },
        { label: "خدمات", href: "#services" },
        { label: "درباره من", href: "#about" },
        { label: "ارتباط", href: "#contact" },
      ]
    : [
        { label: "Work", href: "#work" },
        { label: "Services", href: "#services" },
        { label: "About", href: "#about" },
        { label: "Contact", href: "#contact" },
      ];

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={isPersian ? "/fa" : "/"} className="brand" aria-label="Webnext home">
          webnext<span>.</span>
        </Link>

        <nav className="desktop-nav" aria-label={isPersian ? "ناوبری اصلی" : "Main navigation"}>
          {navItems.map((item) => (
            <a href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <Link
            className="language-switch"
            href={isPersian ? "/" : "/fa"}
            aria-label={isPersian ? "Switch to English" : "تغییر زبان به فارسی"}
          >
            {isPersian ? "EN" : "FA"}
          </Link>
          <a className="button button-small button-lime header-cta" href="#contact">
            {isPersian ? "شروع پروژه" : "Start a project"} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </header>
  );
}
