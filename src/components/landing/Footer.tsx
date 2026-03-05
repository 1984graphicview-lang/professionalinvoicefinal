import { FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { useLandingSettings } from "@/hooks/useLandingSettings";

const Footer = () => {
  const s = useLandingSettings();
  return (
  <footer className="bg-card border-t border-border py-12">
    <div className="container">
      <div className="grid md:grid-cols-4 gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2 font-heading font-bold text-lg mb-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <FileText className="w-4 h-4 text-primary-foreground" />
            </div>
            {s.brand_name}
          </Link>
          <p className="text-sm text-muted-foreground">
            Free professional invoice generator for Indian businesses. GST ready, fast & secure.
          </p>
        </div>
        <div>
          <h4 className="font-heading font-semibold mb-3">Product</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
            <li><a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a></li>
            <li><Link to="/invoice" className="hover:text-foreground transition-colors">Create Invoice</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-heading font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-foreground transition-colors">About Us</a></li>
            <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
            <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-heading font-semibold mb-3">Legal</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-foreground transition-colors">Refund Policy</a></li>
          </ul>
        </div>
      </div>
      <div className="mt-10 pt-6 border-t border-border text-center text-sm text-muted-foreground">
        © 2026 {s.brand_name}. All rights reserved. Powerd by AI
      </div>
    </div>
  </footer>
)};

export default Footer;
