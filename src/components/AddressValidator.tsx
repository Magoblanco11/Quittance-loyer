import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { CheckCircle, AlertCircle, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface AddressValidatorProps {
  address: string;
  onValidate: (validatedAddress: string, coordinates: { lat: number; lng: number }) => void;
  onCancel: () => void;
}

interface ValidatedAddress {
  formatted_address: string;
  place_id: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  types: string[];
}

export const AddressValidator: React.FC<AddressValidatorProps> = ({
  address,
  onValidate,
  onCancel
}) => {
  const [validatedAddress, setValidatedAddress] = useState<ValidatedAddress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const validateAddress = async () => {
      try {
        setIsLoading(true);
        
        // Use geocode-address Edge Function (server-side proxy)
        
        // Call geocode-address Edge Function (server-side proxy to avoid referrer restrictions)
        const { data: geocodeData, error: geocodeError } = await supabase.functions.invoke('geocode-address', {
          body: { address }
        });
        
        if (geocodeError) {
          setError('Erreur lors du géocodage de l\'adresse');
          setIsLoading(false);
          return;
        }
        
        if (geocodeData.status === 'OK' && geocodeData.results && geocodeData.results[0]) {
          const result = geocodeData.results[0];
          const location = result.geometry.location;
          
          setValidatedAddress({
            formatted_address: result.formatted_address,
            place_id: result.place_id,
            coordinates: {
              lat: location.lat,
              lng: location.lng
            },
            types: result.types
          });
          
          setIsLoading(false);
        } else {
          setError('Adresse non trouvée dans Google Maps');
          setIsLoading(false);
        }
        
      } catch (err) {
        console.error('Error validating address:', err);
        setError('Erreur lors de la validation de l\'adresse');
        setIsLoading(false);
      }
    };

    validateAddress();
  }, [address]);

  const handleValidate = () => {
    if (validatedAddress) {
      onValidate(validatedAddress.formatted_address, validatedAddress.coordinates);
      toast.success('Adresse validée avec succès');
    }
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Validation de l'adresse
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">Validation de l'adresse...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Erreur de validation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">{error}</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onCancel}>
              Retour
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Validation de l'adresse
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Vérifiez que l'adresse correspond bien à votre propriété
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {validatedAddress && (
          <div className="space-y-4">
            <div className="flex items-start gap-2 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-green-800 dark:text-green-200">Adresse validée :</p>
                <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                  {validatedAddress.formatted_address}
                </p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                  Coordonnées : {validatedAddress.coordinates.lat.toFixed(6)}, {validatedAddress.coordinates.lng.toFixed(6)}
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex gap-2 pt-4">
          <Button 
            onClick={handleValidate}
            disabled={!validatedAddress}
            className="flex-1"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Confirmer cette adresse
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Modifier l'adresse
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};