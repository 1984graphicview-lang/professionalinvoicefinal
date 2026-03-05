import { motion } from "framer-motion";
import { Building2, FileText, Share2 } from "lucide-react";

const steps = [
  { icon: Building2, num: "01", title: "Add Business Details", desc: "Set up your company profile, GST number, bank details, and logo once." },
  { icon: FileText, num: "02", title: "Create Invoice", desc: "Select a client, add items, and let GST auto-calculate instantly." },
  { icon: Share2, num: "03", title: "Download or Share", desc: "Download as PDF/JPG or share directly via WhatsApp in one click." },
];

const HowItWorksSection = () => (
  <section id="how-it-works" className="py-20 bg-secondary/50">
    <div className="container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center max-w-2xl mx-auto mb-14"
      >
        <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-4">
          Simple Process
        </span>
        <h2 className="text-3xl md:text-4xl font-heading font-bold">
          Create Invoices in 3 Easy Steps
        </h2>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        {steps.map((s, i) => (
          <motion.div
            key={s.num}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
            className="text-center"
          >
            <div className="relative w-20 h-20 mx-auto mb-5">
              <div className="absolute inset-0 rounded-2xl bg-primary/10 rotate-6" />
              <div className="relative w-full h-full rounded-2xl bg-card shadow-card flex items-center justify-center border border-border">
                <s.icon className="w-8 h-8 text-primary" />
              </div>
              <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center">
                {s.num}
              </span>
            </div>
            <h3 className="font-heading font-semibold text-lg mb-2">{s.title}</h3>
            <p className="text-sm text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorksSection;
