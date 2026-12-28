import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TaranomCaseStudy } from "@/components/taranom-case-study";
import { getPortfolioProject } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Taranom Poost — Skincare E-commerce Case Study",
  description: "A Persian RTL skincare e-commerce project with product discovery, shopping, and store administration.",
};

export const dynamic = "force-dynamic";

export default async function TaranomPoostProjectPage() {
  const project = await getPortfolioProject("taranom-poost", "en");
  return (
    <>
      <SiteHeader />
      <TaranomCaseStudy locale="en" coverImage={project?.cover} />
      <SiteFooter />
    </>
  );
}
