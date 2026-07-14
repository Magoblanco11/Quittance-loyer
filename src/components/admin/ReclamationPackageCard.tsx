import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  FileText,
  Check,
  Send,
  AlertCircle,
  Camera,
  Calculator,
  MessageSquare,
  MapPin,
  Loader2,
  Eye,
  ChevronDown,
  XCircle,
  Clock,
  Trash2,
  Archive,
  PauseCircle,
  PlayCircle,
  Bell,
  RefreshCw,
  RotateCcw,
  Gavel
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { RejectPackageModal } from './RejectPackageModal';
import { DossierPreviewModal } from './DossierPreviewModal';

interface Checklist {
  calculs_verifies: boolean;
  photos_ok: boolean;
  arguments_valides: boolean;
  destinataire_correct: boolean;
}

interface CalculDetails {
  vlc_1970?: number;
  rvl_actualisee?: number;
  surface_ponderee?: number;
  coefficient_actualisation?: number;
  coefficient_revalorisation?: number;
  taux_imposition?: {
    commune?: number;
    intercommunalite?: number;
    tsr?: number;
    gemapi?: number;
  };
  base_imposable?: number;
  taxe_fonciere_estimee?: number;
}

interface ReclamationPackage {
  id: string;
  reclamation_id: string | null;
  dossier_id: string;
  dossier_complet_pdf_path: string | null;
  generation_status: string;
  ecart_estime: number | null;
  pourcentage_ecart: number | null;
  taxe_actuelle: number | null;
  taxe_estimee: number | null;
  arguments_principaux: string[] | null;
  nombre_photos: number;
  checklist: Checklist;
  validated_by: string | null;
  validated_at: string | null;
  ready_to_send: boolean;
  sent_at: string | null;
  created_at: string;
  // Nouvelles propriétés de rejet
  rejection_status?: string | null;
  rejection_reason?: string | null;
  missing_documents?: string[] | null;
  rejected_at?: string | null;
}

interface DossierComplete {
  id: string;
  address: string;
  city: string;
  postal_code: string;
  property_type: string;
  living_area: number | null;
  current_tax_amount: number;
  tax_year: number;
  has_water: boolean;
  has_electricity: boolean;
  has_gas: boolean;
  has_sewer: boolean;
  has_garbage_chute: boolean;
  has_heated_rooms: boolean;
  has_shower: boolean;
  has_sink: boolean;
  has_wc: boolean;
  baignoires: number;
  toilets: number;
  bathrooms: number;
  caractere_architectural: string | null;
  etat_entretien: string | null;
  impression_ensemble: string | null;
  situation_particuliere: string | null;
  dimension_pieces: string | null;
  etat_construction: string | null;
  annexe_surfaces: any;
  dpe_extracted_data: any;
  has_dpe: boolean;
  has_jardin: boolean | null;
}

interface OwnerComplete {
  civilite: string;
  nom: string | null;
  prenom: string | null;
  numero_fiscal: string;
  date_naissance: string;
  statut_propriete: string;
  annee_acquisition: number | null;
  telephone: string | null;
  adresse_fiscale: string | null;
  mandate_signed_at: string | null;
  mandate_status: string | null;
}

export interface RelanceInfo {
  reclamation_id: string;
  statut: string | null;
  relance_count: number;
  derniere_relance_at: string | null;
  prochaine_relance_at: string | null;
  relances_en_pause: boolean;
  pause_relance_raison: string | null;
  numero_dossier_sip: string | null;
}

export type VerdictType = 'accepte' | 'partiel' | 'rejete';

const VERDICT_TERMINAL_STATUSES: VerdictType[] = ['accepte', 'partiel', 'rejete'];

const verdictConfig: Record<VerdictType, { label: string; className: string }> = {
  accepte: { label: 'Acceptation totale', className: 'bg-green-500' },
  partiel: { label: 'Acceptation partielle', className: 'bg-amber-500' },
  rejete: { label: 'Rejet', className: 'bg-red-500' },
};

