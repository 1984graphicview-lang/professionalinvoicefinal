import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, X, Users } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Client {
  id: string; name: string; phone: string; email: string; gst_number: string;
  billing_address: string; shipping_address: string; city: string; state: string; pincode: string;
}

const emptyClient = (): Omit<Client, "id"> => ({
  name: "", phone: "", email: "", gst_number: "", billing_address: "", shipping_address: "", city: "", state: "", pincode: "",
});

const ClientManagement = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(emptyClient());
  const [loading, setLoading] = useState(false);

  const fetchClients = async () => {
    if (!user) return;
    const { data } = await supabase.from("clients").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (data) setClients(data as Client[]);
  };

  useEffect(() => { fetchClients(); }, [user]);

  const handleSave = async () => {
    if (!user || !form.name.trim()) { toast({ title: "Name required", variant: "destructive" }); return; }
    setLoading(true);
    if (editing) {
      const { error } = await supabase.from("clients").update(form).eq("id", editing);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else toast({ title: "Client updated!" });
    } else {
      const { error } = await supabase.from("clients").insert({ ...form, user_id: user.id });
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else toast({ title: "Client added!" });
    }
    setLoading(false);
    setOpen(false);
    setEditing(null);
    setForm(emptyClient());
    fetchClients();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Client deleted" }); fetchClients(); }
  };

  const openEdit = (c: Client) => {
    setEditing(c.id);
    setForm({ name: c.name, phone: c.phone || "", email: c.email || "", gst_number: c.gst_number || "", billing_address: c.billing_address || "", shipping_address: c.shipping_address || "", city: c.city || "", state: c.state || "", pincode: c.pincode || "" });
    setOpen(true);
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold">Clients</h1>
        <Button onClick={() => { setEditing(null); setForm(emptyClient()); setOpen(true); }}><Plus className="w-4 h-4 mr-1" /> Add Client</Button>
      </div>

      {clients.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className="font-heading font-semibold mb-1">No clients yet</h3>
          <p className="text-sm text-muted-foreground">Add your first client to get started!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map(c => (
            <div key={c.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-heading font-semibold">{c.name}</h3>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(c)}><Pencil className="w-3 h-3" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => handleDelete(c.id)}><Trash2 className="w-3 h-3" /></Button>
                </div>
              </div>
              {c.phone && <p className="text-sm text-muted-foreground">{c.phone}</p>}
              {c.email && <p className="text-sm text-muted-foreground">{c.email}</p>}
              {c.gst_number && <p className="text-xs text-muted-foreground mt-1">GST: {c.gst_number}</p>}
              {c.city && <p className="text-xs text-muted-foreground">{c.city}{c.state ? `, ${c.state}` : ""}</p>}
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Client" : "Add Client"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Name *</Label><Input value={form.name} onChange={set("name")} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Phone</Label><Input value={form.phone} onChange={set("phone")} /></div>
              <div><Label className="text-xs">Email</Label><Input value={form.email} onChange={set("email")} /></div>
            </div>
            <div><Label className="text-xs">GST Number</Label><Input value={form.gst_number} onChange={set("gst_number")} /></div>
            <div><Label className="text-xs">Billing Address</Label><Input value={form.billing_address} onChange={set("billing_address")} /></div>
            <div><Label className="text-xs">Shipping Address</Label><Input value={form.shipping_address} onChange={set("shipping_address")} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label className="text-xs">City</Label><Input value={form.city} onChange={set("city")} /></div>
              <div><Label className="text-xs">State</Label><Input value={form.state} onChange={set("state")} /></div>
              <div><Label className="text-xs">Pincode</Label><Input value={form.pincode} onChange={set("pincode")} /></div>
            </div>
            <Button className="w-full" onClick={handleSave} disabled={loading}>{loading ? "Saving..." : "Save Client"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default ClientManagement;
