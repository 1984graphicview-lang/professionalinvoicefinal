export type InvoiceTemplate = "default" | "retail" | "services" | "freelance";

export interface TemplateConfig {
  id: InvoiceTemplate;
  name: string;
  description: string;
  headerBg: string;
  headerText: string;
  accentColor: string;
  showHsn: boolean;
  showGstColumn: boolean;
  showQrCode: boolean;
  showBankDetails: boolean;
  compactItems: boolean;
}

export const templates: TemplateConfig[] = [
  {
    id: "default",
    name: "Classic",
    description: "Standard GST invoice layout",
    headerBg: "#1e2a78",
    headerText: "#ffffff",
    accentColor: "#1e2a78",
    showHsn: true,
    showGstColumn: true,
    showQrCode: true,
    showBankDetails: true,
    compactItems: false,
  },
  {
    id: "retail",
    name: "Retail",
    description: "Point-of-sale style with product focus",
    headerBg: "#0f766e",
    headerText: "#ffffff",
    accentColor: "#0f766e",
    showHsn: true,
    showGstColumn: false,
    showQrCode: true,
    showBankDetails: false,
    compactItems: true,
  },
  {
    id: "services",
    name: "Services",
    description: "Professional services & consulting",
    headerBg: "#4338ca",
    headerText: "#ffffff",
    accentColor: "#4338ca",
    showHsn: false,
    showGstColumn: false,
    showQrCode: true,
    showBankDetails: true,
    compactItems: false,
  },
  {
    id: "freelance",
    name: "Freelance",
    description: "Minimal & clean for freelancers",
    headerBg: "#18181b",
    headerText: "#ffffff",
    accentColor: "#18181b",
    showHsn: false,
    showGstColumn: false,
    showQrCode: false,
    showBankDetails: true,
    compactItems: false,
  },
];

export const getTemplate = (id: InvoiceTemplate): TemplateConfig =>
  templates.find(t => t.id === id) || templates[0];