interface ReclamationPackageCardProps {
  package_: ReclamationPackage;
  dossierAddress?: string;
  ownerName?: string;
  calculDetails?: CalculDetails;
  dossierComplete?: DossierComplete;
  ownerComplete?: OwnerComplete;
  relanceInfo?: RelanceInfo;
  onValidate: (packageId: string, checklist: Checklist) => Promise<void>;
  onSend: (packageId: string) => Promise<void>;
  onPreview: (documentPath: string) => void;
  onReject?: (packageId: string, dossierId: string, reason: string, missingDocs: string[]) => Promise<void>;
  onPreviewEmail?: (dossierId: string) => Promise<void>;
  onDelete?: (packageId: string, dossierId: string) => Promise<void>;
  onArchive?: (packageId: string) => Promise<void>;
  onRegenerate?: (dossierId: string) => Promise<void>;
  onTogglePauseRelance?: (reclamationId: string, pause: boolean) => Promise<void>;
  onMarkVerdict?: (reclamationId: string, dossierId: string, verdict: VerdictType, montant: number | null) => Promise<void>;
  onSendRelance?: (reclamationId: string) => Promise<void>;
  onResend?: (dossierId: string) => Promise<void>;
  onSaveDossierSip?: (reclamationId: string, numero: string) => Promise<void>;
  onResetToReady?: (packageId: string) => Promise<void>;
}

