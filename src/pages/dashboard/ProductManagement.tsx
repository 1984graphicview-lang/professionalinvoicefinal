import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Package } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Product {
  id: string; name: string; hsn_sac: string; price: number; gst_percent: number; unit: string;
}

const emptyProduct = () => ({ name: "", hsn_sac: "", price: 0, gst_percent: 18, unit: "pcs" });

const ProductManagement = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(emptyProduct());
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    if (!user) return;
    const { data } = await supabase.from("products").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (data) setProducts(data as Product[]);
  };

  useEffect(() => { fetchProducts(); }, [user]);

  const handleSave = async () => {
    if (!user || !form.name.trim()) { toast({ title: "Name required", variant: "destructive" }); return; }
    setLoading(true);
    if (editing) {
      const { error } = await supabase.from("products").update(form).eq("id", editing);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else toast({ title: "Product updated!" });
    } else {
      const { error } = await supabase.from("products").insert({ ...form, user_id: user.id });
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else toast({ title: "Product added!" });
    }
    setLoading(false);
    setOpen(false);
    setEditing(null);
    setForm(emptyProduct());
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Product deleted" }); fetchProducts(); }
  };

  const openEdit = (p: Product) => {
    setEditing(p.id);
    setForm({ name: p.name, hsn_sac: p.hsn_sac || "", price: p.price, gst_percent: p.gst_percent, unit: p.unit || "pcs" });
    setOpen(true);
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, [k]: k === "price" ? +e.target.value : e.target.value }));

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold">Products & Services</h1>
        <Button onClick={() => { setEditing(null); setForm(emptyProduct()); setOpen(true); }}><Plus className="w-4 h-4 mr-1" /> Add Product</Button>
      </div>

      {products.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className="font-heading font-semibold mb-1">No products yet</h3>
          <p className="text-sm text-muted-foreground">Add products/services for quick invoice filling!</p>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-3 font-medium">Name</th>
                <th className="text-left p-3 font-medium">HSN/SAC</th>
                <th className="text-right p-3 font-medium">Price (₹)</th>
                <th className="text-right p-3 font-medium">GST %</th>
                <th className="text-center p-3 font-medium">Unit</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-t border-border">
                  <td className="p-3 font-medium">{p.name}</td>
                  <td className="p-3 text-muted-foreground">{p.hsn_sac || "-"}</td>
                  <td className="p-3 text-right">₹{Number(p.price).toLocaleString("en-IN")}</td>
                  <td className="p-3 text-right">{p.gst_percent}%</td>
                  <td className="p-3 text-center">{p.unit}</td>
                  <td className="p-3">
                    <div className="flex gap-1 justify-end">
                      <Button size="icon" variant="ghost" onClick={() => openEdit(p)}><Pencil className="w-3 h-3" /></Button>
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => handleDelete(p.id)}><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Product/Service Name *</Label><Input value={form.name} onChange={set("name")} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">HSN/SAC Code</Label><Input value={form.hsn_sac} onChange={set("hsn_sac")} /></div>
              <div><Label className="text-xs">Price (₹)</Label><Input type="number" min={0} value={form.price} onChange={set("price")} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">GST %</Label>
                <Select value={String(form.gst_percent)} onValueChange={v => setForm(prev => ({ ...prev, gst_percent: +v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{[0, 5, 12, 18, 28].map(g => <SelectItem key={g} value={String(g)}>{g}%</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Unit</Label>
                <Select value={form.unit} onValueChange={v => setForm(prev => ({ ...prev, unit: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["pcs", "hrs", "kg", "ltr", "box", "pair", "set", "sqft", "mtr"].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button className="w-full" onClick={handleSave} disabled={loading}>{loading ? "Saving..." : "Save Product"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default ProductManagement;
