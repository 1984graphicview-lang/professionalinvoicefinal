import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, ChevronDown, ChevronUp } from "lucide-react";

interface UserProfile {
  user_id: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  gst_number: string | null;
  state: string | null;
  created_at: string;
}

const AdminUsersTab = ({ users }: { users: UserProfile[] }) => {
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = users.filter(u =>
    (u.company_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(search.toLowerCase()) ||
    (u.phone || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 text-sm" />
        </div>
      </div>
      <div className="divide-y divide-border">
        {filtered.map(u => (
          <div key={u.user_id}>
            <button
              onClick={() => setExpandedId(expandedId === u.user_id ? null : u.user_id)}
              className="w-full flex items-center justify-between p-3 hover:bg-muted/30 transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{u.company_name || u.email || "—"}</p>
                  <p className="text-xs text-muted-foreground truncate">{u.phone || u.email || "—"}</p>
                </div>
              </div>
              {expandedId === u.user_id ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
            </button>
            {expandedId === u.user_id && (
              <div className="px-3 pb-3 grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">{u.email || "—"}</span></div>
                <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{u.phone || "—"}</span></div>
                <div><span className="text-muted-foreground">GST:</span> <span className="font-medium">{u.gst_number || "—"}</span></div>
                <div><span className="text-muted-foreground">State:</span> <span className="font-medium">{u.state || "—"}</span></div>
                <div><span className="text-muted-foreground">Joined:</span> <span className="font-medium">{new Date(u.created_at).toLocaleDateString("en-IN")}</span></div>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">No users found</div>}
      </div>
    </div>
  );
};

export default AdminUsersTab;