export const ReclamationPackageCard: React.FC<ReclamationPackageCardProps> = ({
  package_,
  dossierAddress,
  ownerName,
  calculDetails,
  dossierComplete,
  ownerComplete,
  relanceInfo,
  onValidate,
  onSend,
  onPreview,
  onReject,
  onPreviewEmail,
  onDelete,
  onArchive,
  onTogglePauseRelance,
  onMarkVerdict,
  onSendRelance,
  onResend,
  onSaveDossierSip,
  onRegenerate,
  onResetToReady,
}) => {
  const [checklist, setChecklist] = useState<Checklist>(package_.checklist);
  const [isValidating, setIsValidating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isTogglingPause, setIsTogglingPause] = useState(false);
  const [showVerdictDialog, setShowVerdictDialog] = useState(false);
  const [verdictChoice, setVerdictChoice] = useState<VerdictType>('accepte');
  const [verdictMontant, setVerdictMontant] = useState('');
  const [isSavingVerdict, setIsSavingVerdict] = useState(false);
  const [isSendingRelance, setIsSendingRelance] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isResettingToReady, setIsResettingToReady] = useState(false);
  const [dossierSipInput, setDossierSipInput] = useState(relanceInfo?.numero_dossier_sip || '');
  const [isSavingDossierSip, setIsSavingDossierSip] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isPreviewingEmail, setIsPreviewingEmail] = useState(false);

  const allChecked = Object.values(checklist).every(v => v);
  const checkCount = Object.values(checklist).filter(v => v).length;

  // Score de complétude automatique
  const completenessScore = (() => {
    let score = 0;
    if (package_.nombre_photos >= 4) score += 25;
    else if (package_.nombre_photos >= 2) score += 15;
    else if (package_.nombre_photos >= 1) score += 5;
    
    if (package_.arguments_principaux && package_.arguments_principaux.length >= 3) score += 25;
    else if (package_.arguments_principaux && package_.arguments_principaux.length >= 1) score += 15;
    
    if (package_.pourcentage_ecart && package_.pourcentage_ecart >= 15) score += 25;
    else if (package_.pourcentage_ecart && package_.pourcentage_ecart >= 5) score += 15;
    
    if (calculDetails?.vlc_1970) score += 25;
    else score += 10;
    
    return Math.min(score, 100);
  })();

  const handleCheckChange = (key: keyof Checklist, checked: boolean) => {
    setChecklist(prev => ({ ...prev, [key]: checked }));
  };

  const handleValidate = async () => {
    setIsValidating(true);
    try {
      await onValidate(package_.id, checklist);
    } finally {
      setIsValidating(false);
    }
  };

  const handleSend = async () => {
    setIsSending(true);
    try {
      await onSend(package_.id);
    } finally {
      setIsSending(false);
    }
  };

  const handleReject = async (reason: string, missingDocs: string[]) => {
    if (!onReject) return;
    await onReject(package_.id, package_.dossier_id, reason, missingDocs);
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(package_.id, package_.dossier_id);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleArchive = async () => {
    if (!onArchive) return;
    setIsArchiving(true);
    try {
      await onArchive(package_.id);
    } finally {
      setIsArchiving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!onRegenerate) return;
    setIsRegenerating(true);
    try {
      await onRegenerate(package_.dossier_id);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleConfirmVerdict = async () => {
    if (!onMarkVerdict || !relanceInfo) return;
    const montant = verdictChoice === 'rejete'
      ? null
      : (verdictMontant.trim() === '' ? null : Number(verdictMontant));
    setIsSavingVerdict(true);
    try {
      await onMarkVerdict(relanceInfo.reclamation_id, package_.dossier_id, verdictChoice, montant);
      setShowVerdictDialog(false);
    } finally {
      setIsSavingVerdict(false);
    }
  };

  const formatCurrency = (value: number | null) => {
    if (value === null) return '-';
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);
  };

  const getStatusBadge = () => {
    if (package_.sent_at) {
      return <Badge className="bg-green-500">Envoyé</Badge>;
    }
    if (package_.rejection_status === 'pending_documents') {
      return <Badge variant="outline" className="border-amber-500 text-amber-600">En attente pièces</Badge>;
    }
    if (package_.rejection_status === 'rejected') {
      return <Badge variant="destructive">Rejeté</Badge>;
    }
    if (package_.ready_to_send) {
      return <Badge className="bg-blue-500">Prêt à envoyer</Badge>;
    }
    if (package_.generation_status === 'completed') {
      return <Badge variant="secondary">À valider</Badge>;
    }
    if (package_.generation_status === 'generating') {
      return <Badge variant="outline">En génération...</Badge>;
    }
    return <Badge variant="destructive">En attente</Badge>;
  };

  const getCompletenessIndicator = () => {
    if (completenessScore >= 90) {
      return <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
        <Check className="h-3 w-3" /> Complet
      </span>;
    }
    if (completenessScore >= 60) {
      return <span className="inline-flex items-center gap-1 text-xs text-amber-600 font-medium">
        <Clock className="h-3 w-3" /> Partiel ({completenessScore}%)
      </span>;
    }
    return <span className="inline-flex items-center gap-1 text-xs text-red-600 font-medium">
      <AlertCircle className="h-3 w-3" /> Incomplet ({completenessScore}%)
    </span>;
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              {dossierAddress || 'Adresse non disponible'}
            </CardTitle>
            {ownerName && (
              <p className="text-sm text-muted-foreground mt-1">{ownerName}</p>
            )}
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Résumé financier */}
        <div className="grid grid-cols-3 gap-3 p-3 bg-muted/50 rounded-lg">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Taxe actuelle</p>
            <p className="font-semibold">{formatCurrency(package_.taxe_actuelle)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Taxe estimée</p>
            <p className="font-semibold text-green-600">{formatCurrency(package_.taxe_estimee)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Écart</p>
            <p className="font-bold text-primary">
              {formatCurrency(package_.ecart_estime)}
              {package_.pourcentage_ecart && (
                <span className="text-xs ml-1">({package_.pourcentage_ecart.toFixed(0)}%)</span>
              )}
            </p>
          </div>
        </div>

        {/* Indicateurs */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Camera className="h-4 w-4 text-muted-foreground" />
            <span>{package_.nombre_photos} photos</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <span>{package_.arguments_principaux?.length || 0} arguments</span>
          </div>
        </div>

        {/* Détails du calcul */}
        {calculDetails && (
          <Collapsible>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full justify-between">
                <span className="flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Détails du calcul
                </span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 p-3 bg-muted/30 rounded-lg text-sm space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {calculDetails.vlc_1970 !== undefined && (
                  <div>
                    <span className="text-muted-foreground">VLC 1970 :</span>
                    <span className="ml-2 font-medium">{formatCurrency(calculDetails.vlc_1970)}</span>
                  </div>
                )}
                {calculDetails.rvl_actualisee !== undefined && (
                  <div>
                    <span className="text-muted-foreground">RVL actualisée :</span>
                    <span className="ml-2 font-medium">{formatCurrency(calculDetails.rvl_actualisee)}</span>
                  </div>
                )}
                {calculDetails.surface_ponderee !== undefined && (
                  <div>
                    <span className="text-muted-foreground">Surface pondérée :</span>
                    <span className="ml-2 font-medium">{calculDetails.surface_ponderee?.toFixed(2)} m²</span>
                  </div>
                )}
                {calculDetails.base_imposable !== undefined && (
                  <div>
                    <span className="text-muted-foreground">Base imposable :</span>
                    <span className="ml-2 font-medium">{formatCurrency(calculDetails.base_imposable)}</span>
                  </div>
                )}
                {calculDetails.coefficient_actualisation !== undefined && (
                  <div>
                    <span className="text-muted-foreground">Coef. actualisation :</span>
                    <span className="ml-2 font-medium">{calculDetails.coefficient_actualisation}</span>
                  </div>
                )}
                {calculDetails.coefficient_revalorisation !== undefined && (
                  <div>
                    <span className="text-muted-foreground">Coef. revalorisation :</span>
                    <span className="ml-2 font-medium">{calculDetails.coefficient_revalorisation}</span>
                  </div>
                )}
              </div>
              
              {calculDetails.taux_imposition && (
                <div className="pt-2 border-t">
                  <p className="text-muted-foreground mb-1">Taux d'imposition :</p>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    {calculDetails.taux_imposition.commune !== undefined && (
                      <span>Commune : {calculDetails.taux_imposition.commune}%</span>
                    )}
                    {calculDetails.taux_imposition.intercommunalite !== undefined && (
                      <span>Interco : {calculDetails.taux_imposition.intercommunalite}%</span>
                    )}
                    {calculDetails.taux_imposition.tsr !== undefined && (
                      <span>TSR : {calculDetails.taux_imposition.tsr}%</span>
                    )}
                    {calculDetails.taux_imposition.gemapi !== undefined && (
                      <span>GEMAPI : {calculDetails.taux_imposition.gemapi}%</span>
                    )}
                  </div>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Arguments preview */}
        {package_.arguments_principaux && package_.arguments_principaux.length > 0 && (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full justify-start text-left">
                <Eye className="h-4 w-4 mr-2" />
                Voir les arguments ({package_.arguments_principaux.length})
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Arguments de la réclamation</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 mt-4">
                {package_.arguments_principaux.map((arg, i) => (
                  <div key={i} className="p-3 bg-muted rounded-lg text-sm">
                    <span className="font-medium text-primary mr-2">{i + 1}.</span>
                    {arg}
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        )}

        
        {/* Indicateur de complétude */}
        {!package_.sent_at && !package_.ready_to_send && (
          <div className="flex items-center justify-between text-sm border-t pt-3 mt-2">
            <span className="text-muted-foreground">Complétude du dossier</span>
            {getCompletenessIndicator()}
          </div>
        )}

        {/* Affichage du motif de rejet si applicable */}
        {package_.rejection_status === 'pending_documents' && package_.rejection_reason && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-amber-800 dark:text-amber-200">En attente de pièces</p>
                <p className="text-amber-700 dark:text-amber-300 mt-1">{package_.rejection_reason}</p>
                {package_.missing_documents && package_.missing_documents.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {package_.missing_documents.map((doc, i) => (
                      <Badge key={i} variant="outline" className="text-xs bg-white dark:bg-transparent">
                        {doc}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2 flex-wrap">
          {/* Bouton Aperçu - ouvre le modal complet */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowPreviewModal(true)}
          >
            <Eye className="h-4 w-4 mr-1" />
            Aperçu
          </Button>


          {/* Bouton Rejeter - visible pour les packages à valider */}
          {onReject && !package_.ready_to_send && !package_.sent_at && package_.rejection_status !== 'pending_documents' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowRejectModal(true)}
              className="text-destructive hover:text-destructive"
            >
              <XCircle className="h-4 w-4 mr-1" />
              Rejeter
            </Button>
          )}

          

          {package_.ready_to_send && !package_.sent_at && onPreviewEmail && (
            <Button 
              size="sm"
              onClick={async () => {
                setIsPreviewingEmail(true);
                try {
                  await onPreviewEmail(package_.dossier_id);
                } finally {
                  setIsPreviewingEmail(false);
                }
              }}
              disabled={isPreviewingEmail}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {isPreviewingEmail ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Eye className="h-4 w-4 mr-1" />
              )}
              Aperçu & Envoi
            </Button>
          )}

          {/* Envoi direct supprimé - 4-eyes obligatoire via Aperçu & Envoi */}

          {package_.sent_at && (
            <div className="space-y-2 w-full">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-green-600 text-sm">
                  <Check className="h-4 w-4" />
                  Envoyé le {new Date(package_.sent_at).toLocaleDateString('fr-FR')}
                </div>
                {onResend && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      setIsResending(true);
                      try { await onResend(package_.dossier_id); }
                      finally { setIsResending(false); }
                    }}
                    disabled={isResending}
                  >
                    {isResending
                      ? <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      : <Send className="h-4 w-4 mr-1" />}
                    Renvoyer
                  </Button>
                )}
                {onResetToReady && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isResettingToReady}
                        className="text-amber-600 hover:text-amber-700 border-amber-300"
                      >
                        {isResettingToReady
                          ? <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          : <RotateCcw className="h-4 w-4 mr-1" />}
                        Remettre en Prêt
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remettre ce dossier en Prêt ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Le statut d'envoi sera effacé. Le dossier reviendra dans l'onglet "Prêts" pour pouvoir être régénéré ou renvoyé correctement.
                          {dossierAddress && <><br /><strong>{dossierAddress}</strong></>}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={async () => {
                            setIsResettingToReady(true);
                            try { await onResetToReady(package_.id); }
                            finally { setIsResettingToReady(false); }
                          }}
                          className="bg-amber-600 hover:bg-amber-700 text-white"
                        >
                          Remettre en Prêt
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
              {/* Numéro de dossier SIP */}
              {relanceInfo && onSaveDossierSip && (
                <div className="flex items-center gap-2 text-xs bg-blue-50 rounded p-2 border border-blue-200">
                  <span className="text-blue-700 font-medium whitespace-nowrap shrink-0">N° dossier SIP :</span>
                  <Input
                    value={dossierSipInput}
                    onChange={e => setDossierSipInput(e.target.value)}
                    placeholder={relanceInfo.numero_dossier_sip || "Ex: 75013-2026-00123"}
                    className="h-6 text-xs flex-1 min-w-0 font-mono"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs text-blue-600 hover:text-blue-700 shrink-0"
                    disabled={isSavingDossierSip || dossierSipInput.trim() === (relanceInfo.numero_dossier_sip || '')}
                    onClick={async () => {
                      setIsSavingDossierSip(true);
                      try { await onSaveDossierSip(relanceInfo.reclamation_id, dossierSipInput.trim()); }
                      finally { setIsSavingDossierSip(false); }
                    }}
                  >
                    {isSavingDossierSip ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Enregistrer'}
                  </Button>
                </div>
              )}
              {relanceInfo && relanceInfo.statut && VERDICT_TERMINAL_STATUSES.includes(relanceInfo.statut as VerdictType) && (
                <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50 rounded p-2 border border-slate-200">
                  <Gavel className="h-3 w-3 text-slate-500 shrink-0" />
                  <span className="text-slate-600 font-medium">Verdict rendu :</span>
                  <Badge className={verdictConfig[relanceInfo.statut as VerdictType].className}>
                    {verdictConfig[relanceInfo.statut as VerdictType].label}
                  </Badge>
                  <span className="text-slate-500">— relances automatiques arrêtées</span>
                </div>
              )}
              {relanceInfo && !(relanceInfo.statut && VERDICT_TERMINAL_STATUSES.includes(relanceInfo.statut as VerdictType)) && (
                <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50 rounded p-2 border border-slate-200">
                  <Bell className="h-3 w-3 text-slate-500 shrink-0" />
                  <span className="text-slate-600 font-medium">
                    {relanceInfo.relance_count > 0
                      ? `${relanceInfo.relance_count} relance${relanceInfo.relance_count > 1 ? 's' : ''} envoyée${relanceInfo.relance_count > 1 ? 's' : ''}`
                      : 'Aucune relance envoyée'}
                  </span>
                  {relanceInfo.derniere_relance_at && (
                    <span className="text-slate-500">
                      · dernière le {new Date(relanceInfo.derniere_relance_at).toLocaleDateString('fr-FR')}
                    </span>
                  )}
                  {relanceInfo.relances_en_pause ? (
                    <span className="text-amber-600 font-medium">⏸ En pause</span>
                  ) : relanceInfo.prochaine_relance_at ? (
                    (() => {
                      const due = new Date(relanceInfo.prochaine_relance_at) <= new Date();
                      return (
                        <span className={due ? 'text-red-600 font-medium' : 'text-slate-500'}>
                          {due ? '⚠ Due depuis le ' : '· Prochaine auto : '}
                          {new Date(relanceInfo.prochaine_relance_at).toLocaleDateString('fr-FR')}
                        </span>
                      );
                    })()
                  ) : null}
                  <div className="flex gap-1 ml-auto">
                    {onSendRelance && !relanceInfo.relances_en_pause && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs text-blue-600 hover:text-blue-700"
                        disabled={isSendingRelance}
                        onClick={async () => {
                          setIsSendingRelance(true);
                          try { await onSendRelance(relanceInfo.reclamation_id); }
                          finally { setIsSendingRelance(false); }
                        }}
                      >
                        {isSendingRelance ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3 mr-1" />}
                        Relancer
                      </Button>
                    )}
                    {onTogglePauseRelance && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs"
                        disabled={isTogglingPause}
                        onClick={async () => {
                          setIsTogglingPause(true);
                          try { await onTogglePauseRelance(relanceInfo.reclamation_id, !relanceInfo.relances_en_pause); }
                          finally { setIsTogglingPause(false); }
                        }}
                      >
                        {isTogglingPause ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : relanceInfo.relances_en_pause ? (
                          <><PlayCircle className="h-3 w-3 mr-1" />Reprendre</>
                        ) : (
                          <><PauseCircle className="h-3 w-3 mr-1" />Pause</>
                        )}
                      </Button>
                    )}
                    {onMarkVerdict && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs text-green-700 hover:text-green-800"
                        onClick={() => {
                          setVerdictChoice('accepte');
                          setVerdictMontant('');
                          setShowVerdictDialog(true);
                        }}
                      >
                        <Gavel className="h-3 w-3 mr-1" />
                        Verdict rendu
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bouton Régénérer */}
          {onRegenerate && !package_.sent_at && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isRegenerating}
                >
                  {isRegenerating ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4 mr-1" />
                  )}
                  Régénérer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Régénérer ce dossier ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Le package actuel sera supprimé et un nouveau dossier sera généré avec les données existantes. Cette action est utile pour corriger un dossier habitation généré avec le mauvais format.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleRegenerate}>
                    Régénérer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {/* Bouton Archiver */}
          {onArchive && !package_.sent_at && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleArchive}
              disabled={isArchiving}
            >
              {isArchiving ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Archive className="h-4 w-4 mr-1" />
              )}
              Archiver
            </Button>
          )}

          {/* Bouton Supprimer avec confirmation */}
          {onDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-1" />
                  )}
                  Supprimer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer ce dossier ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action est irréversible. Le package, les données propriétaire et le dossier seront définitivement supprimés.
                    {dossierAddress && <><br /><strong>{dossierAddress}</strong></>}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Supprimer définitivement
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {/* Modal Verdict rendu */}
        {onMarkVerdict && relanceInfo && (
          <Dialog open={showVerdictDialog} onOpenChange={setShowVerdictDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Marquer un verdict rendu</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <p className="text-sm text-muted-foreground">
                  Enregistre la décision du SIP et <strong>arrête les relances automatiques</strong> pour cette réclamation.
                </p>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Type de verdict</p>
                  <div className="grid grid-cols-1 gap-2">
                    {(Object.keys(verdictConfig) as VerdictType[]).map((key) => (
                      <Button
                        key={key}
                        type="button"
                        variant={verdictChoice === key ? 'default' : 'outline'}
                        size="sm"
                        className="justify-start"
                        onClick={() => setVerdictChoice(key)}
                      >
                        {key === 'rejete'
                          ? <XCircle className="h-4 w-4 mr-2" />
                          : <Check className="h-4 w-4 mr-2" />}
                        {verdictConfig[key].label}
                      </Button>
                    ))}
                  </div>
                </div>
                {verdictChoice !== 'rejete' && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Montant du dégrèvement (€)</p>
                    <Input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      value={verdictMontant}
                      onChange={(e) => setVerdictMontant(e.target.value)}
                      placeholder="Ex : 245"
                    />
                    <p className="text-xs text-muted-foreground">
                      Optionnel — alimente le reporting et le calcul de commission.
                    </p>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setShowVerdictDialog(false)} disabled={isSavingVerdict}>
                  Annuler
                </Button>
                <Button onClick={handleConfirmVerdict} disabled={isSavingVerdict}>
                  {isSavingVerdict ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Gavel className="h-4 w-4 mr-2" />}
                  Confirmer le verdict
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Modal de rejet */}
        <RejectPackageModal
          isOpen={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          onConfirm={handleReject}
          packageAddress={dossierAddress}
          ownerName={ownerName}
        />

        {/* Modal d'aperçu complet */}
        <DossierPreviewModal
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          dossier={dossierComplete || null}
          owner={ownerComplete || null}
          calculDetails={calculDetails || null}
          packageData={{
            taxe_actuelle: package_.taxe_actuelle,
            taxe_estimee: package_.taxe_estimee,
            ecart_estime: package_.ecart_estime,
            pourcentage_ecart: package_.pourcentage_ecart,
            nombre_photos: package_.nombre_photos,
            dossier_complet_pdf_path: package_.dossier_complet_pdf_path
          }}
        />
      </CardContent>
    </Card>
  );
};
