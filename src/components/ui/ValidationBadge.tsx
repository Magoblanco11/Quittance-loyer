import { CheckCircle2, AlertCircle, XCircle, Loader2, HelpCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { ValidationStatus } from "@/lib/validationService";

interface ValidationBadgeProps {
  status: ValidationStatus;
  sourceElement?: number;
  sourceDescription?: string;
  suggestion?: string;
  className?: string;
  showTooltip?: boolean;
}

const statusConfig: Record<ValidationStatus, {
  icon: typeof CheckCircle2;
  color: string;
  bgColor: string;
  label: string;
}> = {
  valid: {
    icon: CheckCircle2,
    color: "text-green-600",
    bgColor: "bg-green-50",
    label: "Conforme",
  },
  warning: {
    icon: AlertCircle,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    label: "À vérifier",
  },
  invalid: {
    icon: XCircle,
    color: "text-red-600",
    bgColor: "bg-red-50",
    label: "Non conforme",
  },
  loading: {
    icon: Loader2,
    color: "text-muted-foreground",
    bgColor: "bg-muted/50",
    label: "Vérification...",
  },
  unknown: {
    icon: HelpCircle,
    color: "text-muted-foreground",
    bgColor: "bg-muted/30",
    label: "Non vérifié",
  },
};

export function ValidationBadge({
  status,
  sourceElement,
  sourceDescription,
  suggestion,
  className,
  showTooltip = true,
}: ValidationBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  const badge = (
    <div
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
        config.bgColor,
        config.color,
        className
      )}
    >
      <Icon className={cn("h-3 w-3", status === 'loading' && "animate-spin")} />
      <span>{config.label}</span>
    </div>
  );

  if (!showTooltip || (!sourceDescription && !suggestion)) {
    return badge;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {badge}
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs">
        <div className="space-y-1">
          {sourceElement && (
            <p className="text-xs font-medium">
              Source: Élément {sourceElement}
            </p>
          )}
          {sourceDescription && (
            <p className="text-xs text-muted-foreground">
              {sourceDescription}
            </p>
          )}
          {suggestion && (
            <p className="text-xs font-medium text-amber-600">
              {suggestion}
            </p>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

/**
 * Badge compact pour affichage inline
 */
export function ValidationIcon({
  status,
  className,
}: {
  status: ValidationStatus;
  className?: string;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Icon 
      className={cn(
        "h-4 w-4",
        config.color,
        status === 'loading' && "animate-spin",
        className
      )} 
    />
  );
}

/**
 * Composant pour afficher le statut de validation avec le champ
 */
interface FieldValidationProps {
  status: ValidationStatus;
  sourceElement?: number;
  sourceDescription?: string;
  suggestion?: string;
  children: React.ReactNode;
}

export function FieldValidation({
  status,
  sourceElement,
  sourceDescription,
  suggestion,
  children,
}: FieldValidationProps) {
  return (
    <div className="relative">
      {children}
      <div className="absolute right-2 top-1/2 -translate-y-1/2">
        <ValidationBadge
          status={status}
          sourceElement={sourceElement}
          sourceDescription={sourceDescription}
          suggestion={suggestion}
        />
      </div>
    </div>
  );
}
