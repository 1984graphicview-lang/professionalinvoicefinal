
CREATE TABLE public.ads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slot_id TEXT NOT NULL,
  ad_type TEXT NOT NULL DEFAULT 'custom' CHECK (ad_type IN ('custom', 'third_party', 'sponsored')),
  image_url TEXT,
  redirect_url TEXT,
  script_code TEXT,
  title TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;

-- Only admins can manage ads
CREATE POLICY "Admins can manage ads" ON public.ads FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Everyone can view active ads (public)
CREATE POLICY "Anyone can view active ads" ON public.ads FOR SELECT TO anon, authenticated
  USING (is_active = true);
