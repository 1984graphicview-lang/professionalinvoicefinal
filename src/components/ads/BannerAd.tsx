import { memo, useEffect, useRef } from "react";
import { useAds, Ad } from "@/hooks/useAds";

interface BannerAdProps {
  slotId: string;
  refreshKey?: number;
  className?: string;
}

const AdItem = memo(({ ad }: { ad: Ad }) => {
  const scriptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ad.ad_type === "third_party" && ad.script_code && scriptRef.current) {
      scriptRef.current.innerHTML = ad.script_code;
      const scripts = scriptRef.current.querySelectorAll("script");
      scripts.forEach((s) => {
        const ns = document.createElement("script");
        if (s.src) ns.src = s.src;
        else ns.textContent = s.textContent;
        s.parentNode?.replaceChild(ns, s);
      });
    }
  }, [ad]);

  if (ad.ad_type === "third_party" && ad.script_code) {
    return <div ref={scriptRef} className="w-full" />;
  }

  const content = ad.image_url ? (
    <img
      src={ad.image_url}
      alt={ad.title || "Ad"}
      className="w-full h-auto rounded-lg max-h-24 object-cover"
      loading="lazy"
    />
  ) : (
    <div className="bg-muted/50 rounded-lg border border-border border-dashed p-3 text-center">
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
        {ad.title || "Advertisement"}
      </p>
    </div>
  );

  if (ad.redirect_url) {
    return (
      <a href={ad.redirect_url} target="_blank" rel="noopener noreferrer" className="block">
        {content}
      </a>
    );
  }
  return content;
});

AdItem.displayName = "AdItem";

const BannerAd = ({ slotId, refreshKey, className = "" }: BannerAdProps) => {
  const { ads, refresh } = useAds(slotId);

  useEffect(() => {
    if (refreshKey !== undefined) refresh();
  }, [refreshKey, refresh]);

  if (ads.length === 0) return null;

  return (
    <div className={`w-full ${className}`}>
      {ads.map((ad) => (
        <AdItem key={ad.id} ad={ad} />
      ))}
    </div>
  );
};

export default memo(BannerAd);
