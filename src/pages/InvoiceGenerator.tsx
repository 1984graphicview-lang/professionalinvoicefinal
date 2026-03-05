import { useState, useMemo, useRef, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Download, MessageCircle, Image, Save, Settings2, CloudUpload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import BannerAd from "@/components/ads/BannerAd";
import AdNotificationPopup from "@/components/ads/AdNotificationPopup";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import InvoicePreview from "@/components/invoice/InvoicePreview";
import { uploadToDrive } from "@/integrations/google/drive";
import { templates, InvoiceTemplate } from "@/components/invoice/InvoiceTemplates";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface InvoiceItem {
  id: string;
  description: string;
  hsn: string;
  qty: number;
  rate: number;
  gstPercent: number;
}

const emptyItem = (): InvoiceItem => ({
  id: crypto.randomUUID(),
  description: "",
  hsn: "",
  qty: 1,
  rate: 0,
  gstPercent: 18,
});

const states = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu and Kashmir","Ladakh",
];

interface ClientOption { id: string; name: string; phone: string; email: string; gst_number: string; billing_address: string; state: string; city: string; }
interface ProductOption { id: string; name: string; hsn_sac: string; price: number; gst_percent: number; }

const InvoiceGenerator = () => {
  const previewRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("id");

  const [saving, setSaving] = useState(false);
  const [adRefreshKey, setAdRefreshKey] = useState(0);
  const [notifPopup, setNotifPopup] = useState<{ open: boolean; title: string; desc?: string; variant?: "success" | "destructive" }>({ open: false, title: "" });
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [templateId, setTemplateId] = useState<InvoiceTemplate>("default");
  const [logoUrl, setLogoUrl] = useState("");
  const [signatureUrl, setSignatureUrl] = useState("");

  // Business info
  const [businessName, setBusinessName] = useState("");
  const [businessGst, setBusinessGst] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessState, setBusinessState] = useState("");
  const [upiId, setUpiId] = useState("");
  const [bankDetails, setBankDetails] = useState("");

  // Client info
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientGst, setClientGst] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [clientState, setClientState] = useState("");

  // Invoice info
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now().toString().slice(-6)}`);
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("due-on-receipt");
  const [notes, setNotes] = useState("");
  const [placeOfSupply, setPlaceOfSupply] = useState("");

  // Items
  const [items, setItems] = useState<InvoiceItem[]>([emptyItem()]);
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [globalGstPercent, setGlobalGstPercent] = useState<number | null>(18);

  // Load profile, clients, products + logo/signature
  useEffect(() => {
    if (!user) return;
    const loadData = async () => {
      const [profileRes, clientsRes, productsRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", user.id).single(),
        supabase.from("clients").select("*").eq("user_id", user.id).order("name"),
        supabase.from("products").select("*").eq("user_id", user.id).order("name"),
      ]);
      
      if (profileRes.data && !editId) {
        const p = profileRes.data;
        setBusinessName(p.company_name || "");
        setBusinessGst(p.gst_number || "");
        setBusinessAddress([p.address, p.city, p.pincode].filter(Boolean).join(", "));
        setBusinessState(p.state || "");
        setUpiId(p.upi_id || "");
        setBankDetails([p.bank_name, p.account_number ? `A/C: ${p.account_number}` : "", p.ifsc_code ? `IFSC: ${p.ifsc_code}` : ""].filter(Boolean).join(", "));
        if (p.default_notes) setNotes(p.default_notes);
        if (p.logo_url) setLogoUrl(p.logo_url);
        if (p.signature_url) setSignatureUrl(p.signature_url);
      }
      if (clientsRes.data) setClients(clientsRes.data as ClientOption[]);
      if (productsRes.data) setProducts(productsRes.data as ProductOption[]);
    };
    loadData();
  }, [user]);

  // Load existing invoice for editing
  useEffect(() => {
    if (!user || !editId) return;
    const loadInvoice = async () => {
      const [invRes, itemsRes, profileRes] = await Promise.all([
        supabase.from("invoices").select("*").eq("id", editId).eq("user_id", user.id).single(),
        supabase.from("invoice_items").select("*").eq("invoice_id", editId),
        supabase.from("profiles").select("*").eq("user_id", user.id).single(),
      ]);
      if (!invRes.data) { toast({ title: "Invoice not found", variant: "destructive" }); return; }
      const inv = invRes.data;
      
      if (profileRes.data) {
        const p = profileRes.data;
        setBusinessName(p.company_name || "");
        setBusinessGst(p.gst_number || "");
        setBusinessAddress([p.address, p.city, p.pincode].filter(Boolean).join(", "));
        setBusinessState(p.state || "");
        setUpiId(p.upi_id || "");
        setBankDetails([p.bank_name, p.account_number ? `A/C: ${p.account_number}` : "", p.ifsc_code ? `IFSC: ${p.ifsc_code}` : ""].filter(Boolean).join(", "));
        if (p.logo_url) setLogoUrl(p.logo_url);
        if (p.signature_url) setSignatureUrl(p.signature_url);
      }

      setInvoiceNumber(inv.invoice_number);
      setInvoiceDate(inv.invoice_date);
      setDueDate(inv.due_date || "");
      setPaymentTerms(inv.payment_terms || "due-on-receipt");
      setNotes(inv.notes || "");
      setPlaceOfSupply(inv.place_of_supply || "");
      setDiscount(Number(inv.discount) || 0);
      setShipping(Number(inv.shipping) || 0);
      if (inv.client_id) setSelectedClientId(inv.client_id);

      if (inv.client_id) {
        const { data: client } = await supabase.from("clients").select("*").eq("id", inv.client_id).single();
        if (client) {
          setClientName(client.name);
          setClientPhone(client.phone || "");
          setClientGst(client.gst_number || "");
          setClientAddress(client.billing_address || "");
          setClientState(client.state || "");
        }
      }

      if (itemsRes.data && itemsRes.data.length > 0) {
        setItems(itemsRes.data.map(it => ({
          id: it.id,
          description: it.description,
          hsn: it.hsn_sac || "",
          qty: Number(it.qty),
          rate: Number(it.rate),
          gstPercent: Number(it.gst_percent),
        })));
      }
    };
    loadInvoice();
  }, [user, editId]);

  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId);
    const c = clients.find(cl => cl.id === clientId);
    if (c) {
      setClientName(c.name);
      setClientPhone(c.phone || "");
      setClientGst(c.gst_number || "");
      setClientAddress(c.billing_address || "");
      setClientState(c.state || "");
    }
  };

  const handleAddProduct = (productId: string) => {
    const p = products.find(pr => pr.id === productId);
    if (p) {
      const newItem: InvoiceItem = {
        id: crypto.randomUUID(),
        description: p.name,
        hsn: p.hsn_sac || "",
        qty: 1,
        rate: p.price,
        gstPercent: p.gst_percent,
      };
      setItems(prev => [...prev.filter(i => i.description || i.rate > 0), newItem]);
    }
  };

  const addItem = () => setItems([...items, emptyItem()]);
  const removeItem = (id: string) => setItems(items.filter((i) => i.id !== id));
  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));
  };

  const isSameState = businessState && clientState && businessState === clientState;
  const isInterState = businessState && clientState && businessState !== clientState;

  const calculations = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + i.qty * i.rate, 0);
    const totalGst = globalGstPercent !== null
      ? (subtotal * globalGstPercent) / 100
      : items.reduce((sum, i) => sum + (i.qty * i.rate * i.gstPercent) / 100, 0);
    const cgst = isSameState ? totalGst / 2 : 0;
    const sgst = isSameState ? totalGst / 2 : 0;
    const igst = isInterState ? totalGst : 0;
    const beforeRound = subtotal + totalGst - discount + shipping;
    const roundOff = Math.round(beforeRound) - beforeRound;
    const grandTotal = Math.round(beforeRound);
    return { subtotal, cgst, sgst, igst, totalGst, roundOff, grandTotal };
  }, [items, discount, shipping, isSameState, isInterState, globalGstPercent]);

  const upiQrValue = upiId ? `upi://pay?pa=${upiId}&pn=${encodeURIComponent(businessName)}&am=${calculations.grandTotal}&cu=INR` : "";

  const ensureClientLead = async () => {
    if (!user) return { clientId: selectedClientId || null, error: null as any };
    let clientIdToUse = selectedClientId;
    try {
      const hasTypedClient =
        (clientName && clientName.trim().length > 0) ||
        (clientPhone && clientPhone.trim().length > 0) ||
        (clientGst && clientGst.trim().length > 0) ||
        (clientAddress && clientAddress.trim().length > 0);
      if (!clientIdToUse && hasTypedClient) {
        const { data: existing } = await supabase
          .from("clients")
          .select("id")
          .eq("user_id", user!.id)
          .ilike("name", clientName || "")
          .maybeSingle();
        if (existing?.id) {
          clientIdToUse = existing.id;
          await supabase.from("clients").update({
            phone: clientPhone || null,
            gst_number: clientGst || null,
            billing_address: clientAddress || null,
            state: clientState || null,
          }).eq("id", existing.id);
        } else {
          const { data: inserted, error: insertErr } = await supabase
            .from("clients")
            .insert({
              user_id: user!.id,
              name: clientName || "Customer",
              phone: clientPhone || null,
              email: null,
              gst_number: clientGst || null,
              billing_address: clientAddress || null,
              city: null,
              state: clientState || null,
              pincode: null,
            })
            .select("id")
            .single();
          if (insertErr) throw insertErr;
          clientIdToUse = inserted.id;
        }
      } else if (clientIdToUse) {
        await supabase.from("clients").update({
          phone: clientPhone || null,
          gst_number: clientGst || null,
          billing_address: clientAddress || null,
          state: clientState || null,
        }).eq("id", clientIdToUse);
      }
      return { clientId: clientIdToUse || null, error: null };
    } catch (e: any) {
      return { clientId: null, error: e };
    }
  };

  const handleSaveInvoice = async () => {
    if (!user) return;
    if (!invoiceNumber.trim()) { toast({ title: "Invoice number required", variant: "destructive" }); return; }
    setSaving(true);

    const { clientId, error } = await ensureClientLead();
    if (error) {
      setSaving(false);
      toast({ title: "Client save failed", description: error?.message || "Unknown error", variant: "destructive" });
      return;
    }

    const invoicePayload = {
      user_id: user.id,
      invoice_number: invoiceNumber,
      invoice_date: invoiceDate,
      due_date: dueDate || null,
      payment_terms: paymentTerms,
      notes: notes || null,
      place_of_supply: placeOfSupply || clientState || null,
      client_id: clientId || null,
      subtotal: calculations.subtotal,
      cgst: calculations.cgst,
      sgst: calculations.sgst,
      igst: calculations.igst,
      discount,
      shipping,
      round_off: calculations.roundOff,
      grand_total: calculations.grandTotal,
      status: "pending",
    };

    let invoiceId = editId;

    if (editId) {
      const { error } = await supabase.from("invoices").update(invoicePayload).eq("id", editId);
      if (error) { toast({ title: "Error saving", description: error.message, variant: "destructive" }); setSaving(false); return; }
      await supabase.from("invoice_items").delete().eq("invoice_id", editId);
    } else {
      const { data, error } = await supabase.from("invoices").insert(invoicePayload).select("id").single();
      if (error) { toast({ title: "Error saving", description: error.message, variant: "destructive" }); setSaving(false); return; }
      invoiceId = data.id;
    }

    const itemsPayload = items.filter(i => i.description || i.rate > 0).map(i => ({
      invoice_id: invoiceId!,
      description: i.description,
      hsn_sac: i.hsn || null,
      qty: i.qty,
      rate: i.rate,
      gst_percent: i.gstPercent,
      amount: i.qty * i.rate,
    }));

    if (itemsPayload.length > 0) {
      const { error } = await supabase.from("invoice_items").insert(itemsPayload);
      if (error) { toast({ title: "Error saving items", description: error.message, variant: "destructive" }); setSaving(false); return; }
    }

    setSaving(false);
    setNotifPopup({ open: true, title: editId ? "Invoice updated!" : "Invoice saved!", variant: "success" });
    setTimeout(() => navigate("/dashboard/invoices"), 1500);
  };

  const handleDownloadPDF = async () => {
    if (!previewRef.current) return;
    const { error } = await ensureClientLead();
    if (error) toast({ title: "Client save failed", description: error?.message || "Unknown error", variant: "destructive" });
    const canvas = await html2canvas(previewRef.current, { scale: 2, useCORS: true });
    // Compress: use JPEG at 80% quality instead of PNG for smaller PDF
    const imgData = canvas.toDataURL("image/jpeg", 0.80);
    const pdf = new jsPDF("p", "mm", "a4");
    const w = pdf.internal.pageSize.getWidth();
    const h = (canvas.height * w) / canvas.width;
    pdf.addImage(imgData, "JPEG", 0, 0, w, h, undefined, "FAST");
    pdf.save(`${invoiceNumber}.pdf`);
  };

  const handleSaveToDrive = async () => {
    if (!previewRef.current) return;
    const { error } = await ensureClientLead();
    if (error) toast({ title: "Client save failed", description: error?.message || "Unknown error", variant: "destructive" });
    const canvas = await html2canvas(previewRef.current, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/jpeg", 0.80);
    const pdf = new jsPDF("p", "mm", "a4");
    const w = pdf.internal.pageSize.getWidth();
    const h = (canvas.height * w) / canvas.width;
    pdf.addImage(imgData, "JPEG", 0, 0, w, h, undefined, "FAST");
    const blob = pdf.output("blob");
    try {
      const { webViewLink } = await uploadToDrive(blob, `${invoiceNumber}.pdf`, "application/pdf");
      setNotifPopup({ open: true, title: "Uploaded to Google Drive", desc: "Tap to open in Drive", variant: "success" });
      window.open(webViewLink, "_blank");
    } catch (e: any) {
      toast({ title: "Drive upload failed", description: e?.message || "Unknown error", variant: "destructive" });
    }
  };

  const handleDownloadJPG = async () => {
    if (!previewRef.current) return;
    const { error } = await ensureClientLead();
    if (error) toast({ title: "Client save failed", description: error?.message || "Unknown error", variant: "destructive" });
    const canvas = await html2canvas(previewRef.current, { scale: 2, useCORS: true });
    const link = document.createElement("a");
    link.download = `${invoiceNumber}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.80);
    link.click();
  };

  const createJpgBlob = async (): Promise<Blob | null> => {
    if (!previewRef.current) return null;
    const canvas = await html2canvas(previewRef.current, { scale: 2, useCORS: true });
    const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
    const res = await fetch(dataUrl);
    return await res.blob();
  };

  const handleWhatsApp = async () => {
    const { error } = await ensureClientLead();
    if (error) toast({ title: "Client save failed", description: error?.message || "Unknown error", variant: "destructive" });
    const phone = clientPhone.replace(/\D/g, "");
    const num = phone ? (phone.startsWith("91") ? phone : `91${phone}`) : "";
    try {
      const blob = await createJpgBlob();
      if (blob && (navigator as any).canShare && (navigator as any).canShare({ files: [new File([blob], `${invoiceNumber}.jpg`, { type: "image/jpeg" })] })) {
        await (navigator as any).share({
          files: [new File([blob], `${invoiceNumber}.jpg`, { type: "image/jpeg" })],
          text: `Invoice ${invoiceNumber} • Total ₹${calculations.grandTotal}`,
          title: `Invoice ${invoiceNumber}`,
        });
        return;
      }
    } catch {}
    const msg = encodeURIComponent(`Dear ${clientName || "Customer"}, please find your invoice ${invoiceNumber}. Total: ₹${calculations.grandTotal}`);
    const url = num ? `https://wa.me/${num}?text=${msg}` : `https://wa.me/?text=${msg}`;
    window.open(url, "_blank");
  };

  const invoiceData = {
    businessName, businessGst, businessAddress, businessState, upiId, bankDetails,
    clientName, clientPhone, clientGst, clientAddress, clientState,
    invoiceNumber, invoiceDate, dueDate, paymentTerms, notes,
    items, discount, shipping, calculations, upiQrValue,
    isSameState: !!isSameState, isInterState: !!isInterState,
    logoUrl, signatureUrl, templateId,
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card/90 backdrop-blur border-b border-border">
        <div className="container flex items-center justify-between h-14 gap-2 px-3">
          <Link to="/dashboard" className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground shrink-0">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <h1 className="font-heading font-bold text-sm sm:text-lg truncate">{editId ? "Edit Invoice" : "New Invoice"}</h1>
          <div className="flex gap-1 sm:gap-2 shrink-0 overflow-x-auto max-w-[50vw] sm:max-w-none">
            <Button size="sm" variant="outline" onClick={handleDownloadJPG} className="h-8 px-2 text-xs"><Image className="w-3 h-3 sm:mr-1" /><span className="hidden sm:inline">JPG</span></Button>
            <Button size="sm" variant="outline" onClick={handleDownloadPDF} className="h-8 px-2 text-xs"><Download className="w-3 h-3 sm:mr-1" /><span className="hidden sm:inline">PDF</span></Button>
            <Button size="sm" onClick={handleSaveInvoice} disabled={saving} className="h-8 px-2 text-xs">
              <Save className="w-3 h-3 sm:mr-1" /> <span className="hidden sm:inline">{saving ? "..." : "Save"}</span>
            </Button>
            <Button size="sm" onClick={handleWhatsApp} className="bg-success text-success-foreground hover:bg-success/90 h-8 px-2 text-xs">
              <MessageCircle className="w-3 h-3 sm:mr-1" /><span className="hidden sm:inline">WhatsApp</span>
            </Button>
          </div>
        </div>
      </header>

      <AdNotificationPopup
        open={notifPopup.open}
        onOpenChange={(open) => setNotifPopup(prev => ({ ...prev, open }))}
        title={notifPopup.title}
        description={notifPopup.desc}
        variant={notifPopup.variant}
      />

      <div className="container py-4 sm:py-6 max-w-full overflow-visible px-3 sm:px-6">
        <BannerAd slotId="invoice-top" refreshKey={adRefreshKey} className="mb-4" />
        <div className="grid lg:grid-cols-2 gap-4 sm:gap-8">
          {/* FORM */}
          <div className="space-y-6">
            {/* Layout Settings */}
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Settings2 className="w-4 h-4 mr-2" /> Layout Settings — {templates.find(t => t.id === templateId)?.name || "Classic"}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader><DialogTitle>Choose Invoice Template</DialogTitle></DialogHeader>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {templates.map(t => (
                    <button
                      key={t.id}
                      onClick={() => setTemplateId(t.id)}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${templateId === t.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                    >
                      <div className="w-full h-3 rounded-full mb-2" style={{ backgroundColor: t.headerBg }} />
                      <p className="font-heading font-semibold text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.description}</p>
                    </button>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            {/* Business Details */}
            <div className="bg-card rounded-xl border border-border p-5 space-y-4">
              <h2 className="font-heading font-semibold text-base">Your Business <span className="text-xs text-muted-foreground font-normal">(auto-filled from profile)</span></h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label className="text-xs">Company Name</Label><Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Your Company" /></div>
                <div><Label className="text-xs">GST Number</Label><Input value={businessGst} onChange={(e) => setBusinessGst(e.target.value)} placeholder="22AAAAA0000A1Z5" /></div>
                <div className="sm:col-span-2"><Label className="text-xs">Address</Label><Input value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} placeholder="Business address" /></div>
                <div>
                  <Label className="text-xs">State</Label>
                  <Select value={businessState} onValueChange={setBusinessState}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select state" /></SelectTrigger>
                    <SelectContent>{states.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs">UPI ID</Label><Input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@upi" /></div>
                <div className="sm:col-span-2"><Label className="text-xs">Bank Details</Label><Input value={bankDetails} onChange={(e) => setBankDetails(e.target.value)} placeholder="Bank Name, A/C No, IFSC" /></div>
              </div>
            </div>

            {/* Client Details */}
            <div className="bg-card rounded-xl border border-border p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-semibold text-base">Bill To (Client)</h2>
                {clients.length > 0 && (
                  <Select value={selectedClientId} onValueChange={handleSelectClient}>
                    <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Select saved client" /></SelectTrigger>
                    <SelectContent>{clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label className="text-xs">Client Name</Label><Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client name" /></div>
                <div><Label className="text-xs">Phone</Label><Input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="9876543210" /></div>
                <div><Label className="text-xs">GST Number</Label><Input value={clientGst} onChange={(e) => setClientGst(e.target.value)} placeholder="Optional" /></div>
                <div>
                  <Label className="text-xs">State</Label>
                  <Select value={clientState} onValueChange={setClientState}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select state" /></SelectTrigger>
                    <SelectContent>{states.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2"><Label className="text-xs">Address</Label><Input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} placeholder="Client address" /></div>
              </div>
            </div>

            {/* Invoice Meta */}
            <div className="bg-card rounded-xl border border-border p-5 space-y-4">
              <h2 className="font-heading font-semibold text-base">Invoice Details</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                <div><Label className="text-xs">Invoice #</Label><Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} /></div>
                <div><Label className="text-xs">Date</Label><Input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} /></div>
                <div><Label className="text-xs">Due Date</Label><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
              </div>
              <div>
                <Label className="text-xs">Payment Terms</Label>
                <Select value={paymentTerms} onValueChange={setPaymentTerms}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="due-on-receipt">Due on Receipt</SelectItem>
                    <SelectItem value="net-15">Net 15</SelectItem>
                    <SelectItem value="net-30">Net 30</SelectItem>
                    <SelectItem value="net-60">Net 60</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">GST % (applied on subtotal)</Label>
                <Select value={String(globalGstPercent ?? 0)} onValueChange={(v) => setGlobalGstPercent(+v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[0, 5, 12, 18, 28].map((g) => <SelectItem key={g} value={String(g)}>{g}%</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Items — GST column removed, moved to summary */}
            <div className="bg-card rounded-xl border border-border p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="font-heading font-semibold text-base">Items</h2>
                <div className="flex gap-2">
                  {products.length > 0 && (
                    <Select onValueChange={handleAddProduct}>
                      <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="+ From catalog" /></SelectTrigger>
                      <SelectContent>{products.map(p => <SelectItem key={p.id} value={p.id}>{p.name} - ₹{p.price}</SelectItem>)}</SelectContent>
                    </Select>
                  )}
                  <Button size="sm" variant="outline" onClick={addItem}><Plus className="w-4 h-4 mr-1" /> Add</Button>
                </div>
              </div>
              {items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-end border-b border-border pb-3 last:border-0">
                  <div className="col-span-12 sm:col-span-5"><Label className="text-xs">Description</Label><Input value={item.description} onChange={(e) => updateItem(item.id, "description", e.target.value)} placeholder="Item" /></div>
                  <div className="col-span-5 sm:col-span-2"><Label className="text-xs">HSN/SAC</Label><Input value={item.hsn} onChange={(e) => updateItem(item.id, "hsn", e.target.value)} placeholder="HSN" className="w-full" /></div>
                  <div className="col-span-3 sm:col-span-2"><Label className="text-xs">Qty</Label><Input type="number" min={1} value={item.qty} onChange={(e) => updateItem(item.id, "qty", +e.target.value)} className="w-full" /></div>
                  <div className="col-span-3 sm:col-span-2"><Label className="text-xs">Rate (₹)</Label><Input type="number" min={0} value={item.rate} onChange={(e) => updateItem(item.id, "rate", +e.target.value)} className="w-full" /></div>
                  <div className="col-span-1 flex justify-end">
                    {items.length > 1 && (
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => removeItem(item.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {/* Removed per-item GST controls in favor of global GST % */}
            </div>

            {/* Extras */}
            <div className="bg-card rounded-xl border border-border p-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label className="text-xs">Discount (₹)</Label><Input type="number" min={0} value={discount} onChange={(e) => setDiscount(+e.target.value)} /></div>
                <div><Label className="text-xs">Shipping (₹)</Label><Input type="number" min={0} value={shipping} onChange={(e) => setShipping(+e.target.value)} /></div>
              </div>
              <div><Label className="text-xs">Notes</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Payment instructions, thank you note..." rows={3} /></div>
            </div>
            <BannerAd slotId="invoice-bottom" refreshKey={adRefreshKey} className="mt-4" />
          </div>

          {/* PREVIEW */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="bg-card rounded-xl border border-border overflow-hidden shadow-card">
              <div className="p-3 border-b border-border flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Live Preview</span>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleDownloadPDF}><Download className="w-3 h-3 mr-1" /> PDF</Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleDownloadJPG}><Image className="w-3 h-3 mr-1" /> JPG</Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleSaveToDrive}><CloudUpload className="w-3 h-3 mr-1" /> Drive</Button>
                </div>
              </div>
              <div className="p-2 sm:p-4 overflow-auto max-h-[80vh]">
                <InvoicePreview ref={previewRef} data={invoiceData} />
              </div>
            </div>
          </div>
        </div>
        <BannerAd slotId="invoice-bottom" refreshKey={adRefreshKey} className="mt-4" />
      </div>
    </div>
  );
};

export default InvoiceGenerator;
