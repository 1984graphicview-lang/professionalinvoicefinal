import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Shield } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminUsersTab from "@/components/admin/AdminUsersTab";
import AdminInvoicesTab from "@/components/admin/AdminInvoicesTab";
import AdminLeadsTab from "@/components/admin/AdminLeadsTab";
import AdsManager from "@/components/admin/AdsManager";
import BannerAd from "@/components/ads/BannerAd";
import AdminLandingTab from "@/components/admin/AdminLandingTab";

interface UserProfile {
  user_id: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  gst_number: string | null;
  state: string | null;
  created_at: string;
}

interface InvoiceRow {
  id: string;
  invoice_number: string;
  invoice_date: string;
  grand_total: number | null;
  status: string;
  user_id: string;
}

const AdminPanel = () => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalInvoices: 0, totalRevenue: 0, pendingAmount: 0 });
  const [activeTab, setActiveTab] = useState("users");

  useEffect(() => {
    if (!user) return;
    const allowed = (import.meta.env.VITE_ADMIN_EMAILS || "")
      .split(",")
      .map((s: string) => s.trim().toLowerCase())
      .filter(Boolean);
    if (user.email && allowed.includes(user.email.toLowerCase())) {
      setIsAdmin(true);
      return;
    }
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .then(({ data }) => {
        setIsAdmin(!!data && data.length > 0);
      });
  }, [user]);

  useEffect(() => {
    if (!isAdmin) return;
    const loadData = async () => {
      const [profilesRes, invoicesRes] = await Promise.all([
        supabase.from("profiles").select("user_id, company_name, email, phone, gst_number, state, created_at").order("created_at", { ascending: false }),
        supabase.from("invoices").select("id, invoice_number, invoice_date, grand_total, status, user_id").order("created_at", { ascending: false }),
      ]);
      const allUsers = (profilesRes.data || []) as UserProfile[];
      const allInvoices = (invoicesRes.data || []) as InvoiceRow[];
      setUsers(allUsers);
      setInvoices(allInvoices);
      setStats({
        totalUsers: allUsers.length,
        totalInvoices: allInvoices.length,
        totalRevenue: allInvoices.filter(i => i.status === "paid").reduce((s, i) => s + Number(i.grand_total || 0), 0),
        pendingAmount: allInvoices.filter(i => i.status === "pending").reduce((s, i) => s + Number(i.grand_total || 0), 0),
      });
    };
    loadData();
  }, [isAdmin]);

  if (isAdmin === null) return <DashboardLayout><div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div></DashboardLayout>;
  if (!isAdmin) return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Shield className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-heading font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">You don't have admin privileges.</p>
      </div>
    </DashboardLayout>
  );

  const statCards = [
    { label: "Total Users", value: String(stats.totalUsers), color: "bg-primary/10 text-primary" },
    { label: "Total Invoices", value: String(stats.totalInvoices), color: "bg-accent/10 text-accent" },
    { label: "Revenue", value: `₹${stats.totalRevenue.toLocaleString("en-IN")}`, color: "bg-success/10 text-success" },
    { label: "Pending", value: `₹${stats.pendingAmount.toLocaleString("en-IN")}`, color: "bg-warning/10 text-warning" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-full overflow-hidden">
        <h1 className="text-lg sm:text-2xl font-heading font-bold mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" /> Admin Panel
        </h1>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-6">
          {statCards.map(s => (
            <div key={s.label} className="bg-card rounded-xl border border-border p-3 sm:p-5">
              <p className="text-lg sm:text-2xl font-heading font-bold">{s.value}</p>
              <p className="text-[10px] sm:text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 w-full flex overflow-x-auto">
            <TabsTrigger value="users" className="flex-1 text-xs sm:text-sm">Users</TabsTrigger>
            <TabsTrigger value="invoices" className="flex-1 text-xs sm:text-sm">Invoices</TabsTrigger>
            <TabsTrigger value="leads" className="flex-1 text-xs sm:text-sm">Leads</TabsTrigger>
            <TabsTrigger value="ads" className="flex-1 text-xs sm:text-sm">Ads</TabsTrigger>
            <TabsTrigger value="landing" className="flex-1 text-xs sm:text-sm">Landing</TabsTrigger>
          </TabsList>

          <BannerAd slotId="dashboard-top" refreshKey={activeTab.length} className="mb-3" />

          <TabsContent value="users"><AdminUsersTab users={users} /></TabsContent>
          <TabsContent value="invoices"><AdminInvoicesTab invoices={invoices} /></TabsContent>
          <TabsContent value="leads"><AdminLeadsTab users={users} /></TabsContent>
          <TabsContent value="ads"><AdsManager /></TabsContent>
          <TabsContent value="landing"><AdminLandingTab /></TabsContent>
        </Tabs>

        <BannerAd slotId="dashboard-bottom" className="mt-4" />
      </div>
    </DashboardLayout>
  );
};

export default AdminPanel;
