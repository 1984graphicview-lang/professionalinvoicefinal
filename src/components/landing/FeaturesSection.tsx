import { motion } from "framer-motion";
import { Calculator, QrCode, Download, MessageCircle, Users, LayoutDashboard } from "lucide-react";

const features = [
  { icon: Calculator, title: "GST Auto Calculation", desc: "CGST, SGST, IGST calculated automatically based on state." },
  { icon: QrCode, title: "UPI QR Code", desc: "Auto-generate UPI QR from your saved UPI ID on every invoice." },
  { icon: Download, title: "One Click PDF Download", desc: "Download professional invoices as PDF or JPG instantly." },
  { icon: MessageCircle, title: "WhatsApp Direct Share", desc: "Share invoices directly to client's WhatsApp with one tap." },
  { icon: Users, title: "Client Auto Save", desc: "Save client details and auto-fill them in future invoices." },
  { icon: LayoutDashboard, title: "Dashboard Management", desc: "Track all invoices, clients, and business data from one place." },
];

const FeaturesSection = () => (
  <section id="features" className="py-20 bg-background">
    <div className="container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center max-w-2xl mx-auto mb-14"
      >
        <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent font-semibold text-sm mb-4">
          Powerful Features
        </span>
        <h2 className="text-3xl md:text-4xl font-heading font-bold">
          Everything You Need to Invoice Like a Pro
        </h2>
        <p className="mt-3 text-muted-foreground">
          Built specifically for Indian businesses — GST compliant, fast, and free.
        </p>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="group bg-card rounded-xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 border border-border hover:border-accent/30"
          >
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
              <f.icon className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-heading font-semibold text-lg mb-2">{f.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
