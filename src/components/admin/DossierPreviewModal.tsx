import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  User,
  Home,
  Droplets,
  Zap,
  Flame,
  Bath,
  ShowerHead,
  Square,
  Calculator,
  FileText,
  Image,
  ExternalLink,
  Check,
  X,
  Thermometer,
  Trash2,
  ArrowRight,
  Calendar,
  MapPin,
  Phone,
  CreditCard,
  PenLine,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Composant galerie photos
const PhotoGallery: React.FC<{ dossierId: string }> = ({ dossierId }) => {
  const [photos, setPhotos] = useState<{ name: string; url: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  useEffect(() => {
    loadPhotos();
  }, [dossierId]);

  const loadPhotos = async () => {
    try {
      const { data: docs, error } = await supabase
        .from('property_documents')
        .select('file_path, file_name')
        .eq('property_id', dossierId)
        .in('document_type', ['photo', 'streetview', 'satellite', 'property_photo']);

      if (error || !docs || docs.length === 0) {
        setPhotos([]);
        setLoading(false);
        return;
      }

      const urls = await Promise.all(
        docs.map(async (doc) => {
          const { data } = await supabase.storage
            .from('property-documents')
            .createSignedUrl(doc.file_path, 3600);
          return { name: doc.file_name, url: data?.signedUrl || '' };
        })
      );

      setPhotos(urls.filter(u => u.url));
    } catch (e) {
      console.error('Error loading photos:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-3">
        <Loader2 className="h-4 w-4 animate-spin" />
        Chargement des photos...
      </div>
    );
  }

  if (photos.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
        <span className="text-sm text-amber-800 dark:text-amber-200 font-medium">
          Aucune photo — dossier fragile
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{photos.length} photo(s)</p>
      <div className="grid grid-cols-4 gap-2">
        {photos.map((photo) => (
          <button
            key={photo.name}
            onClick={() => setSelectedPhoto(photo.url)}
            className="aspect-square rounded-lg overflow-hidden border hover:ring-2 hover:ring-primary transition-all"
          >
            <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      {/* Lightbox */}
      {selectedPhoto && (
        <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
          <DialogContent className="max-w-3xl p-2">
            <img src={selectedPhoto} alt="Photo agrandie" className="w-full h-auto rounded-lg" />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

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

interface CalculDetails {
  vlc_1970?: number;
  vlb_1970?: number;
  rvl_actualisee?: number;
  surface_ponderee?: number;
  surface_ponderee_totale?: number;
  coefficient_actualisation?: number;
  coefficient_revalorisation?: number;
  correctif_ensemble?: number;
  taux_imposition?: {
    commune?: number;
    intercommunalite?: number;
    tsr?: number;
    gemapi?: number;
  };
  base_imposable?: number;
  taxe_fonciere_estimee?: number;
}

interface DossierPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  dossier: DossierComplete | null;
  owner: OwnerComplete | null;
  calculDetails: CalculDetails | null;
  packageData: {
    taxe_actuelle: number | null;
    taxe_estimee: number | null;
    ecart_estime: number | null;
    pourcentage_ecart: number | null;
    nombre_photos: number;
    dossier_complet_pdf_path: string | null;
  } | null;
}

const formatCurrency = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);
};

const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('fr-FR');
};

const formatPercent = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  return `${value.toFixed(2)}%`;
};

const BooleanBadge: React.FC<{ value: boolean | null | undefined; label: string }> = ({ value, label }) => (
  <span className="inline-flex items-center gap-1 text-sm">
    {value ? (
      <Check className="h-3.5 w-3.5 text-green-600" />
    ) : (
      <X className="h-3.5 w-3.5 text-muted-foreground" />
    )}
    <span className={value ? 'text-foreground' : 'text-muted-foreground'}>{label}</span>
  </span>
);

const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ 
  title, 
  icon, 
  children 
}) => (
  <div className="rounded-lg border bg-card p-4">
    <div className="flex items-center gap-2 mb-3">
      <span className="text-primary">{icon}</span>
      <h3 className="font-semibold text-sm">{title}</h3>
    </div>
    {children}
  </div>
);

export const DossierPreviewModal: React.FC<DossierPreviewModalProps> = ({
  isOpen,
  onClose,
  dossier,
  owner,
  calculDetails,
  packageData
}) => {
  const handleDownloadPdf = async () => {
    if (!packageData?.dossier_complet_pdf_path) {
      toast.error("Aucun PDF disponible");
      return;
    }
    
    try {
      // Télécharger le fichier directement
      const { data, error } = await supabase.storage
        .from('property-documents')
        .download(packageData.dossier_complet_pdf_path);

      if (error || !data) {
        console.error('Download error:', error);
        toast.error("Impossible de télécharger le PDF");
        return;
      }

      // Créer un Blob URL et déclencher un téléchargement direct
      // Cela contourne le blocage Edge sur window.open() avec blob URLs
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dossier-${dossier?.id || 'reclamation'}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success("PDF téléchargé avec succès");
    } catch (error) {
      console.error('PDF download error:', error);
      toast.error("Erreur lors du téléchargement");
    }
  };

  // Extraire les données du formulaire depuis annexe_surfaces
  const formData = dossier?.annexe_surfaces?.formData || {};
  const rvlResult = dossier?.annexe_surfaces?.rvl_result || calculDetails || {};

  // Extraire les données DPE
  const dpeData = dossier?.dpe_extracted_data;

  if (!dossier) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Aperçu Complet du Dossier
          </DialogTitle>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {dossier.address}, {dossier.postal_code} {dossier.city}
          </div>
        </DialogHeader>

        <ScrollArea className="h-[calc(90vh-180px)]">
          <div className="p-6 space-y-6">
            {/* Row 1: Réclamant + Bien immobilier */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Section 1: Réclamant */}
              <SectionCard title="Réclamant" icon={<User className="h-4 w-4" />}>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Nom complet</span>
                    <span className="font-medium">
                      {owner ? `${owner.civilite} ${owner.prenom || ''} ${owner.nom || ''}`.trim() : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date de naissance</span>
                    <span>{owner ? formatDate(owner.date_naissance) : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">N° fiscal</span>
                    <span className="font-mono text-xs">{owner?.numero_fiscal || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Statut propriété</span>
                    <span>{owner?.statut_propriete || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Année acquisition</span>
                    <span>{owner?.annee_acquisition || '-'}</span>
                  </div>
                  {owner?.telephone && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Téléphone</span>
                      <span>{owner.telephone}</span>
                    </div>
                  )}
                  <Separator className="my-2" />
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Mandat</span>
                    {owner?.mandate_signed_at ? (
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <PenLine className="h-3 w-3 mr-1" />
                        Signé le {formatDate(owner.mandate_signed_at)}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-amber-600 border-amber-600">En attente</Badge>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* Section 2: Bien Immobilier */}
              <SectionCard title="Bien Immobilier" icon={<Home className="h-4 w-4" />}>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type de bien</span>
                    <Badge variant="secondary">{dossier.property_type}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Surface habitable</span>
                    <span className="font-medium">{dossier.living_area || formData.surface_principale || '-'} m²</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Catégorie cadastrale</span>
                    <span>{formData.categorie ? `Cat. ${formData.categorie}` : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Surface pondérée totale</span>
                    <span className="font-medium text-primary">
                      {rvlResult.surface_ponderee_totale?.toFixed(2) || rvlResult.surface_ponderee?.toFixed(2) || '-'} m²
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Caractère architectural</span>
                    <span>{dossier.caractere_architectural || formData.caractere_architectural || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">État d'entretien</span>
                    <span>{dossier.etat_entretien || formData.etat_entretien || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Situation particulière</span>
                    <span>{dossier.situation_particuliere || formData.situation_particuliere || '-'}</span>
                  </div>
                </div>
              </SectionCard>
            </div>

            {/* Section 3: Équipements & Confort */}
            <SectionCard title="Équipements & Confort" icon={<Droplets className="h-4 w-4" />}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <BooleanBadge value={dossier.has_water} label="Eau courante" />
                <BooleanBadge value={dossier.has_electricity} label="Électricité" />
                <BooleanBadge value={dossier.has_gas} label="Gaz" />
                <BooleanBadge value={dossier.has_sewer} label="Tout-à-l'égout" />
                <BooleanBadge value={dossier.has_garbage_chute} label="Vide-ordures" />
                <BooleanBadge value={dossier.has_heated_rooms} label="Chauffage central" />
                <BooleanBadge value={dossier.has_jardin} label="Jardin" />
              </div>
              <Separator className="my-3" />
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Bath className="h-4 w-4 text-muted-foreground" />
                  <span>{dossier.baignoires || 0} baignoire(s)</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShowerHead className="h-4 w-4 text-muted-foreground" />
                  <span>{dossier.has_shower ? '1+ douche(s)' : '0 douche'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Square className="h-4 w-4 text-muted-foreground" />
                  <span>{dossier.toilets || 0} WC</span>
                </div>
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-muted-foreground" />
                  <span>{dossier.has_sink ? '1+ lavabo(s)' : '0 lavabo'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4 text-muted-foreground" />
                  <span>{formData.pieces_chauffees || '-'} pièces chauffées</span>
                </div>
              </div>
            </SectionCard>

            {/* Row 2: Annexes + Calcul VLC/RVL */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Section 4: Surfaces Annexes */}
              <SectionCard title="Surfaces Annexes" icon={<Square className="h-4 w-4" />}>
                <div className="space-y-2 text-sm">
                  {formData.garages_attenants > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Garages attenants</span>
                      <span>{formData.garages_attenants} m²</span>
                    </div>
                  )}
                  {formData.garages_non_attenants > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Garages non attenants</span>
                      <span>{formData.garages_non_attenants} m²</span>
                    </div>
                  )}
                  {formData.caves > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Caves</span>
                      <span>{formData.caves} m²</span>
                    </div>
                  )}
                  {formData.greniers > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Greniers</span>
                      <span>{formData.greniers} m²</span>
                    </div>
                  )}
                  {formData.terrasses > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Terrasses</span>
                      <span>{formData.terrasses} m²</span>
                    </div>
                  )}
                  {formData.balcons > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Balcons</span>
                      <span>{formData.balcons} m²</span>
                    </div>
                  )}
                  {formData.piscine_surface > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Piscine</span>
                      <span>{formData.piscine_surface} m²</span>
                    </div>
                  )}
                  {formData.jardin > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Jardin</span>
                      <span>{formData.jardin} m²</span>
                    </div>
                  )}
                  {!formData.garages_attenants && !formData.caves && !formData.greniers && 
                   !formData.terrasses && !formData.balcons && !formData.piscine_surface && (
                    <p className="text-muted-foreground italic">Aucune annexe déclarée</p>
                  )}
                </div>
              </SectionCard>

              {/* Section 5: Calcul Valeur Locative Cadastrale / RVL */}
              <SectionCard title="Calcul Valeur Locative Cadastrale / RVL" icon={<Calculator className="h-4 w-4" />}>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Valeur Locative Cadastrale 1970</span>
                    <span className="font-medium">{formatCurrency(rvlResult.vlc_1970)}</span>
                  </div>
                  {rvlResult.vlb_1970 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">VLB 1970</span>
                      <span>{formatCurrency(rvlResult.vlb_1970)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Correctif d'ensemble</span>
                    <span>{rvlResult.correctif_ensemble?.toFixed(2) || '1.00'}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Coef. actualisation</span>
                    <span>{rvlResult.coefficient_actualisation || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Coef. revalorisation</span>
                    <span>{rvlResult.coefficient_revalorisation || '-'}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">RVL actualisée</span>
                    <span className="font-medium text-primary">{formatCurrency(rvlResult.rvl_actualisee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base imposable (50%)</span>
                    <span>{formatCurrency(rvlResult.base_imposable)}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Taxe foncière estimée</span>
                    <span className="text-green-600">{formatCurrency(rvlResult.taxe_fonciere_estimee)}</span>
                  </div>
                </div>
              </SectionCard>
            </div>

            {/* Section 6: Taux d'imposition */}
            {rvlResult.taux_imposition && (
              <SectionCard title="Taux d'Imposition" icon={<CreditCard className="h-4 w-4" />}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <p className="text-muted-foreground text-xs">Commune</p>
                    <p className="font-semibold">{formatPercent(rvlResult.taux_imposition.commune)}</p>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <p className="text-muted-foreground text-xs">Intercommunalité</p>
                    <p className="font-semibold">{formatPercent(rvlResult.taux_imposition.intercommunalite)}</p>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <p className="text-muted-foreground text-xs">TSR</p>
                    <p className="font-semibold">{formatPercent(rvlResult.taux_imposition.tsr)}</p>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <p className="text-muted-foreground text-xs">GEMAPI</p>
                    <p className="font-semibold">{formatPercent(rvlResult.taux_imposition.gemapi)}</p>
                  </div>
                </div>
              </SectionCard>
            )}

            {/* Section 7: Comparaison Fiscale */}
            <SectionCard title="Écart Fiscal" icon={<ArrowRight className="h-4 w-4" />}>
              <div className="flex items-center justify-between gap-4 p-4 bg-muted/30 rounded-lg">
                <div className="text-center flex-1">
                  <p className="text-xs text-muted-foreground mb-1">Taxe actuelle</p>
                  <p className="text-xl font-bold">{formatCurrency(packageData?.taxe_actuelle || dossier.current_tax_amount)}</p>
                </div>
                <ArrowRight className="h-6 w-6 text-muted-foreground shrink-0" />
                <div className="text-center flex-1">
                  <p className="text-xs text-muted-foreground mb-1">Taxe estimée</p>
                  <p className="text-xl font-bold text-green-600">{formatCurrency(packageData?.taxe_estimee)}</p>
                </div>
                <span className="text-2xl font-bold text-muted-foreground">=</span>
                <div className="text-center flex-1">
                  <p className="text-xs text-muted-foreground mb-1">Économie potentielle</p>
                  <p className="text-xl font-bold text-primary">{formatCurrency(packageData?.ecart_estime)}</p>
                  {packageData?.pourcentage_ecart && (
                    <Badge variant="outline" className="mt-1">
                      {packageData.pourcentage_ecart.toFixed(0)}% d'écart
                    </Badge>
                  )}
                </div>
              </div>
            </SectionCard>

            {/* Section 8: DPE */}
            {(dossier.has_dpe || dpeData) && (
              <SectionCard title="Diagnostic de Performance Énergétique (DPE)" icon={<Thermometer className="h-4 w-4" />}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  {dpeData?.etiquette_energie && (
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-muted-foreground text-xs">Étiquette énergie</p>
                      <p className="text-2xl font-bold">{dpeData.etiquette_energie}</p>
                    </div>
                  )}
                  {dpeData?.etiquette_ges && (
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-muted-foreground text-xs">Étiquette GES</p>
                      <p className="text-2xl font-bold">{dpeData.etiquette_ges}</p>
                    </div>
                  )}
                  {dpeData?.annee_construction && (
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-muted-foreground text-xs">Année construction</p>
                      <p className="text-xl font-semibold">{dpeData.annee_construction}</p>
                    </div>
                  )}
                  {dpeData?.surface_habitable && (
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-muted-foreground text-xs">Surface DPE</p>
                      <p className="text-xl font-semibold">{dpeData.surface_habitable} m²</p>
                    </div>
                  )}
                </div>
              </SectionCard>
            )}

            {/* Section 9: Pièces jointes avec galerie photos */}
            <SectionCard title="Pièces Jointes" icon={<Image className="h-4 w-4" />}>
              <PhotoGallery dossierId={dossier.id} />
              <Separator className="my-3" />
              <div className="flex items-center justify-between">
                <p className="text-sm">
                  <span className="text-muted-foreground">DPE : </span>
                  <span className="font-medium">{dossier.has_dpe ? 'Disponible' : 'Non disponible'}</span>
                </p>
                {packageData?.dossier_complet_pdf_path && (
                  <Button variant="outline" onClick={handleDownloadPdf}>
                    <FileText className="h-4 w-4 mr-2" />
                    Télécharger le PDF
                  </Button>
                )}
              </div>
            </SectionCard>
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t px-6 py-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
