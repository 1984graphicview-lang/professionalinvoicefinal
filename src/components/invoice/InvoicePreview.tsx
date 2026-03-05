import { forwardRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { TemplateConfig, getTemplate } from "./InvoiceTemplates";

interface InvoiceItem {
  id: string;
  description: string;
  hsn: string;
  qty: number;
  rate: number;
  gstPercent: number;
}

interface InvoiceData {
  businessName: string;
  businessGst: string;
  businessAddress: string;
  businessState: string;
  upiId: string;
  bankDetails: string;
  clientName: string;
  clientPhone: string;
  clientGst: string;
  clientAddress: string;
  clientState: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  paymentTerms: string;
  notes: string;
  items: InvoiceItem[];
  discount: number;
  shipping: number;
  isSameState: boolean;
  isInterState: boolean;
  upiQrValue: string;
  logoUrl?: string;
  signatureUrl?: string;
  templateId?: string;
  calculations: {
    subtotal: number;
    cgst: number;
    sgst: number;
    igst: number;
    totalGst: number;
    roundOff: number;
    grandTotal: number;
  };
}

const fmt = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const InvoicePreview = forwardRef<HTMLDivElement, { data: InvoiceData }>(({ data }, ref) => {
  const { calculations: c } = data;
  const tmpl = getTemplate((data.templateId as any) || "default");

  return (
    <div ref={ref} className="bg-white text-gray-900 p-6 text-xs" style={{ fontFamily: "'DM Sans', sans-serif", minWidth: 500 }}>
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-start gap-3">
          {data.logoUrl && (
            <img src={data.logoUrl} alt="Logo" className="w-14 h-14 object-contain rounded" crossOrigin="anonymous" />
          )}
          <div>
            <h2 className="text-lg font-bold" style={{ color: tmpl.accentColor }}>{data.businessName || "Your Business"}</h2>
            {data.businessGst && <p className="text-gray-500">GSTIN: {data.businessGst}</p>}
            {data.businessAddress && <p className="text-gray-500">{data.businessAddress}</p>}
            {data.businessState && <p className="text-gray-500">{data.businessState}</p>}
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-xl font-bold uppercase tracking-wide" style={{ color: tmpl.accentColor }}>Tax Invoice</h3>
          <p className="mt-1"><span className="text-gray-500">Invoice #:</span> {data.invoiceNumber}</p>
          <p><span className="text-gray-500">Date:</span> {data.invoiceDate}</p>
          {data.dueDate && <p><span className="text-gray-500">Due:</span> {data.dueDate}</p>}
        </div>
      </div>

      {/* Bill To */}
      <div className="bg-gray-50 rounded-lg p-3 mb-5">
        <p className="text-gray-400 text-[10px] uppercase tracking-wider mb-1">Bill To</p>
        <p className="font-semibold">{data.clientName || "Client Name"}</p>
        {data.clientGst && <p className="text-gray-500">GSTIN: {data.clientGst}</p>}
        {data.clientAddress && <p className="text-gray-500">{data.clientAddress}</p>}
        {data.clientState && <p className="text-gray-500">{data.clientState}</p>}
        {data.clientPhone && <p className="text-gray-500">Phone: {data.clientPhone}</p>}
      </div>

      {/* Items Table */}
      <table className="w-full mb-5">
        <thead>
          <tr style={{ backgroundColor: tmpl.headerBg, color: tmpl.headerText }}>
            <th className="text-left py-2 px-2 rounded-tl-md">#</th>
            <th className="text-left py-2 px-2">Description</th>
            {tmpl.showHsn && <th className="text-left py-2 px-2">HSN</th>}
            <th className="text-right py-2 px-2">Qty</th>
            <th className="text-right py-2 px-2">Rate</th>
            <th className="text-right py-2 px-2 rounded-tr-md">Amount</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, i) => (
            <tr key={item.id} className="border-b border-gray-100">
              <td className="py-2 px-2 text-gray-400">{i + 1}</td>
              <td className="py-2 px-2">{item.description || "—"}</td>
              {tmpl.showHsn && <td className="py-2 px-2 text-gray-500">{item.hsn || "—"}</td>}
              <td className="py-2 px-2 text-right">{item.qty}</td>
              <td className="py-2 px-2 text-right">₹{fmt(item.rate)}</td>
              <td className="py-2 px-2 text-right font-medium">₹{fmt(item.qty * item.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals - GST moved here from items table */}
      <div className="flex justify-end mb-5">
        <div className="w-64 space-y-1">
          <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>₹{fmt(c.subtotal)}</span></div>
          {data.isSameState && (
            <>
              <div className="flex justify-between"><span className="text-gray-500">CGST</span><span>₹{fmt(c.cgst)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">SGST</span><span>₹{fmt(c.sgst)}</span></div>
            </>
          )}
          {data.isInterState && (
            <div className="flex justify-between"><span className="text-gray-500">IGST</span><span>₹{fmt(c.igst)}</span></div>
          )}
          {data.discount > 0 && <div className="flex justify-between"><span className="text-gray-500">Discount</span><span>-₹{fmt(data.discount)}</span></div>}
          {data.shipping > 0 && <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span>₹{fmt(data.shipping)}</span></div>}
          {c.roundOff !== 0 && <div className="flex justify-between"><span className="text-gray-500">Round Off</span><span>₹{fmt(c.roundOff)}</span></div>}
          <div className="flex justify-between pt-2 border-t border-gray-200 font-bold text-sm">
            <span>Grand Total</span><span style={{ color: tmpl.accentColor }}>₹{fmt(c.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Footer: Bank + QR + Signature */}
      <div className="flex justify-between items-end border-t border-gray-200 pt-4">
        <div className="space-y-1 flex-1">
          {tmpl.showBankDetails && data.bankDetails && (
            <div>
              <p className="text-gray-400 text-[10px] uppercase tracking-wider">Bank Details</p>
              <p className="text-gray-600">{data.bankDetails}</p>
            </div>
          )}
          {data.notes && (
            <div className="mt-2">
              <p className="text-gray-400 text-[10px] uppercase tracking-wider">Notes</p>
              <p className="text-gray-600">{data.notes}</p>
            </div>
          )}
        </div>
        <div className="flex flex-col items-center gap-3">
          {tmpl.showQrCode && data.upiQrValue && (
            <div className="text-center">
              <QRCodeSVG value={data.upiQrValue} size={80} />
              <p className="text-[10px] text-gray-400 mt-1">Scan to Pay</p>
            </div>
          )}
          {data.signatureUrl && (
            <div className="text-center">
              <img src={data.signatureUrl} alt="Signature" className="h-10 object-contain" crossOrigin="anonymous" />
              <p className="text-[10px] text-gray-400 mt-0.5">Authorized Signatory</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

InvoicePreview.displayName = "InvoicePreview";
export default InvoicePreview;
