import type { Metadata } from "next";
import { PricingCalculator } from "@/components/pricing-calculator";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Project Price Calculator | Webnext",
  description: "Get an initial website and web application estimate using Webnext's current configured rates.",
};

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main className="pricing-main"><PricingCalculator locale="en" /></main>
      <SiteFooter />
    </>
  );
}
