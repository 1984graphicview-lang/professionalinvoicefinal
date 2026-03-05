import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit2, Save, X } from "lucide-react";

interface AdRow {
  id: string;
  slot_id: string;
  ad_type: string;
  image_url: string | null;
  redirect_url: string | null;
  script_code: string | null;
  title: string | null;
  is_active: boolean;
  display_order: number;
}

const SLOT_OPTIONS = [
  { value: "invoice-top", label: "Invoice Generator - Top" },
  { value: "invoice-bottom", label: "Invoice Generator - Bottom" },
  { value: "invoice-items", label: "Invoice - Between Items" },
  { value: "dashboard-top", label: "Dashboard - Top" },
  { value: "dashboard-bottom", label: "Dashboard - Bottom" },
  { value: "notification-top", label: "Notification Popup - Top" },
  { value: "notification-bottom", label: "Notification Popup - Bottom" },
  { value: "landing-features", label: "Landing - After Features" },
  { value: "landing-footer", label: "Landing - Near Footer" },
  { value: "mobile-bottom", label: "Mobile - Above Navbar" },
];

const AdsManager = () => {
  const [ads, setAds] = useState<AdRow[]>([]);
  const [editing, setEditing] = useState<AdRow | null>(null);
  const [isNew, setIsNew] = useState(false);

  const loadAds = async () => {
    const { data } = await supabase
      .from("ads")
      .select("*")
      .order("display_order", { ascending: true });
    setAds((data || []) as AdRow[]);
  };

  useEffect(() => { loadAds(); }, []);

  const startNew = () => {
    setEditing({
      id: "",
      slot_id: "invoice-top",
      ad_type: "custom",
      image_url: "",
      redirect_url: "",
      script_code: "",
      title: "",
      is_active: true,
      display_order: ads.length,
    });
    setIsNew(true);
  };

  const handleSave = async () => {
    if (!editing) return;
    const payload = {
      slot_id: editing.slot_id,
      ad_type: editing.ad_type,
      image_url: editing.image_url || null,
      redirect_url: editing.redirect_url || null,
      script_code: editing.script_code || null,
      title: editing.title || null,
      is_active: editing.is_active,
      display_order: editing.display_order,
    };

    if (isNew) {
      const { error } = await supabase.from("ads").insert(payload);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    } else {
      const { error } = await supabase.from("ads").update(payload).eq("id", editing.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    }
    toast({ title: isNew ? "Ad created!" : "Ad updated!" });
    setEditing(null);
    setIsNew(false);
    loadAds();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("ads").delete().eq("id", id);
    toast({ title: "Ad deleted" });
    loadAds();
  };

  const toggleActive = async (ad: AdRow) => {
    await supabase.from("ads").update({ is_active: !ad.is_active }).eq("id", ad.id);
    loadAds();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold text-lg">Ads Manager</h3>
        <Button size="sm" onClick={startNew}><Plus className="w-4 h-4 mr-1" /> Add Ad</Button>
      </div>

      {editing && (
        <div className="bg-card rounded-xl border border-border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-semibold text-sm">{isNew ? "New Ad" : "Edit Ad"}</h4>
            <Button size="icon" variant="ghost" onClick={() => { setEditing(null); setIsNew(false); }}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Slot Position</Label>
              <Select value={editing.slot_id} onValueChange={(v) => setEditing({ ...editing, slot_id: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SLOT_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Ad Type</Label>
              <Select value={editing.ad_type} onValueChange={(v) => setEditing({ ...editing, ad_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">Custom Banner</SelectItem>
                  <SelectItem value="third_party">Third Party Script</SelectItem>
                  <SelectItem value="sponsored">Sponsored</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label className="text-xs">Title</Label><Input value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Ad title" /></div>
            <div><Label className="text-xs">Display Order</Label><Input type="number" value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: +e.target.value })} /></div>
            <div className="sm:col-span-2"><Label className="text-xs">Image URL</Label><Input value={editing.image_url || ""} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="https://..." /></div>
            <div className="sm:col-span-2"><Label className="text-xs">Redirect URL</Label><Input value={editing.redirect_url || ""} onChange={(e) => setEditing({ ...editing, redirect_url: e.target.value })} placeholder="https://..." /></div>
            {editing.ad_type === "third_party" && (
              <div className="sm:col-span-2"><Label className="text-xs">Script Code (HTML)</Label><Textarea value={editing.script_code || ""} onChange={(e) => setEditing({ ...editing, script_code: e.target.value })} rows={4} placeholder="<script>...</script>" /></div>
            )}
            <div className="flex items-center gap-2">
              <Switch checked={editing.is_active} onCheckedChange={(v) => setEditing({ ...editing, is_active: v })} />
              <Label className="text-xs">{editing.is_active ? "Active" : "Inactive"}</Label>
            </div>
          </div>
          <Button size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-1" /> Save</Button>
        </div>
      )}

      {/* Ads List */}
      <div className="space-y-2">
        {ads.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No ads created yet</p>}
        {ads.map((ad) => (
          <div key={ad.id} className="flex items-center gap-3 bg-card rounded-lg border border-border p-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-sm truncate">{ad.title || ad.slot_id}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{ad.slot_id}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${ad.ad_type === "custom" ? "bg-primary/10 text-primary" : ad.ad_type === "sponsored" ? "bg-accent/10 text-accent" : "bg-info/10 text-info"}`}>
                  {ad.ad_type}
                </span>
              </div>
            </div>
            <Switch checked={ad.is_active} onCheckedChange={() => toggleActive(ad)} />
            <Button size="icon" variant="ghost" onClick={() => { setEditing(ad); setIsNew(false); }}>
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="text-destructive" onClick={() => handleDelete(ad.id)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdsManager;
