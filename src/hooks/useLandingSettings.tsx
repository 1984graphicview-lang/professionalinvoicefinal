import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type LandingSettings = {
  brand_name: string;
  hero_title: string;
  hero_subtitle: string;
  cta_primary: string;
  cta_secondary: string;
};

const defaults: LandingSettings = {
  brand_name: "professional invoice",
  hero_title: "Free Professional Invoice Generator for Indian Businesses",
  hero_subtitle: "Create GST invoices in seconds. Download PDF. Share on WhatsApp. All in ₹ INR.",
  cta_primary: "Create Free Invoice",
  cta_secondary: "Login to Dashboard",
};

const Ctx = createContext<LandingSettings>(defaults);

export const LandingSettingsProvider = ({ children }: { children: any }) => {
  const [value, setValue] = useState<LandingSettings>(defaults);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const { data } = await supabase.from("landing_settings").select("*").limit(1).maybeSingle();
      if (mounted && data) {
        setValue({
          brand_name: data.brand_name || defaults.brand_name,
          hero_title: data.hero_title || defaults.hero_title,
          hero_subtitle: data.hero_subtitle || defaults.hero_subtitle,
          cta_primary: data.cta_primary || defaults.cta_primary,
          cta_secondary: data.cta_secondary || defaults.cta_secondary,
        });
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useLandingSettings = () => useContext(Ctx);
