import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { HelpCircle, ChevronDown, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryAutodiagnosticProps {
  onApply: (category: string) => void;
  onAnswersChange?: (answers: Record<string, string>) => void;
}

interface Question {
  id: string;
  label: string;
  options: { value: string; label: string; score: number }[];
}

const QUESTIONS: Question[] = [
  {
    id: "annee",
    label: "Année de construction",
    options: [
      { value: "avant1950", label: "Avant 1950", score: 6.5 },
      { value: "1950-1980", label: "1950–1980", score: 5.5 },
      { value: "1980-2000", label: "1980–2000", score: 4.5 },
      { value: "apres2000", label: "Après 2000", score: 3.5 },
    ],
  },
  {
    id: "finitions",
    label: "Niveau de finitions",
    options: [
      { value: "luxueux", label: "Matériaux luxueux", score: 1.5 },
      { value: "bonnes", label: "Bonnes finitions", score: 3.5 },
      { value: "standard", label: "Standard", score: 5.5 },
      { value: "vetuste", label: "Basique ou vétuste", score: 7 },
    ],
  },
  {
    id: "hauteur",
    label: "Hauteur sous plafond",
    options: [
      { value: "sup3", label: "> 3m", score: 1.5 },
      { value: "2.5-3", label: "2.50–3m", score: 4 },
      { value: "inf2.5", label: "< 2.50m", score: 6 },
    ],
  },
  {
    id: "equipements",
    label: "État des équipements",
    options: [
      { value: "neuf", label: "Neuf ou récent", score: 3 },
      { value: "fonctionnel", label: "Fonctionnel", score: 5 },
      { value: "vetuste", label: "Ancien ou vétuste", score: 7 },
    ],
  },
];

export function CategoryAutodiagnostic({ onApply, onAnswersChange }: CategoryAutodiagnosticProps) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const handleAnswer = (questionId: string, value: string) => {
    const updated = { ...answers, [questionId]: value };
    setAnswers(updated);
    onAnswersChange?.(updated);
  };

  const allAnswered = QUESTIONS.every((q) => answers[q.id]);

  const suggestedCategory = (() => {
    if (!allAnswered) return null;
    const scores = QUESTIONS.map((q) => {
      const option = q.options.find((o) => o.value === answers[q.id]);
      return option?.score ?? 5;
    });
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    return Math.max(1, Math.min(8, Math.round(avg)));
  })();

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className="w-full justify-between text-muted-foreground hover:text-foreground gap-2">
          <span className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            Pas sûr de votre catégorie ?
          </span>
          <ChevronDown className={cn("w-4 h-4 transition-transform", open && "rotate-180")} />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-3 space-y-4 p-4 rounded-lg border bg-muted/30">
        <p className="text-xs text-muted-foreground">
          Répondez à ces 4 questions pour obtenir une suggestion de catégorie.
        </p>

        {QUESTIONS.map((q) => (
          <div key={q.id} className="space-y-2">
            <Label className="text-sm font-medium">{q.label}</Label>
            <RadioGroup
              value={answers[q.id] || ""}
              onValueChange={(v) => handleAnswer(q.id, v)}
              className="flex flex-wrap gap-2"
            >
              {q.options.map((opt) => (
                <div key={opt.value}>
                  <RadioGroupItem value={opt.value} id={`diag-${q.id}-${opt.value}`} className="sr-only" />
                  <Label
                    htmlFor={`diag-${q.id}-${opt.value}`}
                    className={cn(
                      "cursor-pointer px-3 py-1.5 rounded-full border text-xs transition-all",
                      answers[q.id] === opt.value
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border hover:border-primary/50 text-muted-foreground"
                    )}
                  >
                    {opt.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        ))}

        {suggestedCategory && (
          <div className="flex items-center gap-3 p-3 rounded-md border bg-background">
            <Lightbulb className="w-5 h-5 text-primary shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium">
                Catégorie suggérée : <span className="text-primary">{suggestedCategory}</span>
              </p>
              <p className="text-[11px] text-muted-foreground">
                Cette estimation est indicative, ajustez selon votre ressenti.
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onApply(String(suggestedCategory))}
            >
              Appliquer
            </Button>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
