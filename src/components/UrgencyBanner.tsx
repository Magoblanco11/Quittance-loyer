import { AlertTriangle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const UrgencyBanner = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const deadlineYear = currentYear;
  const taxYear = currentYear - 1;

  return (
    <div className="bg-warning/10 border-b border-warning/20">
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-center">
          <div className="flex items-center gap-2 text-warning font-semibold text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Date limite : vous avez jusqu'au <strong>31 décembre {deadlineYear}</strong> pour contester votre taxe foncière {taxYear}
            </span>
          </div>
          <Button
            variant="link"
            size="sm"
            className="text-warning font-semibold p-0 h-auto gap-1"
            onClick={() => navigate("/taxe-fonciere")}
          >
            Agir maintenant
            <ArrowRight className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );
};
