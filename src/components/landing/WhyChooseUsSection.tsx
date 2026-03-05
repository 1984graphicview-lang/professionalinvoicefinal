import { motion } from "framer-motion";
import { Check } from "lucide-react";

const reasons = [
  "No hidden fees — 100% free forever",
  "Mobile friendly — works on any device",
  "Fast & secure — your data stays safe",
  "Made for Indian SMEs & freelancers",
  "GST compliant with CGST/SGST/IGST",
  "Professional PDF invoice templates",
];

const WhyChooseUsSection = () => (
  <section className="py-20 bg-background">
    <div className="container">
      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent font-semibold text-sm mb-4">
            Why professional invoice?
          </span>
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">
            Built for Indian Businesses, by Indian Developers
          </h2>
          <p className="text-muted-foreground mb-8">
            We understand the needs of Indian SMEs. That's why professional invoice is designed with GST compliance, UPI payments, and WhatsApp sharing at its core.
          </p>
          <ul className="space-y-3">
            {reasons.map((r) => (
              <li key={r} className="flex items-start gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-success/10 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-success" />
                </span>
                <span className="text-sm">{r}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="bg-hero rounded-2xl p-8 text-primary-foreground"
        >
          <div className="space-y-6">
            <div>
              <p className="text-4xl font-heading font-extrabold">10,000+</p>
              <p className="text-sm text-primary-foreground/70">Invoices Generated</p>
            </div>
            <div>
              <p className="text-4xl font-heading font-extrabold">5,000+</p>
              <p className="text-sm text-primary-foreground/70">Happy Businesses</p>
            </div>
            <div>
              <p className="text-4xl font-heading font-extrabold">₹0</p>
              <p className="text-sm text-primary-foreground/70">Cost to Start</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default WhyChooseUsSection;
