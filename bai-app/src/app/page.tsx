import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { Portals } from "@/components/portals";
import { HowItWorks } from "@/components/how-it-works";
import { Marketplace } from "@/components/marketplace";
import { Security } from "@/components/security";
import { Pricing } from "@/components/pricing";
import { CtaFooter } from "@/components/cta-footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <Portals />
        <HowItWorks />
        <Marketplace />
        <Security />
        <Pricing />
        <CtaFooter />
      </main>
    </div>
  );
}
