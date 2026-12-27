import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TaranomCaseStudy } from "@/components/taranom-case-study";

export const metadata: Metadata = {
  title: "Taranom Poost — Skincare E-commerce Case Study",
  description: "A Persian RTL skincare e-commerce project with product discovery, shopping, and store administration.",
};

export default function TaranomPoostProjectPage() {
  return (
    <>
      <SiteHeader />
      <TaranomCaseStudy locale="en" />
      <SiteFooter />
    </>
  );
}
