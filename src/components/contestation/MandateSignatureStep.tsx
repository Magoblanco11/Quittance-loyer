import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, FileSignature, CheckCircle2, Shield, AlertTriangle, Building2, Scale, BookOpen, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AuditService } from "@/lib/auditService";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import confetti from "canvas-confetti";

interface MandateSignatureStepProps {
  onNext: () => void;
  onPrevious: () => void;
  dossierId: string;
  dossier: any;
}

interface OwnerDetails {
  civilite: string;
  nom: string;
  prenom: string;
  date_naissance: string;
  numero_fiscal: string;
  telephone: string;
  statut_propriete: string;
  adresse_fiscale?: string;
  annee_acquisition?: number;
}

const MANDATAIRE_INFO = {
  raison_sociale: "MaTaxeFoncière.fr",
  statut: "Entrepreneur Individuel",
  responsable: "Nicolas Trochoux",
  siret: "938 243 334 00019",
  siege_social: "71-73 avenue d'Italie, 75013 Paris",
  email: "contact@ma-taxe-fonciere.fr",
  site: "https://ma-taxe-fonciere.fr"
};

export function MandateSignatureStep({ onNext, onPrevious, dossierId, dossier }: MandateSignatureStepProps) {
  const { toast } = useToast();
  const [ownerDetails, setOwnerDetails] = useState<OwnerDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [retractationChecked, setRetractationChecked] = useState(false);
  const [iban, setIban] = useState('');
  const [ibanError, setIbanError] = useState('');
  const [sepaChecked, setSepaChecked] = useState(false);

  const propertyAddress = dossier?.property_address || `${dossier?.address}, ${dossier?.postal_code} ${dossier?.city}` || "Adresse non renseignée";

  const serviceType = dossier?.annexe_surfaces?.service_type || 'taxe_fonciere';
  const commissionRate = serviceType === 'exoneration_renovation' ? 0.20 : 0.30;
  const commissionPercent = Math.round(commissionRate * 100);

  const calculateEstimatedSaving = () => {
    const annexeSurfaces = dossier?.annexe_surfaces;
    switch (serviceType) {
      case 'teom':
        return annexeSurfaces?.teom_result?.difference || 0;
      case 'exoneration_renovation':
        return annexeSurfaces?.exoneration_result?.economiePotentielle || 0;
      default:
        const rvlResult = annexeSurfaces?.rvl_result;
        return rvlResult ? (dossier?.current_tax_amount || 0) - (rvlResult?.taxe_fonciere_estimee || 0) : 0;
    }
  };
  const estimatedSaving = calculateEstimatedSaving();

  const getServiceLabels = () => {
    switch (serviceType) {
      case 'teom':
        return {
          mandateTitle: 'Réclamation TEOM',
          objectDescription: 'une réclamation contentieuse concernant la Taxe d\'Enlèvement des Ordures Ménagères (TEOM)',
          savingLabel: 'Économie TEOM estimée'
        };
      case 'exoneration_renovation':
        return {
          mandateTitle: 'Demande d\'exonération rénovation énergétique',
          objectDescription: 'une demande d\'exonération de taxe foncière suite aux travaux de rénovation énergétique',
          savingLabel: 'Économie sur 3 ans estimée'
        };
      default:
        return {
          mandateTitle: 'Réclamation de taxe foncière',
          objectDescription: 'une réclamation contentieuse auprès de l\'administration fiscale française concernant la taxe foncière sur les propriétés bâties',
          savingLabel: 'Économie estimée'
        };
    }
  };
  const serviceLabels = getServiceLabels();

  useEffect(() => {
    loadOwnerDetails();
  }, [dossierId]);

  const loadOwnerDetails = async () => {
    try {
      const { data, error } = await supabase.
      from('owner_details').
      select('civilite, nom, prenom, date_naissance, numero_fiscal, telephone, statut_propriete, adresse_fiscale, annee_acquisition').
      eq('dossier_id', dossierId).
      maybeSingle();

      if (error) throw error;
      setOwnerDetails(data);
    } catch (error) {
      console.error('Error loading owner details:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de charger vos informations"
      });
    } finally {
      setLoading(false);
    }
  };

  const formatIban = (value: string) => {
    // Remove spaces, uppercase, then regroup by 4 chars
    const cleaned = value.replace(/\s/g, '').toUpperCase();
    return cleaned.replace(/(.{4})/g, '$1 ').trim();
  };

  const validateIban = (value: string): boolean => {
    const cleaned = value.replace(/\s/g, '').toUpperCase();
    return cleaned.length >= 15 && /^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/.test(cleaned);
  };

  const handleIbanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatIban(e.target.value);
    setIban(formatted);
    if (formatted && !validateIban(formatted)) {
      setIbanError('IBAN invalide — format attendu : FR76 XXXX XXXX...');
    } else {
      setIbanError('');
    }
  };

  const getClientIP = async (): Promise<string> => {
    try {
      const { data, error } = await supabase.functions.invoke('get-client-ip');
      if (error) throw error;
      return data?.ip || 'unknown';
    } catch (error) {
      console.error('Error getting client IP:', error);
      return 'unknown';
    }
  };

  const handleSignMandate = async () => {
    if (!retractationChecked) {
      toast({
        variant: "destructive",
        title: "Action requise",
        description: "Veuillez confirmer avoir pris connaissance du droit de rétractation."
      });
      return;
    }

    if (iban && !validateIban(iban)) {
      toast({ variant: "destructive", title: "IBAN invalide", description: "Veuillez corriger l'IBAN saisi." });
      return;
    }

    if (iban && !sepaChecked) {
      toast({ variant: "destructive", title: "Action requise", description: "Veuillez cocher l'autorisation de prélèvement SEPA." });
      return;
    }

    setSubmitting(true);
    try {
      const signatureTimestamp = new Date().toISOString();
      const clientIP = await getClientIP();

      // Update owner_details: contract + mandate in one call
      const ibanCleaned = iban.replace(/\s/g, '').toUpperCase() || null;
      const { error: ownerError } = await supabase.
      from('owner_details').
      update({
        contract_accepted: true,
        contract_signed_at: signatureTimestamp,
        contract_signature_ip: clientIP,
        mandate_signed_at: signatureTimestamp,
        mandate_accepted: true,
        mandate_signature_ip: clientIP,
        mandate_status: 'active',
        ...(ibanCleaned ? {
          iban: ibanCleaned,
          iban_last_four: ibanCleaned.slice(-4),
          sepa_mandate_accepted: sepaChecked,
          sepa_mandate_signed_at: sepaChecked ? signatureTimestamp : null,
        } : {})
      }).
      eq('dossier_id', dossierId);

      if (ownerError) throw ownerError;

      // Update dossier status
      const { error: dossierError } = await supabase.
      from('dossiers_taxe_fonciere').
      update({ status: 'mandate_signed', updated_at: signatureTimestamp }).
      eq('id', dossierId);

      if (dossierError) throw dossierError;

      // Log CONTRACT_ACCEPTED
      await AuditService.logAction('CONTRACT_ACCEPTED', {
        dossier_id: dossierId,
        property_address: propertyAddress,
        owner_name: `${ownerDetails?.prenom} ${ownerDetails?.nom}`,
        signature_timestamp: signatureTimestamp,
        signature_ip: clientIP,
        user_agent: navigator.userAgent,
        contract_version: '4.0',
        articles_accepted: '1-8',
        retractation_acknowledged: true
      });

      // Log MANDATE_SIGNED
      await AuditService.logAction('MANDATE_SIGNED', {
        dossier_id: dossierId,
        property_address: propertyAddress,
        owner_name: `${ownerDetails?.prenom} ${ownerDetails?.nom}`,
        owner_fiscal_number: ownerDetails?.numero_fiscal,
        signature_timestamp: signatureTimestamp,
        signature_ip: clientIP,
        user_agent: navigator.userAgent,
        mandataire: MANDATAIRE_INFO,
        mandate_version: '4.0',
        eidas_compliance: 'SES',
        base_legale: 'Art. R.197-4 LPF'
      });

      // Generate PDF (mandate only)
      try {
        toast({ title: "Génération du PDF...", description: "Création de votre mandat signé" });
        const { error: pdfError } = await supabase.functions.invoke('generate-mandate-pdf', {
          body: { dossierId }
        });
        if (pdfError) {
          console.error('Error generating mandate PDF:', pdfError);
          toast({ variant: "destructive", title: "Attention", description: "Le PDF n'a pas pu être généré." });
        }
      } catch (pdfErr) {
        console.error('Exception generating mandate PDF:', pdfErr);
      }

      // Send confirmation email
      try {
        toast({ title: "Envoi par email...", description: "Envoi de votre confirmation" });
        const { data: emailData, error: emailError } = await supabase.functions.invoke('send-mandate-email', {
          body: { dossierId }
        });
        if (emailError) {
          // Try to extract structured error from response
          let errorMessage = "L'email n'a pas pu être envoyé.";
          let errorRequestId = '';
          try {
            const errContext = (emailError as any)?.context;
            let parsedBody: any = {};
            if (errContext && typeof errContext.text === 'function') {
              // supabase/functions-js@2.x : context est un objet Response (async)
              const text = await errContext.clone().text();
              parsedBody = JSON.parse(text);
            } else if (errContext && typeof errContext === 'object') {
              parsedBody = errContext;
            } else if (typeof errContext === 'string') {
              parsedBody = JSON.parse(errContext);
            }
            if (parsedBody.error) errorMessage = parsedBody.error;
            if (parsedBody.requestId) errorRequestId = parsedBody.requestId;
          } catch { /* ignore parse errors */ }
          console.error('Error sending mandate email:', emailError, errorRequestId ? `requestId: ${errorRequestId}` : '');
          toast({
            variant: "destructive",
            title: "Attention",
            description: errorRequestId
              ? `${errorMessage} (réf: ${errorRequestId.slice(0, 8)})`
              : errorMessage
          });
        } else {
          toast({ title: "✅ Contrat accepté et mandat signé", description: `Un email de confirmation a été envoyé à ${dossier?.email}` });
        }
      } catch (emailErr) {
        console.error('Exception sending mandate email:', emailErr);
      }

      confetti({
        particleCount: 80, spread: 60, origin: { y: 0.7 },
        colors: ['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b'],
        disableForReducedMotion: true
      });

      // Background: generate reclamation package
      supabase.functions.invoke('generate-complete-dossier', { body: { dossierId } }).
      then(({ error }) => {if (error) console.error('Background dossier generation failed:', error);});

      onNext();
    } catch (error: any) {
      console.error('Error signing:', error);
      toast({ variant: "destructive", title: "Erreur", description: error.message || "Impossible de signer" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>);

  }

  if (!ownerDetails) {
    return (
      <Card className="shadow-elegant">
        <CardContent className="py-8">
          <div className="text-center">
            <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <p className="text-lg font-medium">Informations propriétaire manquantes</p>
            <p className="text-muted-foreground mt-2">Veuillez retourner à l'étape précédente pour compléter vos informations.</p>
            <Button onClick={onPrevious} className="mt-4">Retour aux informations</Button>
          </div>
        </CardContent>
      </Card>);

  }

  const formattedBirthDate = ownerDetails.date_naissance ?
  format(new Date(ownerDetails.date_naissance), 'dd MMMM yyyy', { locale: fr }) :
  'Non renseignée';

  return (
    <div className="space-y-6">

      {/* ========== SECTION 1: CONTRAT DE PRESTATION ========== */}
      <Card className="shadow-elegant border-2 border-blue-300 dark:border-blue-700">
        <CardHeader className="text-center bg-blue-50 dark:bg-blue-950/30">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-blue-100 dark:bg-blue-900/50">
              <Scale className="w-10 h-10 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <CardTitle className="text-2xl">Contrat de prestation de services</CardTitle>
          <CardDescription className="text-base">
            Conditions commerciales entre les parties — Version 4.0
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-6">
          <div className="bg-background border rounded-lg p-4 text-sm space-y-4 max-h-[500px] overflow-y-auto">

            {/* Article 1 – Obligation de Moyens */}
            <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
              <h4 className="font-semibold text-orange-700 dark:text-orange-400">Article 1 – Obligation de Moyens</h4>
              <p className="mt-1">
                Le Mandataire s'engage à mettre en œuvre tous les moyens nécessaires pour obtenir
                une révision favorable de la taxe foncière. <strong>Il est expressément convenu que
                cette obligation est une obligation de moyens et non de résultat.</strong>
              </p>
              <p className="mt-2">Le Mandataire ne saurait être tenu responsable :</p>
              <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                <li>Du rejet de la réclamation par l'administration fiscale</li>
                <li>Des délais de traitement de l'administration</li>
                <li>De toute décision défavorable de l'administration</li>
                <li>De l'impossibilité d'obtenir certains documents administratifs</li>
                <li>Des modifications législatives ou réglementaires</li>
              </ul>
            </div>

            {/* Article 2 – Rémunération */}
            <div>
              <h4 className="font-semibold text-blue-700 dark:text-blue-400">Article 2 – Rémunération</h4>
              <p className="mt-1">
                <strong>2.1.</strong> La rémunération du Mandataire est fixée à <strong>{commissionPercent}% TTC</strong> du montant du dégrèvement effectivement obtenu auprès de l'administration fiscale.
              </p>
              <p className="mt-1">
                <strong>2.2. Assiette :</strong> la commission est calculée sur le montant brut du dégrèvement notifié par l'administration fiscale (réduction de taxe, remboursement de trop-perçu), hors intérêts moratoires éventuels.
              </p>
              <p className="mt-1">
                <strong>2.3. Fait générateur :</strong> la commission devient exigible à la date de notification de la décision de dégrèvement.
              </p>
              <p className="mt-1">
                <strong>2.4. Dégrèvement partiel :</strong> la commission est calculée sur le montant effectivement dégrévé.
              </p>
              <p className="mt-1">
                <strong>2.5. Délai de paiement :</strong> 30 jours à compter de la date d'exigibilité.
              </p>
              <p className="mt-2 font-medium text-green-700 dark:text-green-400">
                <strong>2.6. Échec :</strong> en cas de rejet total, aucune somme n'est due par le Mandant.
              </p>
            </div>

            {/* Article 3 – Exactitude des Informations */}
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <h4 className="font-semibold text-blue-700 dark:text-blue-400">Article 3 – Exactitude des Informations</h4>
              <p className="mt-1">
                Le Mandant certifie sur l'honneur l'exactitude et l'exhaustivité de toutes les
                informations fournies au Mandataire. Toute déclaration inexacte, incomplète ou
                mensongère pourrait entraîner le rejet de la réclamation, <strong>sans que la
                responsabilité du Mandataire puisse être engagée</strong>.
              </p>
            </div>

            {/* Article 4 – Durée et Révocation */}
            <div>
              <h4 className="font-semibold text-blue-700 dark:text-blue-400">Article 4 – Durée et Révocation</h4>
              <p className="mt-1">
                Le présent contrat prend effet à sa signature et reste en vigueur jusqu'à la décision définitive de l'administration fiscale.
              </p>
              <p className="mt-2">
                Le Mandant peut révoquer le présent contrat à tout moment par email à {MANDATAIRE_INFO.email} ou par courrier. La révocation prend effet à réception.
              </p>
              <p className="mt-2">
                En cas de révocation, aucune somme n'est due par le Mandant, sauf si un dégrèvement a été obtenu avant la date de révocation, auquel cas l'Article 2 s'applique.
              </p>
            </div>

            {/* Article 5 – RGPD */}
            <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3">
              <h4 className="font-semibold text-purple-700 dark:text-purple-400">Article 5 – Protection des Données Personnelles (RGPD)</h4>
              <p className="mt-1">
                Conformément au RGPD et à la loi Informatique et Libertés, le Mandataire s'engage à :
              </p>
              <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                <li>Traiter les données personnelles uniquement dans le cadre de la mission</li>
                <li>Ne pas transmettre les données à des tiers sans consentement préalable</li>
                <li>Mettre en œuvre les mesures de sécurité appropriées</li>
                <li>Conserver les données pendant 5 ans après clôture du dossier (obligation légale)</li>
                <li>Supprimer les données sur demande du Mandant (sauf obligation légale contraire)</li>
              </ul>
              <p className="mt-2">
                Contact DPO : {MANDATAIRE_INFO.email}
              </p>
            </div>

            {/* Article 6 – Droit Applicable */}
            <div>
              <h4 className="font-semibold text-blue-700 dark:text-blue-400">Article 6 – Droit Applicable et Litiges</h4>
              <p className="mt-1">
                Le présent contrat est soumis au droit français. En cas de litige, les parties s'efforceront de trouver une solution amiable. À défaut, le Mandant pourra saisir le tribunal compétent de son choix conformément aux règles de droit commun.
              </p>
            </div>

            {/* Article 7 – Droit de Rétractation */}
            <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
              <h4 className="font-semibold text-green-700 dark:text-green-400">Article 7 – Droit de Rétractation</h4>
              <p className="mt-1">
                Conformément aux articles L221-18 et suivants du Code de la consommation, le Mandant dispose d'un délai de <strong>14 jours calendaires</strong> à compter de la signature pour exercer son droit de rétractation, sans motif et sans pénalité.
              </p>
              <p className="mt-2">
                Pour exercer ce droit : email à {MANDATAIRE_INFO.email} ou courrier au siège du Mandataire.
              </p>
            </div>

            {/* Article 8 – Médiation */}
            <div>
              <h4 className="font-semibold text-blue-700 dark:text-blue-400">Article 8 – Médiation de la Consommation</h4>
              <p className="mt-1">
                Conformément aux articles L612-1 et suivants du Code de la consommation, en cas de litige non résolu, le Mandant peut recourir gratuitement à un médiateur de la consommation. Médiateur compétent : <strong>CNPM Médiation — Centre National de la Médiation des Particuliers</strong> — www.mediateur-de-la-consommation-cnpm.fr.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ========== SECTION 2: ANNEXE 1 — MANDAT DE REPRÉSENTATION ========== */}
      <Card className="shadow-elegant border-2 border-green-300 dark:border-green-700">
        <CardHeader className="text-center bg-green-50 dark:bg-green-950/30">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-green-100 dark:bg-green-900/50">
              <FileSignature className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <CardTitle className="text-2xl">Annexe 1 — Mandat de représentation</CardTitle>
          <CardDescription className="text-base">
            Conformément à l'art. R.197-4 du Livre des procédures fiscales
          </CardDescription>
          <p className="text-xs text-muted-foreground mt-1">
            Ce document sera transmis à l'administration fiscale
          </p>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {/* Mandataire */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Building2 className="w-5 h-5 text-green-600" />
              Le Mandataire
            </h3>
            <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4 space-y-1 text-sm">
              <p><strong>{MANDATAIRE_INFO.raison_sociale}</strong></p>
              <p>{MANDATAIRE_INFO.statut} — {MANDATAIRE_INFO.responsable}</p>
              <p>SIRET : {MANDATAIRE_INFO.siret}</p>
              <p>Siège social : {MANDATAIRE_INFO.siege_social}</p>
              <p>Email : {MANDATAIRE_INFO.email}</p>
            </div>
          </div>

          <Separator />

          {/* Mandant */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-600" />
              Le Mandant (vous)
            </h3>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
              <p><span className="text-muted-foreground">Identité :</span> <strong>{ownerDetails.civilite === 'M' ? 'Monsieur' : 'Madame'} {ownerDetails.prenom} {ownerDetails.nom}</strong></p>
              <p><span className="text-muted-foreground">Date de naissance :</span> {formattedBirthDate}</p>
              <p><span className="text-muted-foreground">Numéro fiscal :</span> {ownerDetails.numero_fiscal}</p>
              {ownerDetails.annee_acquisition &&
              <p><span className="text-muted-foreground">Propriétaire depuis :</span> {ownerDetails.annee_acquisition}</p>
              }
            </div>
          </div>

          <Separator />

          {/* Bien concerné */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Bien concerné</h3>
            <div className="bg-muted/50 rounded-lg p-4 text-sm">
              <p><span className="text-muted-foreground">Adresse :</span> <strong>{propertyAddress}</strong></p>
              {estimatedSaving > 0 &&
              <p className="mt-2"><span className="text-muted-foreground">{serviceLabels.savingLabel} :</span> <strong className="text-primary">{estimatedSaving.toFixed(2)} €{serviceType === 'exoneration_renovation' ? '' : '/an'}</strong></p>
              }
            </div>
          </div>

          <Separator />

          {/* Contenu du mandat */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-green-600" />
              Termes du mandat
            </h3>
            <div className="bg-background border border-green-200 dark:border-green-800 rounded-lg p-4 text-sm space-y-4">

              <div>
                <h4 className="font-semibold text-green-700 dark:text-green-400">Objet</h4>
                <p className="mt-1">
                  Le Mandant confie au Mandataire le mandat exprès d'introduire pour son compte {serviceLabels.objectDescription} du bien désigné ci-dessus, et de réaliser toutes les diligences et démarches afférentes à cette réclamation.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-green-700 dark:text-green-400">Étendue du mandat</h4>
                <p className="mt-1">Le Mandataire est notamment autorisé à :</p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>Constituer et déposer le dossier de réclamation</li>
                  <li>Transmettre toutes pièces et justificatifs à l'administration</li>
                  <li>Effectuer toutes démarches administratives nécessaires</li>
                  <li>Recevoir les notifications, réponses et décisions administratives</li>
                  <li>Correspondre avec les services fiscaux compétents</li>
                </ul>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                <h4 className="font-semibold text-amber-700 dark:text-amber-400">Limitation</h4>
                <p className="mt-1">
                  Le présent mandat <strong>ne confère pas</strong> au Mandataire le pouvoir d'engager une procédure contentieuse au nom du Mandant devant les juridictions judiciaires ou administratives.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-green-700 dark:text-green-400">Base légale</h4>
                <p className="mt-1">
                  Le mandat est exclusivement délivré aux fins d'exercer le droit de réclamation prévu aux articles R.190-1 et R.197-4 du Livre des procédures fiscales.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-green-700 dark:text-green-400">Durée</h4>
                <p className="mt-1">
                  Ce mandat est conclu à compter de la date de signature et sera valable jusqu'à la clôture de la procédure de réclamation relative à la taxe foncière du bien précité.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-green-700 dark:text-green-400">Droit applicable</h4>
                <p className="mt-1">
                  Le mandat est régi par le droit français. En cas de litige et à défaut d'accord amiable, compétence exclusive est attribuée aux tribunaux de Paris.
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                <h4 className="font-semibold text-green-700 dark:text-green-400">Signature électronique (eIDAS)</h4>
                <p className="mt-1">
                  Le présent mandat est signé par voie électronique conformément au règlement n°910/2014/UE (eIDAS). Conformément aux articles 1366 et 1367 du Code Civil, cette signature électronique revêt la même valeur juridique qu'une signature manuscrite.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ========== SIGNATURE ZONE ========== */}
      <Card className="shadow-elegant">
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            Signature électronique
          </h3>

          <div className="bg-muted/50 border rounded-lg p-4 text-sm space-y-2">
            <p className="font-medium">En signant, vous acceptez :</p>
            <ul className="list-disc list-inside ml-2 space-y-1 text-muted-foreground">
              <li>Le contrat de prestation de services (Articles 1 à 8)</li>
              <li>Le mandat de représentation fiscale (Annexe 1)</li>
              <li>L'obligation de moyens du Mandataire</li>
              <li>Le traitement de vos données conformément au RGPD</li>
            </ul>
          </div>

          {/* SEPA / IBAN */}
          <div className="border rounded-lg p-4 space-y-3 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-sm flex items-center gap-2 text-blue-700 dark:text-blue-400">
              <CreditCard className="w-4 h-4" />
              Autorisation de prélèvement SEPA <span className="font-normal text-muted-foreground">(facultatif)</span>
            </h4>
            <p className="text-xs text-muted-foreground">
              Renseignez votre IBAN pour autoriser {MANDATAIRE_INFO.raison_sociale} à prélever automatiquement
              la commission de <strong>{commissionPercent}%</strong> uniquement en cas de dégrèvement obtenu.
              Sans IBAN, un règlement par virement vous sera demandé à réception de la décision fiscale.
            </p>
            <div className="space-y-1">
              <Input
                id="iban"
                placeholder="FR76 XXXX XXXX XXXX XXXX XXXX XXX"
                value={iban}
                onChange={handleIbanChange}
                maxLength={34}
                className="font-mono text-sm"
              />
              {ibanError && <p className="text-xs text-destructive">{ibanError}</p>}
            </div>
            {iban && !ibanError && (
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="sepa"
                  checked={sepaChecked}
                  onCheckedChange={(checked) => setSepaChecked(checked === true)}
                  className="mt-0.5"
                />
                <label htmlFor="sepa" className="text-xs cursor-pointer">
                  J'autorise {MANDATAIRE_INFO.raison_sociale} (SIRET {MANDATAIRE_INFO.siret}) à prélever
                  sur le compte IBAN ci-dessus le montant de la commission ({commissionPercent}% du dégrèvement obtenu),
                  exigible uniquement après notification de la décision favorable de l'administration fiscale.
                </label>
              </div>
            )}
          </div>

          {/* Retractation checkbox */}
          <div className="flex items-start space-x-3 p-3 border rounded-lg bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
            <Checkbox
              id="retractation"
              checked={retractationChecked}
              onCheckedChange={(checked) => setRetractationChecked(checked === true)}
              className="mt-0.5" />

            <label htmlFor="retractation" className="text-sm cursor-pointer">
              J'ai pris connaissance de mon <strong>droit de rétractation de 14 jours</strong> (Article 7 du contrat)
            </label>
          </div>

          {/* Navigation */}
          <div className="flex gap-4 pt-4">
            <Button variant="outline" onClick={onPrevious} className="flex-1">
              Précédent
            </Button>
            <Button
              onClick={handleSignMandate}
              disabled={submitting || !retractationChecked}
              variant="success"
              className="flex-1">
              
              {submitting ?
              <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signature en cours...
                </> :

              <>
                  <FileSignature className="w-4 h-4 mr-2" />
                  J'accepte le contrat et je signe le mandat
                </>
              }
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            En cliquant, vous acceptez le contrat de prestation (Articles 1-8) et signez le mandat de représentation (Annexe 1).
            Votre adresse IP et la date sont enregistrées conformément au règlement eIDAS.
          </p>
        </CardContent>
      </Card>
    </div>);

}