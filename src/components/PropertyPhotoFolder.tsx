import { useState, useRef, useEffect } from 'react';
import { loadGoogleMaps } from '@/lib/googleMapsLoader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Folder, Images, CloudUpload, Trash2, Download, X, AlertTriangle,
  Camera, Home, Droplets, Wind, CheckCircle2, CloudOff, Loader2,
  MapPin, FileText
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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

interface PropertyPhotoFolderProps {
  photos: Photo[];
  onPhotosChange: (photos: Photo[]) => void;
  showGuidance?: boolean;
  coordinates?: [number, number] | null; // [longitude, latitude]
  address?: string;
  mapsApiKeyProp?: string | null;
}

// Composant pour afficher une photo avec gestion d'erreur
const PhotoItem = ({ photo, onRemove }: { photo: Photo; onRemove: () => void }) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const getPhotoLabel = () => {
    if (photo.caption) return photo.caption;
    if (photo.type === 'streetview') {
      const pitchLabel = photo.pitch !== undefined && photo.pitch !== null 
        ? ` / ${photo.pitch > 0 ? '+' : ''}${photo.pitch}°` 
        : '';
      return `Vue ${photo.angle}°${pitchLabel}`;
    }
    if (photo.type === 'satellite') return 'Vue aérienne';
    if (photo.type === 'document') return photo.filename || 'Document PDF';
    return 'Photo personnelle';
  };

  const getSyncStatus = () => {
    if (photo.syncing) {
      return (
        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800">
          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
          Sync...
        </Badge>
      );
    }
    if (photo.synced) {
      return (
        <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-800">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Sauvegardé
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800">
        <CloudOff className="h-3 w-3 mr-1" />
        Local
      </Badge>
    );
  };

  return (
    <div className="photo-item">
      {photo.type === 'document' ? (
        <div className="w-full h-48 bg-red-50 dark:bg-red-950/20 flex flex-col items-center justify-center gap-2 border-b border-border">
          <FileText className="h-12 w-12 text-red-500" />
          <span className="text-xs text-center px-3 text-muted-foreground font-medium truncate max-w-full px-4">
            {photo.filename || 'Document PDF'}
          </span>
        </div>
      ) : imageError ? (
        <div className="w-full h-48 bg-destructive/10 flex flex-col items-center justify-center text-destructive">
          <AlertTriangle className="h-6 w-6 mb-1" />
          <span className="text-xs text-center px-2">Image non disponible</span>
          <span className="text-[10px] text-center px-2 mt-1 text-muted-foreground">
            Réessayez ou ajoutez une photo personnelle
          </span>
        </div>
      ) : (
        <>
          {isLoading && (
            <div className="w-full h-48 bg-muted animate-pulse flex items-center justify-center">
              <span className="text-xs text-muted-foreground">Chargement...</span>
            </div>
          )}
          <img
            src={photo.url}
            alt={getPhotoLabel()}
            className={`w-full h-48 object-cover ${isLoading ? 'hidden' : ''}`}
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setImageError(true);
            }}
          />
        </>
      )}
      <div className="p-3 bg-card">
        <div className="font-medium text-sm text-primary flex items-center justify-between gap-2">
          <span className="truncate">{getPhotoLabel()}</span>
          <div className="flex items-center gap-1">
            {getSyncStatus()}
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
              onClick={onRemove}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          {photo.timestamp}
        </div>
      </div>
      <Button
        size="sm"
        variant="destructive"
        className="absolute top-2 right-2 h-6 w-6 p-0 remove-btn"
        onClick={onRemove}
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  );
};

