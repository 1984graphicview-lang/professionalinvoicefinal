import { useState, useEffect, useCallback, useRef, memo } from "react";
import BannerAd from "./BannerAd";

interface ScrollAwareBannerProps {
  slotId: string;
  position: "top" | "bottom";
  refreshKey?: number;
}

const ScrollAwareBanner = ({ slotId, position, refreshKey }: ScrollAwareBannerProps) => {
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);

  const handleScroll = useCallback(() => {
    const y = window.scrollY;
    if (y > lastY.current && y > 60) setVisible(false);
    else setVisible(true);
    lastY.current = y;
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const posClass = position === "top"
    ? "top-14 left-0 right-0"
    : "bottom-16 left-0 right-0";

  return (
    <div
      className={`fixed z-30 px-2 transition-transform duration-300 ${posClass} ${
        visible ? "translate-y-0" : position === "top" ? "-translate-y-full" : "translate-y-full"
      }`}
    >
      <BannerAd slotId={slotId} refreshKey={refreshKey} />
    </div>
  );
};

export default memo(ScrollAwareBanner);
