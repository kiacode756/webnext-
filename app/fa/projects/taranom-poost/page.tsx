import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TaranomCaseStudy } from "@/components/taranom-case-study";
import { getPortfolioProject } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "ترنم پوست — مطالعه موردی فروشگاه اینترنتی مراقبت پوست",
  description: "طراحی و توسعه فروشگاه فارسی مراقبت از پوست با جست‌وجوی محصولات، سبد خرید و پنل مدیریت اختصاصی.",
};

export const dynamic = "force-dynamic";

export default async function PersianTaranomPoostProjectPage() {
  const project = await getPortfolioProject("taranom-poost", "fa");
  return (
    <>
      <SiteHeader locale="fa" />
      <TaranomCaseStudy locale="fa" coverImage={project?.cover} />
      <SiteFooter locale="fa" />
    </>
  );
}