// Section de guidance pour les utilisateurs
const PhotoGuidance = () => {
  const tips = [
    {
      icon: Home,
      title: "Façade & extérieur",
      description: "Fissures, crépi abîmé, peinture écaillée"
    },
    {
      icon: Droplets,
      title: "Humidité & dégâts",
      description: "Traces d'eau, moisissures, infiltrations"
    },
    {
      icon: Wind,
      title: "Fenêtres & ouvertures",
      description: "Simple vitrage, menuiseries anciennes"
    },
    {
      icon: Camera,
      title: "Espaces non habitables",
      description: "Combles bruts, caves humides, greniers"
    }
  ];

  return (
    <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
      <div className="flex items-start gap-3 mb-4">
        <div className="p-2 bg-primary/10 rounded-full">
          <Camera className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-primary">Pourquoi ajouter vos photos ?</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Les photos montrant l'état réel de votre bien renforcent votre dossier 
            de réclamation auprès des services fiscaux.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {tips.map((tip, idx) => {
          const Icon = tip.icon;
          return (
            <div key={idx} className="flex items-start gap-2 text-sm">
              <div className="p-1.5 bg-background rounded-md">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{tip.title}</p>
                <p className="text-xs text-muted-foreground">{tip.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-primary/10">
        <p className="text-xs text-muted-foreground flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
          <span>
            Ces photos prouvent que l'état réel du bien ne correspond pas à la 
            catégorie cadastrale déclarée, justifiant une réévaluation de votre taxe.
          </span>
        </p>
      </div>
    </div>
  );
};

export const PropertyPhotoFolder = ({ 
  photos, 
  onPhotosChange,
  showGuidance = true,
  coordinates = null,
  address = '',
  mapsApiKeyProp = null
}: PropertyPhotoFolderProps) => {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const panoramaContainerRef = useRef<HTMLDivElement>(null);
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const [mapsApiKey, setMapsApiKey] = useState<string | null>(null);
  const [currentPov, setCurrentPov] = useState<{ heading: number; pitch: number }>({ heading: 0, pitch: 0 });
  const [streetViewError, setStreetViewError] = useState<string | null>(null);
  const [panoramaReady, setPanoramaReady] = useState(false);

  // Fetch Google Maps API key (skip if provided via prop)
  useEffect(() => {
    if (mapsApiKeyProp) {
      setMapsApiKey(mapsApiKeyProp);
      return;
    }
    const fetchApiKey = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-maps-key');
        if (error) throw error;
        if (data?.GOOGLE_MAPS_API_KEY) {
          setMapsApiKey(data.GOOGLE_MAPS_API_KEY);
        }
      } catch (err) {
        console.error('Failed to fetch Maps API key:', err);
      }
    };
    fetchApiKey();
  }, [mapsApiKeyProp]);

  // Initialize interactive Street View panorama
  useEffect(() => {
    if (!coordinates || !mapsApiKey || !panoramaContainerRef.current) return;

    let panorama: google.maps.StreetViewPanorama | null = null;

    loadGoogleMaps(mapsApiKey).then(() => {
      if (!panoramaContainerRef.current) return;

      panorama = new google.maps.StreetViewPanorama(panoramaContainerRef.current, {
        position: { lat: coordinates[1], lng: coordinates[0] },
        pov: { heading: 0, pitch: 0 },
        zoom: 1,
        addressControl: false,
        linksControl: true,
        panControl: true,
        zoomControl: true,
        fullscreenControl: false,
        motionTracking: false,
        motionTrackingControl: false,
      });

      panoramaRef.current = panorama;

      panorama.addListener('pov_changed', () => {
        const pov = panorama!.getPov();
        setCurrentPov({
          heading: Math.round(pov.heading),
          pitch: Math.round(pov.pitch),
        });
      });

      panorama.addListener('status_changed', () => {
        const status = panorama!.getStatus();
        if (status === google.maps.StreetViewStatus.OK) {
          setPanoramaReady(true);
          setStreetViewError(null);
        } else {
          setPanoramaReady(false);
          setStreetViewError('Aucune image Street View disponible pour cette adresse');
        }
      });
    }).catch(() => {
      setStreetViewError('Impossible de charger Google Street View');
    });

    return () => {
      panoramaRef.current = null;
      setPanoramaReady(false);
    };
  }, [coordinates, mapsApiKey]);

  // Capture the current panorama view as a static image (via server-side proxy)
  const captureCurrentView = async () => {
    if (!panoramaRef.current || !coordinates) return;

    const pov = panoramaRef.current.getPov();
    const heading = Math.round(pov.heading);
    const pitch = Math.round(pov.pitch);

    // Use the current panorama position (after user navigation), not the original coordinates
    const position = panoramaRef.current.getPosition();
    const lat = position?.lat() ?? coordinates[1];
    const lng = position?.lng() ?? coordinates[0];

    try {
      const { data, error } = await supabase.functions.invoke('get-streetview-url', {
        body: { lat, lng, heading, pitch, fov: 90 },
      });

      if (error) throw error;

      const imageUrl: string = data?.imageUrl ?? '';

      if (!imageUrl) {
        console.error('No image data received from proxy');
        return;
      }

      const photo: Photo = {
        id: Date.now() + Math.random(),
        type: 'streetview',
        url: imageUrl,
        angle: heading,
        pitch: pitch,
        address: address,
        timestamp: new Date().toLocaleString(),
        caption: `Vue ${heading}° / ${pitch > 0 ? '+' : ''}${pitch}°`,
        synced: false,
        syncing: false,
      };

      onPhotosChange([...photos, photo]);
    } catch (err) {
      console.error('Error capturing Street View:', err);
    }
  };

  const removePhoto = (photoId: number | string) => {
    onPhotosChange(photos.filter(p => p.id !== photoId));
  };

  const clearFolder = () => {
    if (photos.length === 0) return;
    if (confirm('Êtes-vous sûr de vouloir vider le dossier ?')) {
      onPhotosChange([]);
    }
  };

  const downloadFolder = async () => {
    if (photos.length === 0) {
      alert('Le dossier est vide.');
      return;
    }
    
    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];
      try {
        const response = await fetch(photo.url);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = photo.type === 'streetview' 
          ? `streetview_${photo.angle}deg_${i+1}.jpg`
          : photo.type === 'satellite'
            ? `satellite_${i+1}.jpg`
            : `photo_personnelle_${i+1}.jpg`;
        a.click();
        URL.revokeObjectURL(url);
        
        if (i < photos.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      } catch (error) {
        console.error('Erreur téléchargement:', error);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) {
      alert('Veuillez sélectionner uniquement des fichiers image.');
      return;
    }
    
    processUploadedFiles(files);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    processUploadedFiles(files);
  };

  const processUploadedFiles = (files: File[]) => {
    if (files.length === 0) return;
    
    const maxSize = 10 * 1024 * 1024; // 10MB
    const validFiles = files.filter(file => {
      if (file.size > maxSize) {
        alert(`Le fichier "${file.name}" est trop volumineux (max 10MB).`);
        return false;
      }
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        alert(`Le fichier "${file.name}" n'est pas un format accepté (image ou PDF).`);
        return false;
      }
      return true;
    });
    
    if (validFiles.length === 0) return;
    
    let processedCount = 0;
    const newPhotos: Photo[] = [];
    
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const isPdf = file.type === 'application/pdf';
        const photo: Photo = {
          id: Date.now() + Math.random(),
          type: isPdf ? 'document' : 'personal',
          url: e.target?.result as string,
          angle: null,
          address: isPdf ? 'Document PDF' : 'Photo personnelle',
          timestamp: new Date().toLocaleString(),
          filename: file.name,
          caption: isPdf ? file.name : undefined,
          synced: false,
          syncing: false
        };
        newPhotos.push(photo);
        processedCount++;
        
        if (processedCount === validFiles.length) {
          onPhotosChange([...photos, ...newPhotos]);
        }
      };
      reader.onerror = () => {
        alert(`Erreur lors de la lecture du fichier "${file.name}".`);
      };
      reader.readAsDataURL(file);
    });
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const syncedCount = photos.filter(p => p.synced).length;
  const localCount = photos.filter(p => !p.synced && !p.syncing).length;

  return (
    <Card className="w-full glass-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5 text-blue-600" />
            Dossier photos du bien
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="folder-stats">
              {photos.length} photo(s)
            </Badge>
            {syncedCount > 0 && (
              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-800">
                {syncedCount} sauvegardée(s)
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {showGuidance && <PhotoGuidance />}

        {/* Section Capture Street View interactive */}
        {coordinates && (
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-full">
                <MapPin className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-blue-900 dark:text-blue-100">
                  Capture Street View interactive
                </h4>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  Naviguez dans la vue pour trouver le bon angle de votre bien, puis cliquez Capturer
                </p>
                {address && (
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 truncate">
                    📍 {address}
                  </p>
                )}
              </div>
            </div>

            {/* Panorama interactif */}
            <div
              ref={panoramaContainerRef}
              className="rounded-lg overflow-hidden border border-blue-200 dark:border-blue-800 mb-3"
              style={{ height: 250, width: '100%' }}
            />

            {!mapsApiKey && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <Loader2 className="h-4 w-4 animate-spin" />
                Chargement de Street View...
              </div>
            )}

            {streetViewError && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-md p-2 mb-3">
                <p className="text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  {streetViewError}
                </p>
              </div>
            )}

            {panoramaReady && (
              <div className="text-xs text-blue-700 dark:text-blue-300 mb-2 text-center font-mono">
                Angle : {currentPov.heading}° / Pitch : {currentPov.pitch > 0 ? '+' : ''}{currentPov.pitch}°
              </div>
            )}

            <Button
              onClick={captureCurrentView}
              disabled={!panoramaReady}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Camera className="h-4 w-4 mr-2" />
              Capturer cette vue
            </Button>

            {photos.filter(p => p.type === 'streetview').length > 0 && (
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 text-center">
                ✓ {photos.filter(p => p.type === 'streetview').length} vue(s) Street View capturée(s)
              </p>
            )}
          </div>
        )}

        {photos.length === 0 ? (
          <div className="empty-folder">
            <Images className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">Aucune photo dans le dossier</p>
            <p className="text-sm text-muted-foreground">
              {coordinates 
                ? "Capturez des vues Street View ou téléversez vos propres photos"
                : "Téléversez vos propres photos du bien"}
            </p>
          </div>
        ) : (
          <div className="photo-grid">
            {photos.map((photo) => (
              <PhotoItem 
                key={photo.id} 
                photo={photo} 
                onRemove={() => removePhoto(photo.id)} 
              />
            ))}
          </div>
        )}

        <div
          className={`upload-area ${dragOver ? 'dragover' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <CloudUpload className="h-8 w-8 mx-auto mb-2 text-primary" />
          <div className="text-primary font-medium mb-1">
            Téléverser vos photos personnelles
          </div>
          <div className="text-sm text-muted-foreground mb-2">
            Glissez-déposez vos fichiers ou cliquez pour parcourir
          </div>
          <div className="text-xs text-muted-foreground">
            Photos (JPG, PNG, WEBP) ou documents PDF — max 10 Mo par fichier
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,application/pdf"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        <div className="flex gap-2 justify-center flex-wrap">
          <Button 
            variant="outline" 
            onClick={clearFolder}
            disabled={photos.length === 0}
            className="text-orange-600 border-orange-600 hover:bg-orange-50"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Vider le dossier
          </Button>
          
          <Button 
            variant="outline" 
            onClick={downloadFolder}
            disabled={photos.length === 0}
            className="text-blue-600 border-blue-600 hover:bg-blue-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Télécharger tout
          </Button>
        </div>

        {localCount > 0 && (
          <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900 rounded-lg p-3 text-center">
            <p className="text-sm text-orange-800 dark:text-orange-200">
              ⚠️ {localCount} photo(s) non sauvegardée(s). Elles seront synchronisées lors de la validation du dossier.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PropertyPhotoFolder;
export type { Photo };
