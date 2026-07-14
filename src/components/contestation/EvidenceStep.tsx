import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Camera, AlertTriangle, ArrowRight, ShieldAlert } from "lucide-react";
import { loadGoogleMaps } from "@/lib/googleMapsLoader";
import { PropertyPhotoFolder } from "@/components/PropertyPhotoFolder";
import { uploadPropertyPhoto, getPropertyPhotos, dataURLtoBlob } from "@/lib/propertyPhotoService";
import { toast } from "sonner";

interface EvidenceStepProps {
  onNext: () => void;
  onPrevious: () => void;
  dossierId: string;
  dossier: any;
}

interface Photo {
  id: number | string;
  url: string;
  angle: number | null;
  pitch?: number | null;
  type: 'streetview' | 'satellite' | 'personal' | 'document';
  name?: string;
  filename?: string;
  address?: string;
  timestamp?: string;
  caption?: string;
  storagePath?: string;
  synced?: boolean;
  syncing?: boolean;
}

export function EvidenceStep({ onNext, onPrevious, dossierId, dossier }: EvidenceStepProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [coordinates, setCoordinates] = useState<[number, number] | null>(null);
  const [geocoding, setGeocoding] = useState(true);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [mapsApiKey, setMapsApiKey] = useState<string | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(true);

  const address = [dossier?.address, dossier?.postal_code, dossier?.city]
    .filter(Boolean)
    .join(", ");

  // Detect if coefficients were contested
  const hasCoefficientsAnomaly = (() => {
    const rvl = dossier?.annexe_surfaces?.rvl_result;
    if (!rvl) return false;
    const correctif = rvl.correctif_ensemble;
    if (!correctif) return false;
    return (correctif.entretien && correctif.entretien < 1.0) ||
           (correctif.situation_generale && correctif.situation_generale < 0) ||
           (correctif.situation_particuliere && correctif.situation_particuliere < 0);
  })();

  // Load existing photos from database on mount
  useEffect(() => {
    const loadExistingPhotos = async () => {
      try {
        const existingPhotos = await getPropertyPhotos(dossierId);
        if (existingPhotos.length > 0) {
          const mapped: Photo[] = existingPhotos.map(p => ({
            id: p.id,
            url: p.url,
            angle: p.angle ?? null,
            pitch: p.pitch ?? null,
            type: p.type,
            caption: p.caption,
            storagePath: p.storagePath,
            filename: p.filename,
            timestamp: p.uploadedAt ? new Date(p.uploadedAt).toLocaleString() : undefined,
            synced: true,
            syncing: false,
          }));
          setPhotos(mapped);
        }
      } catch (err) {
        console.error("Error loading existing photos:", err);
      } finally {
        setLoadingExisting(false);
      }
    };
    loadExistingPhotos();
  }, [dossierId]);

  // Load Google Maps API key + geocode address server-side
  useEffect(() => {
    const init = async () => {
      try {
        if (!address) {
          setGeocodeError("Aucune adresse disponible dans le dossier");
          setGeocoding(false);
          return;
        }

        // Step 1: Server-side geocoding (no referrer restriction)
        const { data: geocodeData, error: geocodeError } = await supabase.functions.invoke('geocode-address', {
          body: { address }
        });

        if (geocodeError) {
          console.error('[EvidenceStep] geocode-address error:', geocodeError);
          setGeocodeError("Erreur lors de la localisation de votre bien");
          setGeocoding(false);
          return;
        }

        if (geocodeData?.status === 'OK' && geocodeData.results?.[0]) {
          const loc = geocodeData.results[0].geometry.location;
          setCoordinates([loc.lng, loc.lat]);
          console.log('[EvidenceStep] Geocoded server-side:', loc);
        } else {
          console.warn('[EvidenceStep] Geocoding failed:', geocodeData?.status);
          setGeocodeError(`Impossible de localiser cette adresse (${geocodeData?.status || 'UNKNOWN'})`);
          setGeocoding(false);
          return;
        }

        // Step 2: Load Maps SDK for Street View panorama
        const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) =>
          setTimeout(() => resolve({ data: null, error: new Error('Timeout') }), 10000)
        );

        const result = await Promise.race([
          supabase.functions.invoke('get-maps-key'),
          timeoutPromise
        ]);

        const apiKey = result.data?.GOOGLE_MAPS_API_KEY;
        if (apiKey) {
          setMapsApiKey(apiKey);
          await loadGoogleMaps(apiKey);
          setMapsLoaded(true);
        } else {
          console.warn('[EvidenceStep] Maps SDK not available, Street View panorama disabled');
        }

        setGeocoding(false);
      } catch (err) {
        console.error("Erreur initialisation:", err);
        setGeocodeError("Erreur lors du chargement");
        setGeocoding(false);
      }
    };

    init();
  }, [address]);

  // Handle photos change from PropertyPhotoFolder (street view + personal uploads)
  const handlePhotosChange = async (newPhotos: Photo[]) => {
    const addedPhotos = newPhotos.filter(
      np => !np.synced && !np.syncing && !photos.find(ep => ep.id === np.id)
    );

    setPhotos(newPhotos);

    for (const photo of addedPhotos) {
      if (!photo.url) continue;

      setPhotos(prev => prev.map(p =>
        p.id === photo.id ? { ...p, syncing: true } : p
      ));

      try {
        let file: File | Blob;
        if (photo.url.startsWith('data:')) {
          file = dataURLtoBlob(photo.url);
        } else {
          const resp = await fetch(photo.url);
          file = await resp.blob();
        }

        const isStreetView = photo.type === 'streetview';
        const isDocument = photo.type === 'document';
        const result = await uploadPropertyPhoto({
          dossierId,
          file,
          type: photo.type,
          caption: isStreetView ? `Vue Street View ${photo.angle}°` : isDocument ? (photo.filename || 'Document PDF') : (photo.caption || 'Photo personnelle'),
          angle: photo.angle,
          pitch: photo.pitch,
          filename: isStreetView ? `streetview_${photo.angle}deg.jpg` : (photo.filename || `photo_${Date.now()}.${isDocument ? 'pdf' : 'jpg'}`),
        });

        if (result) {
          setPhotos(prev => prev.map(p =>
            p.id === photo.id
              ? { ...p, id: result.id, url: result.url, storagePath: result.storagePath, synced: true, syncing: false }
              : p
          ));
          if (isStreetView) toast.success("Photo Street View sauvegardée");
        } else {
          setPhotos(prev => prev.map(p =>
            p.id === photo.id ? { ...p, syncing: false } : p
          ));
          toast.error("Erreur lors de la sauvegarde de la photo");
        }
      } catch (err) {
        console.error(`Error uploading ${photo.type} photo:`, err);
        setPhotos(prev => prev.map(p =>
          p.id === photo.id ? { ...p, syncing: false } : p
        ));
        toast.error("Erreur lors de la sauvegarde de la photo");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Pedagogical alert */}
      <Alert className="border-primary/30 bg-primary/5">
        <ShieldAlert className="h-5 w-5 text-primary" />
        <AlertTitle className="text-lg font-semibold">
          Renforcez votre dossier avec des preuves visuelles
        </AlertTitle>
        <AlertDescription className="mt-2 space-y-2">
          <p className="text-sm text-muted-foreground">
            L'administration fiscale évalue votre bien sur la base de critères physiques 
            (état, équipements, surface). Des photos montrant l'état réel de votre logement 
            peuvent faire la différence entre un refus et un reclassement favorable.
          </p>
          {hasCoefficientsAnomaly && (
            <div className="mt-3 p-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-md">
              <p className="text-sm font-medium text-orange-800 dark:text-orange-300 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                Vous avez indiqué que l'état de votre bien ne correspond pas à sa classification. 
                Les photos sont d'autant plus importantes pour appuyer votre demande de reclassement.
              </p>
            </div>
          )}
        </AlertDescription>
      </Alert>

      {/* Tabs: Street View + Upload */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Camera className="w-5 h-5" />
            Photos et documents justificatifs
          </CardTitle>
          <CardDescription>
            Photos du bien, DPE, diagnostics — cette étape est optionnelle mais fortement recommandée
          </CardDescription>
        </CardHeader>
        <CardContent>
          {geocoding || loadingExisting ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-3" />
              <p className="text-sm">
                {loadingExisting ? "Chargement des photos existantes..." : "Localisation de votre bien..."}
              </p>
            </div>
          ) : (
            <>
              {geocodeError && (
                <Alert variant="destructive" className="mb-4 border-orange-300 bg-orange-50 dark:bg-orange-950/20 text-orange-800 dark:text-orange-200 [&>svg]:text-orange-600">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Street View non disponible</AlertTitle>
                  <AlertDescription>
                    {geocodeError}. Vous pouvez toujours ajouter vos propres photos ci-dessous.
                  </AlertDescription>
                </Alert>
              )}
              <PropertyPhotoFolder
              photos={photos}
              onPhotosChange={handlePhotosChange}
              showGuidance={true}
              coordinates={coordinates}
              address={address}
              mapsApiKeyProp={mapsApiKey}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Photo count summary */}
      {photos.length > 0 && (
        <div className="text-sm text-muted-foreground text-center">
          ✅ {photos.length} photo(s) ajoutée(s) à votre dossier
          {photos.filter(p => p.synced).length > 0 && (
            <span className="ml-1">
              ({photos.filter(p => p.synced).length} sauvegardée(s))
            </span>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-4">
        <Button variant="outline" onClick={onPrevious} className="flex-1">
          Précédent
        </Button>
        <Button onClick={async () => {
          // Update dossier status to track progress
          try {
            await supabase
              .from('dossiers_taxe_fonciere')
              .update({ status: 'evidence_submitted' })
              .eq('id', dossierId);
          } catch (err) {
            console.error('Error updating status:', err);
          }
          onNext();
        }} className="flex-1">
          {photos.length > 0 ? "Continuer vers le mandat" : "Passer cette étape"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
