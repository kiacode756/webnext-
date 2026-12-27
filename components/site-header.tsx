"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/site";

type SiteHeaderProps = {
  locale?: Locale;
};

export function SiteHeader({ locale = "en" }: SiteHeaderProps) {
  const isPersian = locale === "fa";
  const menuId = useId();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  useEffect(() => {
    if (!isMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMenuOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          href={isPersian ? "/fa" : "/"}
          className="brand"
          aria-label="Webnext home"
          onClick={closeMenu}
        >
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
            onClick={closeMenu}
          >
            {isPersian ? "EN" : "FA"}
          </Link>
          <a className="button button-small button-lime header-cta" href="#contact" onClick={closeMenu}>
            {isPersian ? "شروع پروژه" : "Start a project"} <span aria-hidden="true">↗</span>
          </a>
          <button
            className={`mobile-menu-toggle${isMenuOpen ? " is-open" : ""}`}
            type="button"
            aria-label={isMenuOpen ? (isPersian ? "بستن منو" : "Close menu") : (isPersian ? "باز کردن منو" : "Open menu")}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <nav
        className="mobile-nav-panel"
        id={menuId}
        aria-label={isPersian ? "ناوبری موبایل" : "Mobile navigation"}
        hidden={!isMenuOpen}
      >
        {navItems.map((item, index) => (
          <a href={item.href} key={item.href} onClick={closeMenu}>
            <span className="mobile-nav-number">0{index + 1}</span>
            <span>{item.label}</span>
            <span className="mobile-nav-arrow" aria-hidden="true">↗</span>
          </a>
        ))}
        <div className="mobile-nav-foot">
          <span>{isPersian ? "طراحی · توسعه · جزئیات" : "DESIGN · DEVELOPMENT · DETAIL"}</span>
          <span>WEBNEXT©</span>
        </div>
      </nav>
    </header>
  );
}
