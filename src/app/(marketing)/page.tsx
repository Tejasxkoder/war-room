import type { Metadata } from "next";

import { BenchmarkSection } from "@/components/landing/benchmark";
import { Hero } from "@/components/landing/hero";
import {
  BenefitsSection,
  FaqSection,
  FinalCtaSection,
  LandingFooter,
  LoopSection,
  StorySection,
} from "@/components/landing/sections";
import { TaglineSection } from "@/components/landing/tagline-reveal";

const title = "War Room, the incident room where the agent shows its work";
const description =
  "War Room keeps the responder, the agent and the evidence on one timeline. Every claim is cited, and every action waits for a human.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "War Room",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function LandingPage() {
  return (
    <>
      <main id="main">
        <Hero />
        <TaglineSection />
        <StorySection />
        <BenefitsSection />
        <LoopSection />
        <BenchmarkSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </>
  );
}
