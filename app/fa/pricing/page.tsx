import type { Metadata } from "next";
import { PricingCalculator } from "@/components/pricing-calculator";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ماشین‌حساب قیمت پروژه | وب‌نکست",
  description: "برآورد اولیه هزینه طراحی وب‌سایت و ساخت محصولات دیجیتال بر اساس تعرفه‌های فعلی وب‌نکست.",
};

export default function PersianPricingPage() {
  return (
    <>
      <SiteHeader locale="fa" />
      <main className="pricing-main pricing-main-fa" dir="rtl"><PricingCalculator locale="fa" /></main>
      <SiteFooter locale="fa" />
    </>
  );
}
