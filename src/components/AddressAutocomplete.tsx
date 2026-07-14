/// <reference types="@types/google.maps" />
import React, { useState, useRef, useEffect } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { MapPin, AlertTriangle, Edit3, Search } from 'lucide-react';
import { toast } from 'sonner';
import { INSEEService, type INSEEAddressData } from '@/lib/inseeService';

interface AddressSuggestion {
  place_id: string;
  description: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

interface ValidatedAddress {
  address: string;
  postcode: string;
  city: string;
  latitude: number;
  longitude: number;
  manual_address: boolean;
  place_id?: string;
  codeInsee?: string;
}

interface AddressAutocompleteProps {
  value?: string;
  onChange: (address: ValidatedAddress) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
}

export const AddressAutocomplete: React.FC<AddressAutocompleteProps> = ({
  value = '',
  onChange,
  placeholder = "Commencez à taper votre adresse...",
  label = "Adresse du bien",
  required = false
}) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualData, setManualData] = useState({
    address: '',
    postcode: '',
    city: ''
  });
  
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);

  // Initialize Google Places services - optional
  useEffect(() => {
    const initGoogleServices = async () => {
      try {
        // Try to initialize Google Maps only if not already loaded
        if (window.google && window.google.maps && window.google.maps.places) {
          try {
            autocompleteService.current = new google.maps.places.AutocompleteService();
            const dummyDiv = document.createElement('div');
            placesService.current = new google.maps.places.PlacesService(dummyDiv);
          } catch (error) {
            console.log('Google Places service not available, using BAN API only');
          }
          return;
        }

        // Skip Google Maps initialization to avoid API errors
        // We'll rely on BAN API which is free and reliable
        console.log('Using BAN API for address autocomplete');
      } catch (error) {
        console.log('Google services not available, using BAN API only');
      }
    };

    initGoogleServices();
  }, []);

  // Search for address suggestions using INSEE Service
  const searchSuggestions = async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    
    try {
      // Use INSEE Service which includes BAN API
      const inseeResults = await INSEEService.searchAddresses(searchQuery, 5);
      
      const suggestions: AddressSuggestion[] = inseeResults.map((result: INSEEAddressData, index: number) => ({
        place_id: `insee_${result.codeInsee}_${index}_${Date.now()}`,
        description: `${result.adresse}, ${result.codePostal} ${result.ville}`,
        structured_formatting: {
          main_text: result.adresse,
          secondary_text: `${result.codePostal} ${result.ville}`
        },
        insee_data: result
      }));

      setSuggestions(suggestions);
      setShowSuggestions(true);
      
    } catch (error) {
      console.error('Error searching suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle input change with debouncing
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      searchSuggestions(newQuery);
    }, 300);
  };

  // Validate selected suggestion
  const validateSuggestion = async (suggestion: AddressSuggestion) => {
    setIsLoading(true);
    setShowSuggestions(false);
    
    try {
      // Process INSEE suggestion
      const inseeData = (suggestion as any).insee_data;
      
      const validatedAddress: ValidatedAddress = {
        address: inseeData.adresse,
        postcode: inseeData.codePostal,
        city: inseeData.ville,
        latitude: inseeData.latitude,
        longitude: inseeData.longitude,
        manual_address: false,
        codeInsee: inseeData.codeInsee
      };

      setQuery(`${validatedAddress.address}, ${validatedAddress.postcode} ${validatedAddress.city}`);
      onChange(validatedAddress);
      toast.success('Adresse validée avec l\'INSEE');
      
    } catch (error) {
      console.error('Error validating address:', error);
      toast.error('Impossible de valider cette adresse');
      setShowManualForm(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle manual address submission - now fetches INSEE code
  const handleManualSubmit = async () => {
    if (!manualData.address || !manualData.postcode || !manualData.city) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setIsLoading(true);
    
    try {
      // Try to get INSEE code by searching with the full address
      const fullQuery = `${manualData.address}, ${manualData.postcode} ${manualData.city}`;
      const searchResults = await INSEEService.searchAddresses(fullQuery, 1);
      
      let codeInsee: string | undefined;
      let latitude = 0;
      let longitude = 0;
      
      if (searchResults.length > 0) {
        // Found a matching address - use its INSEE code and coordinates
        codeInsee = searchResults[0].codeInsee;
        latitude = searchResults[0].latitude;
        longitude = searchResults[0].longitude;
      } else {
        // Fallback: get INSEE code from postal code
        codeInsee = await INSEEService.getCodeInseeByPostalCode(manualData.postcode) || undefined;
      }

      const validatedAddress: ValidatedAddress = {
        address: manualData.address,
        postcode: manualData.postcode,
        city: manualData.city,
        latitude,
        longitude,
        manual_address: true,
        codeInsee
      };

      setQuery(fullQuery);
      onChange(validatedAddress);
      setShowManualForm(false);
      
      if (codeInsee) {
        toast.success('Adresse manuelle validée avec code INSEE');
      } else {
        toast.warning('Adresse enregistrée (code INSEE non trouvé)');
      }
    } catch (error) {
      console.error('Erreur validation adresse manuelle:', error);
      
      // En cas d'erreur, enregistrer quand même l'adresse sans INSEE
      const validatedAddress: ValidatedAddress = {
        address: manualData.address,
        postcode: manualData.postcode,
        city: manualData.city,
        latitude: 0,
        longitude: 0,
        manual_address: true
      };
      
      const fullAddress = `${manualData.address}, ${manualData.postcode} ${manualData.city}`;
      setQuery(fullAddress);
      onChange(validatedAddress);
      setShowManualForm(false);
      toast.warning('Adresse enregistrée sans validation INSEE');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Label htmlFor="address" className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
        
        <div className="relative mt-2">
          <Input
            id="address"
            value={query}
            onChange={handleInputChange}
            placeholder={placeholder}
            className="pr-10"
            autoComplete="off"
          />
          
          {isLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            </div>
          )}
          
          {!isLoading && query && (
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          )}
        </div>

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute z-50 w-full mt-1 bg-background border border-border rounded-md shadow-lg max-h-60 overflow-auto"
          >
            {suggestions.map((suggestion, index) => (
              <button
                key={suggestion.place_id}
                onClick={() => validateSuggestion(suggestion)}
                className="w-full text-left px-4 py-3 hover:bg-muted/50 border-b border-border last:border-b-0 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm truncate">
                      {suggestion.structured_formatting.main_text}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {suggestion.structured_formatting.secondary_text}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* No suggestions found */}
      {!isLoading && query.length >= 3 && suggestions.length === 0 && showSuggestions && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                Adresse introuvable dans Google Maps
              </p>
              <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                Vous pouvez entrer manuellement votre adresse.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowManualForm(true)}
                className="mt-2 text-yellow-800 border-yellow-300 hover:bg-yellow-100"
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Saisir manuellement
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Manual address form */}
      {showManualForm && (
        <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg space-y-3">
          <h4 className="font-medium text-blue-900 dark:text-blue-100">
            Saisie manuelle de l'adresse
          </h4>
          
          <div className="grid gap-3">
            <div>
              <Label htmlFor="manual-address" className="text-sm">
                Numéro et rue <span className="text-destructive">*</span>
              </Label>
              <Input
                id="manual-address"
                value={manualData.address}
                onChange={(e) => setManualData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Ex: 25 Rue de la République"
                className="mt-1"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="manual-postcode" className="text-sm">
                  Code postal <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="manual-postcode"
                  value={manualData.postcode}
                  onChange={(e) => setManualData(prev => ({ ...prev, postcode: e.target.value }))}
                  placeholder="Ex: 69002"
                  pattern="[0-9]{5}"
                  maxLength={5}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="manual-city" className="text-sm">
                  Ville <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="manual-city"
                  value={manualData.city}
                  onChange={(e) => setManualData(prev => ({ ...prev, city: e.target.value }))}
                  placeholder="Ex: Lyon"
                  className="mt-1"
                />
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 pt-2">
            <Button onClick={handleManualSubmit} size="sm">
              Valider l'adresse
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowManualForm(false)}
            >
              Annuler
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};