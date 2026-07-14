import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  Info, 
  ExternalLink, 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Building2
} from 'lucide-react';
import { CommunalTarifService, CommunalTarifData, CategoryTarif } from '@/lib/communalTarifService';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface TarifCommunalInfoProps {
  codeInsee: string | null;
  postalCode?: string; // Used to show helpful message when codeInsee is missing
  propertyCategory?: string;
  propertyType?: 'maison' | 'appartement'; // Type de bien pour filtrer M ou A
  currentTarif?: number;
  onTarifLoaded?: (tarif: CommunalTarifData | null) => void;
  compact?: boolean;
}

export const TarifCommunalInfo: React.FC<TarifCommunalInfoProps> = ({
  codeInsee,
  postalCode,
  propertyCategory,
  propertyType,
  currentTarif,
  onTarifLoaded,
  compact = false
}) => {
  const [tarifData, setTarifData] = useState<CommunalTarifData | null>(null);
  const [allCategories, setAllCategories] = useState<CategoryTarif[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCategories, setShowCategories] = useState(false);

  // Mapper le type de bien vers le code nature_locaux de l'API
  const natureLocaux = propertyType === 'maison' ? 'M' : propertyType === 'appartement' ? 'A' : undefined;

  useEffect(() => {
    const fetchTarif = async () => {
      if (!codeInsee) {
        setTarifData(null);
        setAllCategories([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await CommunalTarifService.getTarifByCodeInsee(codeInsee, propertyCategory, natureLocaux);
        setTarifData(data);
        
        if (data?.allCategories) {
          setAllCategories(data.allCategories);
        } else if (codeInsee) {
          const categories = await CommunalTarifService.getAllCategoryTarifs(codeInsee, natureLocaux);
          setAllCategories(categories);
        }

        onTarifLoaded?.(data);
      } catch (err) {
        console.error('Erreur chargement tarif:', err);
        setError('Impossible de récupérer les données');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTarif();
  }, [codeInsee, propertyCategory, natureLocaux]);

  const handleRefresh = async () => {
    if (!codeInsee) return;
    
    CommunalTarifService.clearCache();
    setIsLoading(true);
    
    try {
      const data = await CommunalTarifService.getTarifByCodeInsee(codeInsee, propertyCategory, natureLocaux);
      setTarifData(data);
      onTarifLoaded?.(data);
    } catch (err) {
      setError('Erreur lors du rafraîchissement');
    } finally {
      setIsLoading(false);
    }
  };

  const sourceInfo = CommunalTarifService.getSourceInfo();
  const datasetYear = CommunalTarifService.getDatasetYear();

  // Regrouper les catégories en dédoublonnant par numéro et calculant la moyenne
  const groupCategoriesByNumber = (categories: CategoryTarif[]): (CategoryTarif & { secteurCount: number })[] => {
    const grouped = categories.reduce((acc, cat) => {
      const key = cat.categorie;
      if (!acc[key]) {
        acc[key] = { tarifs: [], nature_locaux: cat.nature_locaux };
      }
      acc[key].tarifs.push(cat.vl_au_m2);
      return acc;
    }, {} as Record<string, { tarifs: number[]; nature_locaux: string }>);

    return Object.entries(grouped).map(([categorie, data]) => ({
      categorie,
      vl_au_m2: data.tarifs.reduce((a, b) => a + b, 0) / data.tarifs.length,
      nature_locaux: data.nature_locaux,
      secteurCount: data.tarifs.length
    }));
  };

  // Filtrer et grouper les catégories par nature
  const maisonCategories = groupCategoriesByNumber(allCategories.filter(c => c.nature_locaux === 'M'));
  const appartementCategories = groupCategoriesByNumber(allCategories.filter(c => c.nature_locaux === 'A'));
  const dependanceCategories = groupCategoriesByNumber(allCategories.filter(c => c.nature_locaux === 'D'));
  
  // Afficher les catégories selon le type sélectionné ou toutes
  const habitationCategories = natureLocaux === 'M' ? maisonCategories : 
                               natureLocaux === 'A' ? appartementCategories :
                               [...maisonCategories, ...appartementCategories];

  // Show helpful message when no INSEE code is available
  if (!codeInsee) {
    if (compact) {
      return (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Info className="h-3 w-3" />
          <span>{postalCode ? 'Code INSEE non disponible' : 'Saisissez une adresse'}</span>
        </div>
      );
    }
    return (
      <Card className="border-muted bg-muted/20">
        <CardContent className="py-4">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Database className="h-5 w-5" />
            <div>
              <p className="text-sm font-medium">
                {postalCode ? 'Code INSEE non disponible' : 'Tarifs locatifs DGFIP'}
              </p>
              <p className="text-xs">
                {postalCode 
                  ? 'Validez votre adresse via la recherche pour accéder aux tarifs officiels.'
                  : 'Saisissez une adresse à l\'étape 1 pour afficher les tarifs officiels.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-sm">
        {isLoading ? (
          <span className="text-muted-foreground flex items-center gap-1">
            <RefreshCw className="h-3 w-3 animate-spin" />
            Chargement...
          </span>
        ) : tarifData ? (
          <>
            <Badge variant={tarifData.reliability === 'official' ? 'default' : 'secondary'} className="text-xs">
              {tarifData.reliability === 'official' ? (
                <><CheckCircle2 className="h-3 w-3 mr-1" /> DGFIP</>
              ) : (
                <><AlertTriangle className="h-3 w-3 mr-1" /> Estimé</>
              )}
            </Badge>
            <span className="font-medium">{tarifData.tarif_m2.toFixed(2)} €/m²</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="font-medium">{sourceInfo.producer}</p>
                  <p className="text-xs text-muted-foreground">Dataset {datasetYear} • {sourceInfo.license}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </>
        ) : error ? (
          <span className="text-destructive text-xs flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" /> {error}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            Tarif Locatif Officiel
          </CardTitle>
          <div className="flex items-center gap-2">
            {tarifData && (
              <Badge 
                variant={tarifData.reliability === 'official' ? 'default' : 'secondary'}
                className="text-xs"
              >
                {tarifData.reliability === 'official' ? (
                  <><CheckCircle2 className="h-3 w-3 mr-1" /> Données officielles</>
                ) : (
                  <><AlertTriangle className="h-3 w-3 mr-1" /> Moyenne estimée</>
                )}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <RefreshCw className="h-5 w-5 animate-spin text-primary mr-2" />
            <span className="text-sm text-muted-foreground">Chargement des données DGFIP...</span>
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={handleRefresh}>
              Réessayer
            </Button>
          </div>
        ) : tarifData ? (
          <>
            {/* Tarif principal */}
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-2xl font-bold text-primary">
                  {tarifData.tarif_m2.toFixed(2)} €/m²
                </p>
                <p className="text-xs text-muted-foreground">
                  {tarifData.nomCommune} ({tarifData.departement})
                  {tarifData.categorie && tarifData.categorie !== 'MOYENNE' && (
                    <> • Catégorie {tarifData.categorie}</>
                  )}
                </p>
              </div>
              {currentTarif && currentTarif !== tarifData.tarif_m2 && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Tarif utilisé</p>
                  <p className="text-sm font-medium">{currentTarif.toFixed(2)} €/m²</p>
                </div>
              )}
            </div>

            {/* Source officielle */}
            <div className="bg-background/50 rounded-lg p-3 space-y-2">
              <div className="flex items-start gap-2">
                <Building2 className="h-4 w-4 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs font-medium">{sourceInfo.producer}</p>
                  <p className="text-xs text-muted-foreground">
                    Dataset {datasetYear} • {sourceInfo.referenceDate}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{sourceInfo.license}</span>
                <a 
                  href={sourceInfo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1"
                >
                  Voir la source <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Tableau des catégories (dépliable) */}
            {allCategories.length > 0 && (
              <Collapsible open={showCategories} onOpenChange={setShowCategories}>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full justify-between px-0 h-8">
                    <span className="text-xs text-muted-foreground">
                      {allCategories.length} catégories disponibles
                    </span>
                    {showCategories ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-3 pt-2">
                  {/* Habitations */}
                  {habitationCategories.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        {natureLocaux === 'M' ? 'Maisons (M)' : 
                         natureLocaux === 'A' ? 'Appartements (A)' : 
                         'Habitations (M/A)'}
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {habitationCategories
                          .sort((a, b) => parseInt(a.categorie) - parseInt(b.categorie))
                          .map((cat) => (
                            <div 
                              key={`H-${cat.categorie}`}
                              className={`text-center p-2 rounded-md border ${
                                cat.categorie === propertyCategory 
                                  ? 'border-primary bg-primary/10' 
                                  : 'border-border'
                              }`}
                            >
                              <p className="text-xs font-medium">Cat. {cat.categorie}</p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Dépendances */}
                  {dependanceCategories.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        Dépendances (D)
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {dependanceCategories
                          .sort((a, b) => parseInt(a.categorie) - parseInt(b.categorie))
                          .map((cat) => (
                            <div 
                              key={`D-${cat.categorie}`}
                              className="text-center p-2 rounded-md border border-border"
                            >
                              <p className="text-xs font-medium">Cat. {cat.categorie}</p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </CollapsibleContent>
              </Collapsible>
            )}
          </>
        ) : (
          <div className="text-center py-4 text-sm text-muted-foreground">
            <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Aucune donnée disponible pour cette commune</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TarifCommunalInfo;
