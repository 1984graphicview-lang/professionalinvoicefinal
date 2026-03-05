import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { FileText, Users, IndianRupee, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ invoices: 0, clients: 0, revenue: 0, pending: 0 });
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [inv, cli] = await Promise.all([
        supabase.from("invoices").select("*").eq("user_id", user.id),
        supabase.from("clients").select("id").eq("user_id", user.id),
      ]);
      const invoices = inv.data || [];
      const revenue = invoices.filter(i => i.status === "paid").reduce((s, i) => s + Number(i.grand_total || 0), 0);
      const pending = invoices.filter(i => i.status === "pending").reduce((s, i) => s + Number(i.grand_total || 0), 0);
      setStats({ invoices: invoices.length, clients: (cli.data || []).length, revenue, pending });
      setRecentInvoices(invoices.slice(0, 5));
    };
    load();
  }, [user]);

  const statCards = [
    { icon: FileText, label: "Total Invoices", value: String(stats.invoices), color: "bg-primary/10 text-primary" },
    { icon: Users, label: "Total Clients", value: String(stats.clients), color: "bg-accent/10 text-accent" },
    { icon: IndianRupee, label: "Revenue", value: `₹${stats.revenue.toLocaleString("en-IN")}`, color: "bg-success/10 text-success" },
    { icon: TrendingUp, label: "Pending", value: `₹${stats.pending.toLocaleString("en-IN")}`, color: "bg-warning/10 text-warning" },
  ];

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-2xl font-heading font-bold mb-6">Dashboard</h1>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map(s => (
            <div key={s.label} className="bg-card rounded-xl border border-border p-5 shadow-card">
              <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center mb-3`}>
                <s.icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-heading font-bold">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {stats.invoices === 0 ? (
          <div className="bg-card rounded-xl border border-border p-8 text-center">
            <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className="font-heading font-semibold mb-1">No invoices yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Create your first invoice to get started!</p>
            <Button asChild><Link to="/invoice">+ Create Invoice</Link></Button>
          </div>
        ) : (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="p-4 border-b border-border"><h2 className="font-heading font-semibold">Recent Invoices</h2></div>
            <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium">Invoice #</th>
                  <th className="text-left p-3 font-medium">Date</th>
                  <th className="text-right p-3 font-medium">Amount</th>
                  <th className="text-center p-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map(inv => (
                  <tr key={inv.id} className="border-t border-border">
                    <td className="p-3 font-medium">{inv.invoice_number}</td>
                    <td className="p-3 text-muted-foreground">{inv.invoice_date}</td>
                    <td className="p-3 text-right">₹{Number(inv.grand_total || 0).toLocaleString("en-IN")}</td>
                    <td className="p-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full ${inv.status === "paid" ? "bg-success/10 text-success" : inv.status === "overdue" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
