import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Plus, FileText, Pencil, Trash2, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Invoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string | null;
  grand_total: number | null;
  status: string;
  client_id: string | null;
  created_at: string;
}

const InvoiceList = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filter, setFilter] = useState("all");
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);

  const fetchInvoices = async () => {
    if (!user) return;
    let q = supabase.from("invoices").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data } = await q;
    if (data) setInvoices(data as Invoice[]);
  };

  useEffect(() => { fetchInvoices(); }, [user, filter]);

  const handleDelete = async (id: string) => {
    await supabase.from("invoice_items").delete().eq("invoice_id", id);
    const { error } = await supabase.from("invoices").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Invoice deleted" }); fetchInvoices(); }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const { error } = await supabase.from("invoices").update({ status }).eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else fetchInvoices();
  };

  const statusBadge = (s: string) => {
    const cls = s === "paid" ? "bg-success/10 text-success" : s === "overdue" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning";
    return <span className={`text-xs px-2 py-1 rounded-full ${cls} capitalize`}>{s}</span>;
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-heading font-bold">Invoices</h1>
        <div className="flex gap-3">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
          <Button asChild><Link to="/invoice"><Plus className="w-4 h-4 mr-1" /> New Invoice</Link></Button>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className="font-heading font-semibold mb-1">No invoices yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Create your first invoice!</p>
          <Button asChild><Link to="/invoice">+ Create Invoice</Link></Button>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium">Invoice #</th>
                  <th className="text-left p-3 font-medium">Date</th>
                  <th className="text-left p-3 font-medium">Due Date</th>
                  <th className="text-right p-3 font-medium">Amount</th>
                  <th className="text-center p-3 font-medium">Status</th>
                  <th className="p-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(inv => (
                  <tr key={inv.id} className="border-t border-border hover:bg-muted/30">
                    <td className="p-3 font-medium">{inv.invoice_number}</td>
                    <td className="p-3 text-muted-foreground">{inv.invoice_date}</td>
                    <td className="p-3 text-muted-foreground">{inv.due_date || "—"}</td>
                    <td className="p-3 text-right">₹{Number(inv.grand_total || 0).toLocaleString("en-IN")}</td>
                    <td className="p-3 text-center">
                      <Select value={inv.status} onValueChange={v => handleStatusChange(inv.id, v)}>
                        <SelectTrigger className="w-28 h-7 text-xs border-0 bg-transparent justify-center">
                          <SelectValue>{statusBadge(inv.status)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="paid">Paid</SelectItem>
                          <SelectItem value="overdue">Overdue</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1 justify-end">
                        <Button size="icon" variant="ghost" asChild><Link to={`/invoice?id=${inv.id}`}><Pencil className="w-3 h-3" /></Link></Button>
                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => handleDelete(inv.id)}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default InvoiceList;
