import { Hero } from "../components/Hero";
import { FeaturesSection } from "../components/FeaturesSection";
import { PartnersSection } from "../components/PartnersSection";
import { HowItWorks } from "../components/HowItWorks";
import { CallToAction } from "../components/CallToAction";

export function Home() {
  return (
    <>
      <Hero />
      <FeaturesSection />
      <PartnersSection />
      <HowItWorks />
      <CallToAction />
    </>
  );
}
