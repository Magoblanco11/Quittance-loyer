import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { MapPin, Search, CheckCircle, AlertTriangle, FileText, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { INSEEService, INSEEAddressData } from '@/lib/inseeService';
import { GeorenowService, GeorenowDPEData } from '@/lib/georenovService';
import { AuditService } from '@/lib/auditService';
import { DPEConfirmationModal } from './DPEConfirmationModal';

interface AddressValidationWorkflowProps {
  onAddressValidated: (address: INSEEAddressData) => void;
  onDPEConfirmed: (dpe: GeorenowDPEData) => void;
  onManualUploadRequested: () => void;
}

export const AddressValidationWorkflow: React.FC<AddressValidationWorkflowProps> = ({
  onAddressValidated,
  onDPEConfirmed,
  onManualUploadRequested
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<INSEEAddressData[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [validatedAddress, setValidatedAddress] = useState<INSEEAddressData | null>(null);
  const [isSearchingDPE, setIsSearchingDPE] = useState(false);
  const [foundDPE, setFoundDPE] = useState<GeorenowDPEData | null>(null);
  const [showDPEModal, setShowDPEModal] = useState(false);
  const [manualAddressMode, setManualAddressMode] = useState(false);
  const [manualAddress, setManualAddress] = useState({
    address: '',
    postalCode: '',
    city: ''
  });

  // Address search with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (query.length >= 3 && !manualAddressMode) {
        setIsSearching(true);
        try {
          const addresses = await INSEEService.searchAddresses(query, 5);
          setSuggestions(addresses);
        } catch (error) {
          console.error('Error searching addresses:', error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, manualAddressMode]);

  const handleAddressSelect = async (address: INSEEAddressData) => {
    setValidatedAddress(address);
    setQuery(`${address.adresse}, ${address.codePostal} ${address.ville}`);
    setSuggestions([]);
    onAddressValidated(address);

    // Automatically search for DPE
    await searchDPE(address);
  };

  const searchDPE = async (address: INSEEAddressData) => {
    setIsSearchingDPE(true);
    try {
      toast.info('🔍 Recherche automatique du DPE via Géorenov...');
      
      const dpe = await GeorenowService.searchDPE(
        address.adresse,
        address.codePostal,
        address.ville,
        address.codeInsee
      );

      if (dpe) {
        setFoundDPE(dpe);
        setShowDPEModal(true);
      } else {
        toast.info('Aucun DPE trouvé automatiquement. Vous pouvez l\'uploader manuellement.');
        onManualUploadRequested();
      }
    } catch (error) {
      console.error('Error searching DPE:', error);
      toast.error('Erreur lors de la recherche du DPE');
    } finally {
      setIsSearchingDPE(false);
    }
  };

  const handleManualSubmit = async () => {
    if (!manualAddress.address || !manualAddress.postalCode || !manualAddress.city) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Validate manual address with INSEE
    const validated = await INSEEService.validateAddress(
      manualAddress.address,
      manualAddress.postalCode,
      manualAddress.city
    );

    if (validated) {
      await AuditService.logAction('address_manual_validated', {
        original_input: manualAddress,
        validated_address: validated,
        source: 'INSEE_BAN'
      });

      setValidatedAddress(validated);
      onAddressValidated(validated);
      setManualAddressMode(false);
      toast.success('Adresse validée avec succès');
      
      // Search for DPE
      await searchDPE(validated);
    } else {
      // Even if INSEE validation fails, allow manual address
      const manualValidated: INSEEAddressData = {
        adresse: manualAddress.address,
        codePostal: manualAddress.postalCode,
        ville: manualAddress.city,
        codeInsee: '',
        latitude: 0,
        longitude: 0,
        score: 0,
        source: 'INSEE_BAN'
      };

      await AuditService.logAction('address_manual_fallback', {
        manual_address: manualValidated,
        note: 'Address not found in INSEE, using manual input'
      });

      setValidatedAddress(manualValidated);
      onAddressValidated(manualValidated);
      setManualAddressMode(false);
      toast.warning('Adresse enregistrée manuellement (non trouvée dans la base INSEE)');
    }
  };

  const handleDPEConfirm = (dpe: GeorenowDPEData) => {
    onDPEConfirmed(dpe);
    setShowDPEModal(false);
  };

  const handleDPEReject = () => {
    setFoundDPE(null);
    setShowDPEModal(false);
    onManualUploadRequested();
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            🏠 Entrez l'adresse de votre bien
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!manualAddressMode ? (
            <>
              <div className="relative">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Commencez à taper votre adresse..."
                  className="pr-10"
                />
                {isSearching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  </div>
                )}
                {!isSearching && query && (
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                )}
              </div>

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <Card className="border border-border">
                  <CardContent className="p-2">
                    <p className="text-sm font-medium mb-2">Suggestions :</p>
                    {suggestions.map((address, index) => (
                      <button
                        key={index}
                        onClick={() => handleAddressSelect(address)}
                        className="w-full text-left p-3 hover:bg-muted/50 rounded border-b border-border last:border-b-0 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-sm">
                              {address.adresse}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {address.codePostal} {address.ville}
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            Score: {Math.round(address.score * 100)}%
                          </Badge>
                        </div>
                      </button>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* No suggestions found */}
              {query.length >= 3 && suggestions.length === 0 && !isSearching && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                        ⚠️ Adresse introuvable dans la base INSEE
                      </p>
                      <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                        Vous pouvez entrer manuellement votre adresse.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setManualAddressMode(true)}
                        className="mt-2 text-yellow-800 border-yellow-300 hover:bg-yellow-100"
                      >
                        ⚠️ Cliquez ici pour entrer manuellement
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg space-y-3">
                <h4 className="font-medium text-blue-900 dark:text-blue-100">
                  Saisie manuelle de l'adresse
                </h4>
                
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="manual-address">
                      Numéro et rue <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="manual-address"
                      value={manualAddress.address}
                      onChange={(e) => setManualAddress(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="Ex: 25 Rue de la République"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="manual-postcode">
                        Code postal <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="manual-postcode"
                        value={manualAddress.postalCode}
                        onChange={(e) => setManualAddress(prev => ({ ...prev, postalCode: e.target.value }))}
                        placeholder="Ex: 69002"
                        pattern="[0-9]{5}"
                        maxLength={5}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="manual-city">
                        Ville <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="manual-city"
                        value={manualAddress.city}
                        onChange={(e) => setManualAddress(prev => ({ ...prev, city: e.target.value }))}
                        placeholder="Ex: Lyon"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-2">
                  <Button onClick={handleManualSubmit}>
                    Valider l'adresse
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setManualAddressMode(false)}
                  >
                    Retour à la recherche
                  </Button>
                </div>
              </div>
            </>
          )}

          {/* Validated Address Display */}
          {validatedAddress && (
            <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-800 dark:text-green-200">
                  ✅ Adresse validée
                </span>
              </div>
              <p className="text-sm text-green-700 dark:text-green-300">
                {validatedAddress.adresse}, {validatedAddress.codePostal} {validatedAddress.ville}
              </p>
              {validatedAddress.codeInsee && (
                <p className="text-xs text-green-600 dark:text-green-400">
                  Code INSEE: {validatedAddress.codeInsee}
                </p>
              )}
            </div>
          )}

          {/* DPE Search Status */}
          {isSearchingDPE && (
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-sm text-blue-800 dark:text-blue-200">
                  🔍 Recherche automatique du DPE via Géorenov...
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* DPE Confirmation Modal */}
      {foundDPE && (
        <DPEConfirmationModal
          isOpen={showDPEModal}
          onClose={() => setShowDPEModal(false)}
          dpeData={foundDPE}
          onConfirm={handleDPEConfirm}
          onReject={handleDPEReject}
        />
      )}
    </div>
  );
};