/// <reference types="@types/google.maps" />
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Plus, RotateCw, Download, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { loadGoogleMaps } from '@/lib/googleMapsLoader';

interface StreetViewDisplayProps {
  location: { coordinates: [number, number] };
  address: string;
  onPhotoAdd: (photo: any) => void;
}

const StreetViewDisplay = ({ location, address, onPhotoAdd }: StreetViewDisplayProps) => {
  const streetViewRef = useRef<HTMLDivElement>(null);
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const [currentHeading, setCurrentHeading] = useState(0);
  const [currentPitch, setCurrentPitch] = useState(0);
  const [currentFov, setCurrentFov] = useState(90);
  const [isRotating, setIsRotating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mapsApiKey, setMapsApiKey] = useState<string | null>(null);
  const [mapsReady, setMapsReady] = useState(false);
  const rotationIntervalRef = useRef<number | null>(null);
  
  const HEADING_STEP = 45;
  const PITCH_STEP = 15;
  const FOV_STEP = 10;

  const hasValidCoordinates = !!location?.coordinates;

  // Fetch API key and load Google Maps dynamically
  useEffect(() => {
    const loadMaps = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-maps-key');
        if (error) throw error;
        if (!data?.GOOGLE_MAPS_API_KEY) {
          setError('Clé API Google Maps non configurée');
          setIsLoading(false);
          return;
        }
        setMapsApiKey(data.GOOGLE_MAPS_API_KEY);

        await loadGoogleMaps(data.GOOGLE_MAPS_API_KEY);
        setMapsReady(true);
      } catch (err) {
        console.error('Failed to load Google Maps:', err);
        setError('Impossible de charger Google Maps');
        setIsLoading(false);
      }
    };
    loadMaps();
  }, []);

  useEffect(() => {
    if (!mapsReady || !hasValidCoordinates || !streetViewRef.current) return;

    try {
      const panorama = new window.google.maps.StreetViewPanorama(
        streetViewRef.current,
        {
          position: { lat: location.coordinates[1], lng: location.coordinates[0] },
          pov: { heading: currentHeading, pitch: currentPitch },
          zoom: 1,
          addressControl: false,
          linksControl: false,
          panControl: true,
          enableCloseButton: false,
          motionTracking: false,
          motionTrackingControl: false,
        }
      );

      panorama.addListener('status_changed', () => {
        const status = panorama.getStatus();
        if (status === 'OK') {
          setIsLoading(false);
          setError(null);
        } else {
          setError('Aucune image Street View disponible pour cette adresse');
          setIsLoading(false);
        }
      });

      panorama.addListener('pov_changed', () => {
        const pov = panorama.getPov();
        if (pov) {
          setCurrentHeading(Math.round(pov.heading));
          setCurrentPitch(Math.round(pov.pitch));
        }
      });

      panorama.addListener('zoom_changed', () => {
        const zoom = panorama.getZoom();
        const fov = Math.max(50, Math.min(120, 120 - (zoom * 7.5)));
        setCurrentFov(fov);
      });

      panoramaRef.current = panorama;
    } catch (err) {
      console.error('Erreur initialisation Street View:', err);
      setError('Erreur lors de l\'initialisation de Street View');
      setIsLoading(false);
    }

    return () => {
      if (panoramaRef.current) {
        google.maps.event.clearInstanceListeners(panoramaRef.current);
      }
    };
  }, [mapsReady, location]);

  const handleHeadingChange = (direction: 'left' | 'right') => {
    const newHeading = direction === 'right' 
      ? (currentHeading + HEADING_STEP) % 360 
      : (currentHeading - HEADING_STEP + 360) % 360;
    setCurrentHeading(newHeading);
    if (panoramaRef.current) {
      panoramaRef.current.setPov({ heading: newHeading, pitch: currentPitch });
    }
  };

  const handlePitchChange = (direction: 'up' | 'down') => {
    const newPitch = direction === 'up'
      ? Math.min(currentPitch + PITCH_STEP, 90)
      : Math.max(currentPitch - PITCH_STEP, -90);
    setCurrentPitch(newPitch);
    if (panoramaRef.current) {
      panoramaRef.current.setPov({ heading: currentHeading, pitch: newPitch });
    }
  };

  /**
   * Définit un angle prédéfini pour une vue spécifique
   */
  const setPresetView = (preset: 'front' | 'back' | 'left' | 'right' | 'up' | 'down' | 'level') => {
    let heading = currentHeading;
    let pitch = currentPitch;
    
    switch (preset) {
      case 'front':
        heading = 0;
        pitch = 0;
        break;
      case 'back':
        heading = 180;
        pitch = 0;
        break;
      case 'left':
        heading = 270;
        pitch = 0;
        break;
      case 'right':
        heading = 90;
        pitch = 0;
        break;
      case 'up':
        pitch = 90;
        break;
      case 'down':
        pitch = -90;
        break;
      case 'level':
        pitch = 0;
        break;
    }
    
    setCurrentHeading(heading);
    setCurrentPitch(pitch);
    if (panoramaRef.current) {
      panoramaRef.current.setPov({ heading, pitch });
    }
  };

  /**
   * Change le Field of View (zoom)
   */
  const handleFovChange = (direction: 'in' | 'out') => {
    const newFov = direction === 'in'
      ? Math.max(50, currentFov - FOV_STEP)
      : Math.min(120, currentFov + FOV_STEP);
    setCurrentFov(newFov);
    if (panoramaRef.current) {
      // Le FOV est contrôlé par le zoom dans Street View
      // Zoom 0 = FOV 120, Zoom 4 = FOV 90
      const zoom = Math.round((120 - newFov) / 7.5);
      panoramaRef.current.setZoom(Math.max(0, Math.min(4, zoom)));
    }
  };

  const toggleRotation = () => {
    if (isRotating) {
      clearInterval(rotationIntervalRef.current!);
      setIsRotating(false);
    } else {
      setIsRotating(true);
      rotationIntervalRef.current = window.setInterval(() => {
        handleHeadingChange('right');
      }, 800);
    }
  };

  const handleDownload = () => {
    alert("Le téléchargement direct n'est pas encore implémenté. Utilisez 'Ajouter au dossier' puis téléchargez depuis le dossier.");
  };

  const handleAddToFolder = async () => {
    const pov = panoramaRef.current?.getPov();
    const actualHeading = pov?.heading ?? currentHeading;
    const actualPitch = pov?.pitch ?? currentPitch;
    const actualFov = currentFov;
    
    const clampedPitch = Math.max(-90, Math.min(90, Math.round(actualPitch)));
    const clampedHeading = Math.round(actualHeading) % 360;
    const clampedFov = Math.max(50, Math.min(120, Math.round(actualFov)));

    try {
      // Fetch image bytes from server-side proxy (avoids referrer restrictions)
      const { data, error } = await supabase.functions.invoke('get-streetview-url', {
        body: {
          lat: location.coordinates[1],
          lng: location.coordinates[0],
          heading: clampedHeading,
          pitch: clampedPitch,
          fov: clampedFov,
        }
      });

      if (error) {
        console.error('Error getting Street View image:', error);
        toast.error("Erreur lors de la génération de l'image Street View");
        return;
      }

      // Convert response to blob URL
      let imageUrl: string;
      if (data instanceof Blob) {
        imageUrl = URL.createObjectURL(data);
      } else if (data instanceof ArrayBuffer) {
        imageUrl = URL.createObjectURL(new Blob([data], { type: 'image/jpeg' }));
      } else if (data?.imageUrl) {
        imageUrl = data.imageUrl;
      } else {
        toast.error("Format de réponse inattendu");
        return;
      }

      const photo = {
        id: Date.now(),
        type: 'streetview',
        url: imageUrl,
        angle: clampedHeading,
        pitch: clampedPitch,
        fov: clampedFov,
        address: address,
        timestamp: new Date().toLocaleString(),
        metadata: {
          heading: clampedHeading,
          pitch: clampedPitch,
          fov: clampedFov,
          coordinates: location.coordinates,
          viewDescription: getViewDescription(clampedHeading, clampedPitch)
        }
      };
      onPhotoAdd(photo);
    } catch (err) {
      console.error('Error adding Street View photo:', err);
      toast.error("Erreur lors de l'ajout de la photo");
    }
  };

  /**
   * Génère une description textuelle de la vue basée sur les angles
   */
  const getViewDescription = (heading: number, pitch: number): string => {
    let direction = '';
    if (heading >= 315 || heading < 45) direction = 'Nord';
    else if (heading >= 45 && heading < 135) direction = 'Est';
    else if (heading >= 135 && heading < 225) direction = 'Sud';
    else if (heading >= 225 && heading < 315) direction = 'Ouest';
    
    let vertical = '';
    if (pitch > 45) vertical = 'Vue vers le haut';
    else if (pitch < -45) vertical = 'Vue vers le bas';
    else if (pitch > 15) vertical = 'Légèrement vers le haut';
    else if (pitch < -15) vertical = 'Légèrement vers le bas';
    else vertical = 'Niveau';
    
    return `${direction} - ${vertical}`;
  };

  if (!hasValidCoordinates) {
    return (
      <div className="w-full">
        <div className="street-view-container flex items-center justify-center bg-muted">
          <div className="text-center p-8">
            <X className="h-8 w-8 mb-2 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">Coordonnées non disponibles pour cette adresse.</p>
            <p className="text-sm text-muted-foreground mt-1">Vérifiez que l'adresse a été correctement géocodée.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="street-view-container">
        <div id="street-view" ref={streetViewRef}></div>
        {isLoading && (
          <div className="rotation-overlay">
            <RotateCw className="animate-spin h-8 w-8 mb-2" />
            <p>Chargement de Street View...</p>
          </div>
        )}
        {error && (
          <div className="rotation-overlay">
            <X className="h-8 w-8 mb-2 text-red-400" />
            <p className="text-red-400">{error}</p>
          </div>
        )}
        {isRotating && !isLoading && !error && (
          <div className="rotation-overlay">
            <RotateCw className="animate-spin h-8 w-8 mb-2" />
            <p>Rotation 360°</p>
            <Button size="sm" variant="destructive" onClick={toggleRotation} className="mt-4">
              <X className="h-4 w-4 mr-2" />
              Arrêter
            </Button>
          </div>
        )}
      </div>

      {!isLoading && !error && (
        <>
          <div className="street-view-controls">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => handleHeadingChange('left')} className="bg-white/90 hover:bg-white" title="Tourner à gauche">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex flex-col items-center gap-1">
                <Button variant="outline" size="icon" onClick={() => handlePitchChange('up')} className="bg-white/90 hover:bg-white h-8 w-8" title="Regarder vers le haut">
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => handlePitchChange('down')} className="bg-white/90 hover:bg-white h-8 w-8" title="Regarder vers le bas">
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </div>
              <Button variant="outline" size="icon" onClick={() => handleHeadingChange('right')} className="bg-white/90 hover:bg-white" title="Tourner à droite">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="font-semibold text-sm text-white bg-black/50 px-3 py-1 rounded">
              {currentHeading}° / {currentPitch > 0 ? '+' : ''}{currentPitch}° / FOV: {currentFov}°
            </div>
          </div>

          {/* Boutons pour vues prédéfinies */}
          <div className="flex gap-2 justify-center mt-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={() => setPresetView('front')} className="bg-white/90 hover:bg-white text-xs">
              Face
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPresetView('back')} className="bg-white/90 hover:bg-white text-xs">
              Dos
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPresetView('left')} className="bg-white/90 hover:bg-white text-xs">
              Gauche
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPresetView('right')} className="bg-white/90 hover:bg-white text-xs">
              Droite
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPresetView('up')} className="bg-white/90 hover:bg-white text-xs">
              Haut
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPresetView('down')} className="bg-white/90 hover:bg-white text-xs">
              Bas
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPresetView('level')} className="bg-white/90 hover:bg-white text-xs">
              Niveau
            </Button>
          </div>

          {/* Contrôles FOV (zoom) */}
          <div className="flex items-center gap-2 justify-center mt-2">
            <span className="text-xs text-muted-foreground">Zoom:</span>
            <Button variant="outline" size="sm" onClick={() => handleFovChange('in')} className="bg-white/90 hover:bg-white text-xs">
              -
            </Button>
            <span className="text-xs font-semibold w-12 text-center">{currentFov}°</span>
            <Button variant="outline" size="sm" onClick={() => handleFovChange('out')} className="bg-white/90 hover:bg-white text-xs">
              +
            </Button>
          </div>

          <div className="flex gap-2 justify-center mt-4 flex-wrap">
            <Button onClick={handleAddToFolder} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter au dossier
            </Button>
            <Button variant="outline" onClick={toggleRotation} className="bg-white/90 hover:bg-white">
              <RotateCw className="h-4 w-4 mr-2" />
              Rotation 360°
            </Button>
            <Button variant="outline" onClick={handleDownload} className="bg-white/90 hover:bg-white">
              <Download className="h-4 w-4 mr-2" />
              Télécharger
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default StreetViewDisplay;