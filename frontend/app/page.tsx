import React from "react";
import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import TrustSection from "@/components/landing/TrustSection";
import ProblemSection from "@/components/landing/ProblemSection";
import ProductShowcase from "@/components/landing/ProductShowcase";
import SubscriptionSection from "@/components/landing/SubscriptionSection";
import SpendingSection from "@/components/landing/SpendingSection";
import SavingsCalculator from "@/components/landing/SavingsCalculator";
import HowItWorks from "@/components/landing/HowItWorks";
import SecuritySection from "@/components/landing/SecuritySection";
import PricingSection from "@/components/landing/PricingSection";
import FAQSection from "@/components/landing/FAQSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";
import LandingFooter from "@/components/landing/LandingFooter";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      {/* Sticky Navigation */}
      <LandingNav />

      <main>
        {/* Hero Section with Dashboard & Three.js 3D Card Preview */}
        <HeroSection />

        {/* Authentic Trust / Capabilities Statement */}
        <TrustSection />

        {/* Problem Section: Subscriptions add up quietly */}
        <ProblemSection />

        {/* Core Product Section: Everything recurring. In one place */}
        <ProductShowcase />

        {/* Subscription Tracking Section: Never lose track of another subscription */}
        <SubscriptionSection />

        {/* Spending Breakdown Section: See where your recurring money goes */}
        <SpendingSection />

        {/* Honest Potential Savings Calculator: What could you save? */}
        <SavingsCalculator />

        {/* How It Works: Get organized in minutes */}
        <HowItWorks />

        {/* Security Section: Your financial information deserves serious protection */}
        <SecuritySection />

        {/* Plans Designed to Pay for Themselves */}
        <PricingSection />

        {/* Frequently Asked Questions Accordion */}
        <FAQSection />

        {/* Final Conversion Call-To-Action */}
        <FinalCtaSection />
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
}
