import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Save, Upload } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { convertToWebP } from "@/lib/imageUtils";

const BusinessProfile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    company_name: "", gst_number: "", pan: "", address: "", city: "", state: "", pincode: "",
    phone: "", email: "", bank_name: "", account_number: "", ifsc_code: "", upi_id: "",
    terms: "", default_notes: "", logo_url: "", signature_url: "",
  });

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) {
        setForm(prev => {
          const updated = { ...prev };
          Object.keys(prev).forEach(k => {
            if ((data as any)[k] != null) (updated as any)[k] = (data as any)[k];
          });
          return updated;
        });
      }
    });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("profiles").update(form).eq("user_id", user.id);
    setLoading(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else toast({ title: "Saved!", description: "Business profile updated." });
  };

  const handleUpload = async (field: "logo_url" | "signature_url", file: File) => {
    if (!user) return;
    // Auto-convert to WebP for optimization
    const optimizedFile = await convertToWebP(file);
    const ext = optimizedFile.type === "image/webp" ? "webp" : file.name.split(".").pop();
    const path = `${user.id}/${field}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("uploads").upload(path, optimizedFile, {
      contentType: optimizedFile.type,
    });
    if (error) { toast({ title: "Upload failed", description: error.message, variant: "destructive" }); return; }
    const { data } = supabase.storage.from("uploads").getPublicUrl(path);
    setForm(prev => ({ ...prev, [field]: data.publicUrl }));
    toast({ title: "Uploaded!", description: "Image auto-optimized to WebP format." });
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  return (
    <DashboardLayout>
      <div className="max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-heading font-bold">Business Profile</h1>
          <Button onClick={handleSave} disabled={loading}><Save className="w-4 h-4 mr-1" />{loading ? "Saving..." : "Save"}</Button>
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border p-5 space-y-4">
            <h2 className="font-heading font-semibold">Company Info</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label className="text-xs">Company Name</Label><Input value={form.company_name} onChange={set("company_name")} /></div>
              <div><Label className="text-xs">GST Number</Label><Input value={form.gst_number} onChange={set("gst_number")} /></div>
              <div><Label className="text-xs">PAN</Label><Input value={form.pan} onChange={set("pan")} /></div>
              <div><Label className="text-xs">Phone</Label><Input value={form.phone} onChange={set("phone")} /></div>
              <div><Label className="text-xs">Email</Label><Input value={form.email} onChange={set("email")} /></div>
              <div><Label className="text-xs">State</Label><Input value={form.state} onChange={set("state")} /></div>
              <div><Label className="text-xs">City</Label><Input value={form.city} onChange={set("city")} /></div>
              <div><Label className="text-xs">Pincode</Label><Input value={form.pincode} onChange={set("pincode")} /></div>
              <div className="sm:col-span-2"><Label className="text-xs">Address</Label><Input value={form.address} onChange={set("address")} /></div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 space-y-4">
            <h2 className="font-heading font-semibold">Bank Details</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label className="text-xs">Bank Name</Label><Input value={form.bank_name} onChange={set("bank_name")} /></div>
              <div><Label className="text-xs">Account Number</Label><Input value={form.account_number} onChange={set("account_number")} /></div>
              <div><Label className="text-xs">IFSC Code</Label><Input value={form.ifsc_code} onChange={set("ifsc_code")} /></div>
              <div><Label className="text-xs">UPI ID</Label><Input value={form.upi_id} onChange={set("upi_id")} /></div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 space-y-4">
            <h2 className="font-heading font-semibold">Uploads</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs">Company Logo</Label>
                {form.logo_url && <img src={form.logo_url} alt="Logo" className="w-20 h-20 object-contain rounded border border-border mb-2" />}
                <label className="flex items-center gap-2 cursor-pointer text-sm text-primary hover:underline">
                  <Upload className="w-4 h-4" /> Upload Logo
                  <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleUpload("logo_url", e.target.files[0])} />
                </label>
              </div>
              <div>
                <Label className="text-xs">Signature</Label>
                {form.signature_url && <img src={form.signature_url} alt="Signature" className="w-32 h-16 object-contain rounded border border-border mb-2" />}
                <label className="flex items-center gap-2 cursor-pointer text-sm text-primary hover:underline">
                  <Upload className="w-4 h-4" /> Upload Signature
                  <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleUpload("signature_url", e.target.files[0])} />
                </label>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 space-y-4">
            <h2 className="font-heading font-semibold">Defaults</h2>
            <div><Label className="text-xs">Terms & Conditions</Label><Textarea value={form.terms} onChange={set("terms")} rows={3} /></div>
            <div><Label className="text-xs">Default Notes</Label><Textarea value={form.default_notes} onChange={set("default_notes")} rows={3} /></div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BusinessProfile;
