import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Shield, IndianRupee, FileCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLandingSettings } from "@/hooks/useLandingSettings";

const badges = [
  { icon: Shield, label: "100% Free" },
  { icon: IndianRupee, label: "Made for India" },
  { icon: FileCheck, label: "GST Ready" },
  { icon: Zap, label: "Instant PDF" },
];

const HeroSection = () => {
  const s = useLandingSettings();
  return (
    <section className="relative overflow-hidden bg-hero pt-28 pb-20 md:pt-36 md:pb-28">
      {/* Decorative circles */}
      <div className="absolute top-20 -right-20 w-72 h-72 rounded-full bg-saffron/10 blur-3xl" />
      <div className="absolute -bottom-10 -left-20 w-96 h-96 rounded-full bg-saffron/5 blur-3xl" />

      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center"
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-extrabold text-gradient-hero leading-tight">
            {s.hero_title}
          </h1>
          <p className="mt-5 text-lg md:text-xl text-primary-foreground/70 max-w-xl mx-auto">
            {s.hero_subtitle}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-saffron-glow shadow-glow text-base px-8 h-12" asChild>
              <Link to="/invoice">
                {s.cta_primary} <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 h-12 px-8" asChild>
              <Link to="/login">{s.cta_secondary}</Link>
            </Button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            {badges.map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm text-primary-foreground/80">
                <Icon className="w-4 h-4 text-accent" />
                {label}
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
