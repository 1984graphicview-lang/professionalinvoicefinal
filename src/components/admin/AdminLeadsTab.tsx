import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Download, ChevronDown, ChevronUp } from "lucide-react";

interface UserProfile {
  user_id: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
}

interface ClientLead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  gst_number: string | null;
  state: string | null;
  city: string | null;
  billing_address: string | null;
  user_id: string;
}

const AdminLeadsTab = ({ users }: { users: UserProfile[] }) => {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [expandedLead, setExpandedLead] = useState<string | null>(null);

  const loadLeadsForUser = async (userId: string) => {
    setSelectedUserId(userId);
    const { data } = await supabase.from("clients").select("*").eq("user_id", userId).order("name");
    setLeads((data || []) as ClientLead[]);
  };

  const exportLeadsCSV = () => {
    if (leads.length === 0) return;
    const headers = ["Name", "Email", "Phone", "GST", "State", "City", "Address"];
    const rows = leads.map(l => [l.name, l.email || "", l.phone || "", l.gst_number || "", l.state || "", l.city || "", l.billing_address || ""]);
    const csv = [headers.join(","), ...rows.map(r => r.map(c => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `leads-${selectedUserId?.slice(0, 8)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Leads exported!" });
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="p-3 border-b border-border">
        <p className="text-xs text-muted-foreground mb-2">Select a vendor:</p>
        <div className="flex flex-wrap gap-1.5">
          {users.map(u => (
            <Button
              key={u.user_id}
              size="sm"
              variant={selectedUserId === u.user_id ? "default" : "outline"}
              className="text-xs h-7 px-2"
              onClick={() => loadLeadsForUser(u.user_id)}
            >
              {u.company_name || u.email || "User"}
            </Button>
          ))}
        </div>
      </div>
      {selectedUserId && (
        <>
          <div className="p-3 flex items-center justify-between border-b border-border">
            <span className="text-xs font-medium">{leads.length} client(s)</span>
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={exportLeadsCSV} disabled={leads.length === 0}>
              <Download className="w-3 h-3 mr-1" /> CSV
            </Button>
          </div>
          <div className="divide-y divide-border">
            {leads.map(l => (
              <div key={l.id}>
                <button
                  onClick={() => setExpandedLead(expandedLead === l.id ? null : l.id)}
                  className="w-full flex items-center justify-between p-3 hover:bg-muted/30 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{l.name}</p>
                    <p className="text-xs text-muted-foreground">{l.phone || l.email || "—"}</p>
                  </div>
                  {expandedLead === l.id ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                </button>
                {expandedLead === l.id && (
                  <div className="px-3 pb-3 grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Email:</span> {l.email || "—"}</div>
                    <div><span className="text-muted-foreground">GST:</span> {l.gst_number || "—"}</div>
                    <div><span className="text-muted-foreground">State:</span> {l.state || "—"}</div>
                    <div><span className="text-muted-foreground">City:</span> {l.city || "—"}</div>
                    <div className="col-span-2"><span className="text-muted-foreground">Address:</span> {l.billing_address || "—"}</div>
                  </div>
                )}
              </div>
            ))}
            {leads.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">No clients found</div>}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminLeadsTab;
