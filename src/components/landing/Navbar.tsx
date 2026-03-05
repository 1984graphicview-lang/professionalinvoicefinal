import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLandingSettings } from "@/hooks/useLandingSettings";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const s = useLandingSettings();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
      <div className="container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 font-heading font-bold text-xl">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary-foreground" />
          </div>
          <span>{s.brand_name}</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Features</a>
          <a href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
          <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" asChild><Link to="/login?auto=google">Login</Link></Button>
          <Button asChild><Link to="/invoice">Create Free Invoice</Link></Button>
        </div>

        <button onClick={() => setOpen(!open)} className="md:hidden p-2">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-card p-4 space-y-3">
          <a href="#features" className="block text-sm py-2" onClick={() => setOpen(false)}>Features</a>
          <a href="#how-it-works" className="block text-sm py-2" onClick={() => setOpen(false)}>How It Works</a>
          <a href="#pricing" className="block text-sm py-2" onClick={() => setOpen(false)}>Pricing</a>
          <div className="flex flex-col gap-2 pt-2">
            <Button variant="ghost" asChild><Link to="/login?auto=google">Login</Link></Button>
            <Button asChild><Link to="/invoice">Create Free Invoice</Link></Button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
