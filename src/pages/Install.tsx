import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FileText, Download, Smartphone, CheckCircle } from "lucide-react";

const Install = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [installed, setInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setIsIos(/iPad|iPhone|iPod/.test(ua));

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setDeferredPrompt(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md text-center space-y-6">
        <Link to="/" className="inline-flex items-center gap-2 font-heading font-bold text-2xl">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary-foreground" />
          </div>
          professional invoice
        </Link>

        <div className="bg-card rounded-xl border border-border p-8 shadow-card space-y-5">
          <Smartphone className="w-14 h-14 mx-auto text-primary" />
          <h1 className="text-xl font-heading font-bold">Install professional invoice</h1>
          <p className="text-sm text-muted-foreground">
            Install professional invoice on your device for quick access, offline support, and a native app experience.
          </p>

          {installed ? (
            <div className="flex items-center justify-center gap-2 text-success font-medium">
              <CheckCircle className="w-5 h-5" /> App Installed!
            </div>
          ) : deferredPrompt ? (
            <Button className="w-full" onClick={handleInstall}>
              <Download className="w-4 h-4 mr-2" /> Install Now
            </Button>
          ) : isIos ? (
            <div className="bg-muted rounded-lg p-4 text-sm text-muted-foreground space-y-2">
              <p className="font-medium text-foreground">How to install on iOS:</p>
              <ol className="list-decimal list-inside space-y-1 text-left">
                <li>Tap the <strong>Share</strong> button in Safari</li>
                <li>Select <strong>"Add to Home Screen"</strong></li>
                <li>Tap <strong>Add</strong></li>
              </ol>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Open this page in Chrome or Edge on mobile to install.
            </p>
          )}
        </div>

        <Link to="/" className="text-sm text-primary hover:underline">← Back to Home</Link>
      </div>
    </div>
  );
};

export default Install;
