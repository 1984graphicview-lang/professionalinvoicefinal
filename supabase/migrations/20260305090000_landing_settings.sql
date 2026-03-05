CREATE TABLE public.landing_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name TEXT NOT NULL DEFAULT 'professional invoice',
  hero_title TEXT NOT NULL DEFAULT 'Free Professional Invoice Generator for Indian Businesses',
  hero_subtitle TEXT NOT NULL DEFAULT 'Create GST invoices in seconds. Download PDF. Share on WhatsApp. All in ₹ INR.',
  cta_primary TEXT NOT NULL DEFAULT 'Create Free Invoice',
  cta_secondary TEXT NOT NULL DEFAULT 'Login to Dashboard',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.landing_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view landing settings"
ON public.landing_settings FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admins can manage landing settings"
ON public.landing_settings FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));
