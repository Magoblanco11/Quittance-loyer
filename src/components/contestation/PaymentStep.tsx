import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2, ArrowRight, Building2, Users } from "lucide-react";

interface PaymentStepProps {
  onPrevious: () => void;
  dossierId: string;
  dossier?: any;
}

export function PaymentStep({ onPrevious, dossierId, dossier }: PaymentStepProps) {
  const navigate = useNavigate();

  const handleFinalize = () => {
    navigate(`/suivi/${dossierId}`);
  };

  const isAppartement = dossier?.property_type === 'appartement';
  const annexe = dossier?.annexe_surfaces;
  const estimatedTax = annexe?.rvl_result?.taxe_fonciere_estimee ?? 0;
  const savings = estimatedTax > 0 ? (dossier?.current_tax_amount ?? 0) - estimatedTax : 0;
  const showNeighborBanner = isAppartement && savings > 150;

  return (
    <Card className="shadow-elegant">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="p-4 rounded-full bg-primary/10">
            <CreditCard className="w-12 h-12 text-primary" />
          </div>
        </div>
        <CardTitle className="text-2xl">Enregistrement du moyen de paiement</CardTitle>
        <CardDescription>
          Dernière étape avant de finaliser votre demande
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-6 text-center">
          <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">Votre dossier est entre de bonnes mains</h3>
          <p className="text-sm text-muted-foreground mb-2">
            Vous ne payez <strong>rien maintenant</strong> — notre commission de 30 % n'est prélevée
            qu'en cas de dégrèvement obtenu, directement sur le remboursement reçu.
          </p>
          <p className="text-sm text-muted-foreground">
            Nous vous contacterons par email à chaque étape clé de votre dossier.
          </p>
        </div>

        {/* Bannière voisins — appartements avec économie > 150 € */}
        {showNeighborBanner && (
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-5">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg shrink-0">
                <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Partagez avec vos voisins — ça peut aider tout l'immeuble
                </h3>
                <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                  Votre appartement est surévalué de <strong>~{Math.round(savings)} €/an</strong>.
                  Dans un immeuble, les erreurs cadastrales touchent souvent plusieurs appartements à la fois —
                  si vos voisins contestent aussi, l'administration fiscale est plus encline à corriger le problème à la source.
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
                  Parlez-en à vos voisins — ou partagez simplement le lien :
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <code className="text-xs bg-blue-100 dark:bg-blue-900/60 px-3 py-1.5 rounded font-mono text-blue-800 dark:text-blue-200 select-all">
                    www.ma-taxe-fonciere.fr
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs border-blue-300 text-blue-700 hover:bg-blue-100"
                    onClick={() => {
                      navigator.clipboard?.writeText('https://www.ma-taxe-fonciere.fr');
                    }}
                  >
                    Copier
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* What happens next */}
        <div className="bg-muted/50 rounded-lg p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            Ce qui va se passer ensuite
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="font-medium text-primary">1.</span>
              <span>Nous préparons votre dossier de contestation</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-primary">2.</span>
              <span>Nous déposons la réclamation auprès de l'administration fiscale</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-primary">3.</span>
              <span>Nous vous tenons informé de l'avancement par email</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-primary">4.</span>
              <span>En cas de succès, nous vous contactons pour le règlement</span>
            </li>
          </ul>
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-4 pt-4">
          <Button variant="outline" onClick={onPrevious} className="flex-1">
            Précédent
          </Button>
          <Button onClick={handleFinalize} className="flex-1">
            Finaliser ma demande
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
