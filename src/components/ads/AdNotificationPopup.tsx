import { Dialog, DialogContent } from "@/components/ui/dialog";
import BannerAd from "./BannerAd";

interface AdNotificationPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  variant?: "success" | "info" | "warning" | "destructive";
}

const variantStyles = {
  success: "bg-success/10 text-success border-success/30",
  info: "bg-info/10 text-info border-info/30",
  warning: "bg-warning/10 text-warning border-warning/30",
  destructive: "bg-destructive/10 text-destructive border-destructive/30",
};

const AdNotificationPopup = ({
  open,
  onOpenChange,
  title,
  description,
  variant = "success",
}: AdNotificationPopupProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
        <div className="p-2">
          <BannerAd slotId="notification-top" />
        </div>
        <div className={`mx-3 p-4 rounded-lg border ${variantStyles[variant]} text-center`}>
          <p className="font-heading font-bold text-base">{title}</p>
          {description && (
            <p className="text-sm mt-1 opacity-80">{description}</p>
          )}
        </div>
        <div className="p-2">
          <BannerAd slotId="notification-bottom" />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdNotificationPopup;
