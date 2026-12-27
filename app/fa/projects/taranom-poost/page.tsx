import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TaranomCaseStudy } from "@/components/taranom-case-study";

export const metadata: Metadata = {
  title: "ترنم پوست — مطالعه موردی فروشگاه اینترنتی مراقبت پوست",
  description: "طراحی و توسعه فروشگاه فارسی مراقبت از پوست با جست‌وجوی محصولات، سبد خرید و پنل مدیریت اختصاصی.",
};

export default function PersianTaranomPoostProjectPage() {
  return (
    <>
      <SiteHeader locale="fa" />
      <TaranomCaseStudy locale="fa" />
      <SiteFooter locale="fa" />
    </>
  );
}
