import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Ad {
  id: string;
  slot_id: string;
  ad_type: "custom" | "third_party" | "sponsored";
  image_url: string | null;
  redirect_url: string | null;
  script_code: string | null;
  title: string | null;
  is_active: boolean;
  display_order: number;
}

export function useAds(slotId?: string) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAds = useCallback(async () => {
    let query = supabase
      .from("ads")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    if (slotId) query = query.eq("slot_id", slotId);
    const { data } = await query;
    setAds((data || []) as Ad[]);
    setLoading(false);
  }, [slotId]);

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  return { ads, loading, refresh: fetchAds };
}
