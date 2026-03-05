import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    desc: "Perfect for freelancers",
    features: ["5 Invoices/month", "GST Calculation", "PDF Download", "WhatsApp Share", "1 Business Profile"],
    cta: "Get Started Free",
    popular: false,
  },
  {
    name: "Pro",
    price: "₹499",
    period: "/month",
    desc: "For growing businesses",
    features: ["Unlimited Invoices", "All Free features", "JPG Download", "Client Management", "Custom Logo & Signature", "Priority Support"],
    cta: "Start Pro Trial",
    popular: true,
  },
  {
    name: "Business",
    price: "₹999",
    period: "/month",
    desc: "For teams & agencies",
    features: ["Everything in Pro", "Multi Business Profile", "Recurring Invoices", "Team Access", "API Access", "Dedicated Support"],
    cta: "Contact Sales",
    popular: false,
  },
];

const PricingSection = () => (
  <section id="pricing" className="py-20 bg-secondary/50">
    <div className="container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center max-w-2xl mx-auto mb-14"
      >
        <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent font-semibold text-sm mb-4">
          Pricing
        </span>
        <h2 className="text-3xl md:text-4xl font-heading font-bold">
          Simple, Transparent Pricing
        </h2>
        <p className="mt-3 text-muted-foreground">Start free. Upgrade when you need more.</p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className={`relative bg-card rounded-xl p-6 border shadow-card ${
              p.popular ? "border-accent ring-2 ring-accent/20" : "border-border"
            }`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs font-bold px-3 py-1 rounded-full">
                Most Popular
              </span>
            )}
            <h3 className="font-heading font-bold text-lg">{p.name}</h3>
            <p className="text-sm text-muted-foreground mb-4">{p.desc}</p>
            <div className="mb-6">
              <span className="text-4xl font-heading font-extrabold">{p.price}</span>
              <span className="text-muted-foreground text-sm">{p.period}</span>
            </div>
            <ul className="space-y-2.5 mb-6">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-success shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              className={`w-full ${p.popular ? "bg-accent text-accent-foreground hover:bg-saffron-glow" : ""}`}
              variant={p.popular ? "default" : "outline"}
              asChild
            >
              <Link to="/invoice">{p.cta}</Link>
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default PricingSection;
