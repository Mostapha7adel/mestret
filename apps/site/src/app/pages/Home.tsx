import { useEffect, useState } from "react";
import { Hero } from "../components/Hero";
import { FeaturesSection } from "../components/FeaturesSection";
import { PartnersSection } from "../components/PartnersSection";
import { HowItWorks } from "../components/HowItWorks";
import { CallToAction } from "../components/CallToAction";
import { publicApi } from "../lib/public-api";

export function Home() {
  const [content, setContent] = useState<Awaited<ReturnType<typeof publicApi.getHomeContent>> | null>(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getHomeContent()
      .then((data) => {
        if (active) setContent(data);
      })
      .catch(() => {
        if (active) setContent(null);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Hero content={content?.hero} />
      <FeaturesSection content={content?.features} />
      <PartnersSection content={content?.partners} />
      <HowItWorks content={content?.howItWorks} />
      <CallToAction />
    </>
  );
}
