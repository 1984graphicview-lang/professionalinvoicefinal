interface InvoiceRow {
  id: string;
  invoice_number: string;
  invoice_date: string;
  grand_total: number | null;
  status: string;
  user_id: string;
}

const AdminInvoicesTab = ({ invoices }: { invoices: InvoiceRow[] }) => (
  <div className="bg-card rounded-xl border border-border overflow-hidden">
    <div className="divide-y divide-border">
      {invoices.map(inv => (
        <div key={inv.id} className="flex items-center justify-between p-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{inv.invoice_number}</p>
            <p className="text-xs text-muted-foreground">{inv.invoice_date}</p>
          </div>
          <div className="text-right shrink-0 ml-3">
            <p className="text-sm font-medium">₹{Number(inv.grand_total || 0).toLocaleString("en-IN")}</p>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full capitalize ${
              inv.status === "paid" ? "bg-success/10 text-success" : inv.status === "overdue" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"
            }`}>{inv.status}</span>
          </div>
        </div>
      ))}
      {invoices.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">No invoices found</div>}
    </div>
  </div>
);

export default AdminInvoicesTab;
