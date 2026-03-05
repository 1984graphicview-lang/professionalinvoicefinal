import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { toast } from "@/hooks/use-toast";

type Row = {
  id?: string;
  brand_name: string;
  hero_title: string;
  hero_subtitle: string;
  cta_primary: string;
  cta_secondary: string;
};

const AdminLandingTab = () => {
  const [row, setRow] = useState<Row>({
    brand_name: "professional invoice",
    hero_title: "Free Professional Invoice Generator for Indian Businesses",
    hero_subtitle: "Create GST invoices in seconds. Download PDF. Share on WhatsApp. All in ₹ INR.",
    cta_primary: "Create Free Invoice",
    cta_secondary: "Login to Dashboard",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("landing_settings").select("*").limit(1).maybeSingle();
      if (data) setRow({ id: data.id, brand_name: data.brand_name, hero_title: data.hero_title, hero_subtitle: data.hero_subtitle, cta_primary: data.cta_primary, cta_secondary: data.cta_secondary });
    };
    load();
  }, []);

  const save = async () => {
    setLoading(true);
    const payload = {
      brand_name: row.brand_name,
      hero_title: row.hero_title,
      hero_subtitle: row.hero_subtitle,
      cta_primary: row.cta_primary,
      cta_secondary: row.cta_secondary,
      updated_at: new Date().toISOString(),
    };
    if (row.id) {
      const { error } = await supabase.from("landing_settings").update(payload).eq("id", row.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); setLoading(false); return; }
    } else {
      const { data, error } = await supabase.from("landing_settings").insert(payload).select("id").single();
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); setLoading(false); return; }
      setRow(prev => ({ ...prev, id: data.id }));
    }
    toast({ title: "Landing settings saved" });
    setLoading(false);
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4 space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Brand Name</Label>
          <Input value={row.brand_name} onChange={e => setRow({ ...row, brand_name: e.target.value })} />
        </div>
        <div>
          <Label className="text-xs">Primary CTA Label</Label>
          <Input value={row.cta_primary} onChange={e => setRow({ ...row, cta_primary: e.target.value })} />
        </div>
        <div>
          <Label className="text-xs">Secondary CTA Label</Label>
          <Input value={row.cta_secondary} onChange={e => setRow({ ...row, cta_secondary: e.target.value })} />
        </div>
      </div>
      <div>
        <Label className="text-xs">Hero Title</Label>
        <Textarea rows={2} value={row.hero_title} onChange={e => setRow({ ...row, hero_title: e.target.value })} />
      </div>
      <div>
        <Label className="text-xs">Hero Subtitle</Label>
        <Textarea rows={3} value={row.hero_subtitle} onChange={e => setRow({ ...row, hero_subtitle: e.target.value })} />
      </div>
      <Button onClick={save} disabled={loading}><Save className="w-4 h-4 mr-1" /> Save</Button>
    </div>
  );
};

export default AdminLandingTab;
