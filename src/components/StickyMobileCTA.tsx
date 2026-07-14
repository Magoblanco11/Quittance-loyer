import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

export const StickyMobileCTA = () => {
  const [show, setShow] = useState(false);
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isMobile) return;
    const handleScroll = () => {
      setShow(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobile]);

  if (!isMobile || !show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border/50 p-3 shadow-elegant animate-fade-in">
      <Button
        variant="success"
        className="w-full h-12 text-base font-semibold gap-2"
        onClick={() => navigate("/taxe-fonciere")}
      >
        Vérifier ma taxe — Gratuit, 5 min
        <ArrowRight className="w-5 h-5" />
      </Button>
    </div>
  );
};
