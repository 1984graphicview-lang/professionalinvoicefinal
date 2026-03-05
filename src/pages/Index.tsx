import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import AdPlacement from "@/components/landing/AdPlacement";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import WhyChooseUsSection from "@/components/landing/WhyChooseUsSection";
import PricingSection from "@/components/landing/PricingSection";
import Footer from "@/components/landing/Footer";

const Index = () => (
  <div className="min-h-screen">
    <Navbar />
    <HeroSection />
    <FeaturesSection />
    <AdPlacement id="after-features" />
    <HowItWorksSection />
    <WhyChooseUsSection />
    <PricingSection />
    <AdPlacement id="before-footer" />
    <Footer />
  </div>
);

export default Index;
