import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";

interface Check {
  name: string;
  ok: boolean;
  detail: string;
}

interface DiagnosisReport {
  ok: boolean;
  checks: Check[];
  verdict: string[];
  error?: string;
}

const CHECK_LABELS: Record<string, string> = {
  secret_configure: "Secret RESEND_API_KEY",
  cle_valide: "Validité de la clé API",
  domaine_verifie: "Vérification du domaine d'envoi",
  envoi_test: "Envoi d'un email test",
};

/**
 * Diagnostic en un clic de la chaîne d'envoi Resend (clé API, domaine,
 * envoi test) via l'Edge Function admin `diagnose-email-health`.
 */
export const EmailHealthCard = () => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<DiagnosisReport | null>(null);

  const runDiagnosis = async (sendTest: boolean) => {
    setLoading(true);
    setReport(null);
    try {
      const { data, error } = await supabase.functions.invoke("diagnose-email-health", {
        body: { sendTest },
      });
      if (error) throw error;
      setReport(data as DiagnosisReport);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(`Diagnostic impossible : ${message}`);
      setReport({
        ok: false,
        checks: [],
        verdict: [
          `L'appel à diagnose-email-health a échoué (${message}). Si la fonction n'existe pas encore côté Supabase, vérifier que le déploiement des Edge Functions est passé (workflow « Deploy Supabase Edge Functions »).`,
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
          Santé des envois d'emails (Resend)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={loading} onClick={() => runDiagnosis(false)}>
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Diagnostiquer
          </Button>
          <Button size="sm" disabled={loading} onClick={() => runDiagnosis(true)}>
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Diagnostiquer + m'envoyer un email test
          </Button>
        </div>

        {report && (
          <div className="space-y-3">
            {report.checks.map((check) => (
              <div key={check.name} className="flex items-start gap-2 text-sm">
                {check.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <span className="font-medium">{CHECK_LABELS[check.name] ?? check.name}</span>
                  <p className="text-muted-foreground">{check.detail}</p>
                </div>
              </div>
            ))}
            {report.verdict.length > 0 && (
              <div
                className={`rounded-lg border p-3 text-sm ${
                  report.ok
                    ? "border-success/40 bg-success/10"
                    : "border-destructive/40 bg-destructive/10"
                }`}
              >
                {report.verdict.map((v, i) => (
                  <p key={i} className={i > 0 ? "mt-2" : ""}>{v}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EmailHealthCard;
