import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Unsubscribe() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setStatus("error");
      setErrorMsg("Lien de désinscription invalide.");
      return;
    }

    supabase.functions
      .invoke("unsubscribe-reminders", { body: { token } })
      .then(({ error }) => {
        if (error) {
          setStatus("error");
          setErrorMsg("Une erreur est survenue. Contactez-nous à contact@ma-taxe-fonciere.fr.");
        } else {
          setStatus("success");
        }
      });
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center space-y-6">
        {status === "loading" && (
          <>
            <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Traitement en cours…</p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
            <h1 className="text-2xl font-bold">Désinscription confirmée</h1>
            <p className="text-muted-foreground">
              Vous ne recevrez plus de rappels par email pour ce dossier.
            </p>
            <p className="text-sm text-muted-foreground">
              Votre dossier reste accessible si vous souhaitez reprendre la démarche plus tard.
            </p>
            <Button asChild variant="outline">
              <Link to="/">Retour à l'accueil</Link>
            </Button>
          </>
        )}

        {status === "error" && (
          <>
            <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
            <h1 className="text-2xl font-bold">Lien invalide</h1>
            <p className="text-muted-foreground">{errorMsg}</p>
            <Button asChild variant="outline">
              <Link to="/">Retour à l'accueil</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
