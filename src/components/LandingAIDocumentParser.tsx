import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Loader2, FileText, CheckCircle2, Search, Table, BookOpen, Calculator, AlertTriangle, X, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { LandingAIService, LandingAIExtractedData } from "@/lib/landingAIService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

// Configuration externalisée
const REFERENCE_DOCUMENT_URL = import.meta.env.VITE_REFERENCE_DOCUMENT_URL || 
  `${window.location.origin}/documents/idl_2025-19-106-2.pdf`;

// Timeout pour l'analyse (5 minutes)
const PARSE_TIMEOUT_MS = 5 * 60 * 1000;

export const LandingAIDocumentParser = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [extractedData, setExtractedData] = useState<LandingAIExtractedData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ReturnType<typeof LandingAIService.searchExtractedData> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validationResults, setValidationResults] = useState<Array<{
    formula: string;
    isValid: boolean;
    confidence: number;
    differences: string[];
  }>>([]);
  const [isValidating, setIsValidating] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const handleParseReferenceDocument = async () => {
    setIsLoading(true);
    setError(null);
    
    // Annuler toute opération en cours
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    // Créer un nouveau controller pour cette opération
    const controller = new AbortController();
    abortControllerRef.current = controller;
    
    // Configurer un timeout
    const timeoutId = window.setTimeout(() => {
      controller.abort();
      setIsLoading(false);
      const errorMsg = 'Timeout: L\'analyse prend trop de temps. Le document est peut-être trop volumineux.';
      setError(errorMsg);
      toast.error(errorMsg);
    }, PARSE_TIMEOUT_MS);
    timeoutRef.current = timeoutId;
    
    try {
      const documentUrl = REFERENCE_DOCUMENT_URL;
      console.log('Parsing document from:', documentUrl);
      
      const data = await LandingAIService.parseDocumentFromUrl(documentUrl);
      
      // Vérifier si l'opération a été annulée
      if (controller.signal.aborted) {
        return;
      }
      
      setExtractedData(data);
      toast.success("Document analysé avec succès par Landing AI !");
    } catch (err) {
      // Ignorer les erreurs d'annulation
      if (controller.signal.aborted) {
        return;
      }
      
      console.error('Parse error:', err);
      const message = err instanceof Error ? err.message : 'Erreur inconnue';
      setError(message);
      toast.error(`Erreur: ${message}`);
    } finally {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsLoading(false);
    setError('Analyse annulée par l\'utilisateur');
    toast.info('Analyse annulée');
  };

  const handleValidateFormulas = async () => {
    if (!extractedData) {
      toast.error('Veuillez d\'abord charger le document');
      return;
    }

    setIsValidating(true);
    const results: Array<{
      formula: string;
      isValid: boolean;
      confidence: number;
      differences: string[];
    }> = [];

    try {
      // Valider les formules principales
      const formulasToValidate = [
        {
          name: 'Correctif d\'ensemble',
          code: 'Coefficient_Entretien + Situation_Générale + Situation_Particulière',
          type: undefined as 'H' | 'K' | 'P' | 'S' | undefined
        },
        {
          name: 'Surface pondérée',
          code: '(P1 × 1.0) + (P2 × 0.5) + (P3 × 0.2)',
          type: undefined
        },
        {
          name: 'VLC 1970',
          code: 'Surface_Pondérée × Tarif_m²',
          type: undefined
        },
        {
          name: 'Correctif d\'ensemble Habitation',
          code: 'Coefficient_Entretien + Situation_Générale + Situation_Particulière',
          type: 'H' as const
        },
        {
          name: 'Correctif d\'ensemble Commercial',
          code: 'Coefficient_Entretien + Situation_Générale + Situation_Particulière',
          type: 'K' as const
        },
      ];

      for (const formula of formulasToValidate) {
        const validation = LandingAIService.validateFormulaAgainstDocument(
          extractedData,
          formula.name,
          formula.code,
          formula.type
        );
        
        results.push({
          formula: formula.name,
          isValid: validation.isValid,
          confidence: validation.confidence,
          differences: validation.differences
        });
      }

      setValidationResults(results);
      
      const validCount = results.filter(r => r.isValid).length;
      const totalCount = results.length;
      
      if (validCount === totalCount) {
        toast.success(`✅ Toutes les formules validées (${validCount}/${totalCount})`);
      } else {
        toast.warning(`⚠️ ${totalCount - validCount} formule(s) nécessitent une vérification`);
      }
    } catch (error) {
      console.error('Erreur validation:', error);
      toast.error('Erreur lors de la validation');
    } finally {
      setIsValidating(false);
    }
  };

  // Validation automatique quand le document est chargé
  useEffect(() => {
    if (extractedData && validationResults.length === 0) {
      // Validation automatique en arrière-plan
      handleValidateFormulas();
    }
  }, [extractedData]);

  const handleSearch = () => {
    if (!extractedData || !searchQuery.trim()) return;
    
    const results = LandingAIService.searchExtractedData(extractedData, searchQuery);
    setSearchResults(results);
  };

  useEffect(() => {
    if (searchQuery.trim() && extractedData) {
      const timer = setTimeout(handleSearch, 300);
      return () => clearTimeout(timer);
    } else {
      setSearchResults(null);
    }
  }, [searchQuery, extractedData]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            Extraction Landing AI - Guide VLC 2025
          </CardTitle>
          <CardDescription>
            Extraction automatique des données du document de référence sur la Valeur Locative Cadastrale
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!extractedData ? (
            <div className="space-y-4">
              <Alert>
                <AlertDescription>
                  Ce module utilise Landing AI pour extraire automatiquement les tableaux, formules et règles du document officiel de 106 pages.
                </AlertDescription>
              </Alert>
              <div className="flex gap-2">
                <Button 
                  onClick={handleParseReferenceDocument} 
                  disabled={isLoading}
                  className="flex-1"
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyse en cours (peut prendre 1-2 minutes)...
                    </>
                  ) : (
                    <>
                      <FileText className="mr-2 h-5 w-5" />
                      Extraire les données avec Landing AI
                    </>
                  )}
                </Button>
                {isLoading && (
                  <Button 
                    onClick={handleCancel}
                    variant="outline"
                    size="lg"
                  >
                    <X className="mr-2 h-5 w-5" />
                    Annuler
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Alert className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800 dark:text-green-200">
                  Document extrait ! {extractedData.sections.length} sections, {extractedData.tables.length} tableaux, {extractedData.extractedValues.coefficients.length} coefficients trouvés.
                </AlertDescription>
              </Alert>

              {/* Search */}
              <div className="flex gap-2">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher dans le document..."
                  className="flex-1"
                />
                <Button onClick={handleSearch} variant="secondary">
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              {/* Search Results */}
              {searchResults && (searchResults.relevantSections.length > 0 || searchResults.relevantRules.length > 0) && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader className="py-3">
                    <CardTitle className="text-sm">Résultats de recherche</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {searchResults.relevantSections.map((section, idx) => (
                      <div key={idx} className="p-2 bg-background rounded border">
                        <div className="font-medium text-sm">{section.title}</div>
                        <div className="text-xs text-muted-foreground line-clamp-2">{section.content.substring(0, 200)}...</div>
                      </div>
                    ))}
                    {searchResults.relevantRules.slice(0, 5).map((rule, idx) => (
                      <div key={idx} className="text-sm p-2 bg-background rounded border">
                        <Badge variant="outline" className="mb-1">{rule.category}</Badge>
                        <div>{rule.rule}</div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Tabs for different data views */}
              <Tabs defaultValue="validation" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="validation" className="text-xs">
                    <ShieldCheck className="h-3 w-3 mr-1" />
                    Validation
                  </TabsTrigger>
                  <TabsTrigger value="coefficients" className="text-xs">
                    <Calculator className="h-3 w-3 mr-1" />
                    Coefficients
                  </TabsTrigger>
                  <TabsTrigger value="tables" className="text-xs">
                    <Table className="h-3 w-3 mr-1" />
                    Tableaux
                  </TabsTrigger>
                  <TabsTrigger value="sections" className="text-xs">
                    <BookOpen className="h-3 w-3 mr-1" />
                    Sections
                  </TabsTrigger>
                  <TabsTrigger value="rules" className="text-xs">
                    <FileText className="h-3 w-3 mr-1" />
                    Règles
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="validation">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="font-semibold">Validation des formules contre le document</h4>
                        <Button 
                          onClick={handleValidateFormulas} 
                          disabled={isValidating}
                          size="sm"
                          variant="outline"
                        >
                          {isValidating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Validation...
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="mr-2 h-4 w-4" />
                              Valider
                            </>
                          )}
                        </Button>
                      </div>

                      {validationResults.length > 0 ? (
                        <div className="space-y-2">
                          {validationResults.map((result, idx) => (
                            <div 
                              key={idx} 
                              className={`p-3 rounded-lg border ${
                                result.isValid 
                                  ? 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800' 
                                  : 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium">{result.formula}</span>
                                <Badge variant={result.isValid ? "default" : "destructive"}>
                                  {result.isValid ? (
                                    <><CheckCircle2 className="h-3 w-3 mr-1" /> Validé</>
                                  ) : (
                                    <><AlertTriangle className="h-3 w-3 mr-1" /> À vérifier</>
                                  )}
                                </Badge>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Confiance: {Math.round(result.confidence * 100)}%
                              </div>
                              {result.differences.length > 0 && (
                                <div className="mt-2 text-xs">
                                  <div className="font-medium mb-1">Différences:</div>
                                  <ul className="list-disc list-inside space-y-1">
                                    {result.differences.map((diff, i) => (
                                      <li key={i} className="text-muted-foreground">{diff}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          Cliquez sur "Valider" pour vérifier les formules contre le document
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="coefficients">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2">
                      {extractedData.extractedValues.coefficients.length > 0 ? (
                        extractedData.extractedValues.coefficients.map((coef, idx) => (
                          <div key={idx} className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
                            <span className="font-medium">{coef.name}</span>
                            <Badge variant="secondary">{coef.value}</Badge>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          Aucun coefficient extrait
                        </div>
                      )}
                      
                      {extractedData.extractedValues.formulas.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-semibold mb-2">Formules</h4>
                          {extractedData.extractedValues.formulas.map((formula, idx) => (
                            <div key={idx} className="p-3 bg-secondary/30 rounded-lg mb-2">
                              <div className="font-medium">{formula.name}</div>
                              <code className="text-sm text-primary">{formula.formula}</code>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="tables">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {extractedData.tables.length > 0 ? (
                        extractedData.tables.map((table, idx) => (
                          <div key={idx} className="border rounded-lg overflow-hidden">
                            {table.title && (
                              <div className="bg-secondary/50 px-3 py-2 font-medium text-sm">
                                {table.title}
                              </div>
                            )}
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead className="bg-muted">
                                  <tr>
                                    {table.headers.map((h, i) => (
                                      <th key={i} className="px-3 py-2 text-left font-medium">{h}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {table.rows.slice(0, 10).map((row, ri) => (
                                    <tr key={ri} className="border-t">
                                      {row.map((cell, ci) => (
                                        <td key={ci} className="px-3 py-2">{cell}</td>
                                      ))}
                                    </tr>
                                  ))}
                                  {table.rows.length > 10 && (
                                    <tr className="border-t">
                                      <td colSpan={table.headers.length} className="px-3 py-2 text-center text-muted-foreground">
                                        ... et {table.rows.length - 10} lignes supplémentaires
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          Aucun tableau extrait
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="sections">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      {extractedData.sections.length > 0 ? (
                        extractedData.sections.map((section, idx) => (
                          <div key={idx} className="border rounded-lg p-3">
                            <h4 className="font-semibold text-primary mb-2">{section.title}</h4>
                            <p className="text-sm text-muted-foreground line-clamp-4">
                              {section.content.substring(0, 500)}
                              {section.content.length > 500 && '...'}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          Aucune section extraite
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="rules">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2">
                      {extractedData.extractedValues.rules.length > 0 ? (
                        extractedData.extractedValues.rules.map((rule, idx) => (
                          <div key={idx} className="p-3 bg-secondary/30 rounded-lg">
                            <Badge variant="outline" className="mb-2">{rule.category}</Badge>
                            <p className="text-sm">{rule.rule}</p>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          Aucune règle extraite
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>

              {/* Raw markdown preview */}
              {extractedData.rawMarkdown && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                    Voir le contenu brut extrait
                  </summary>
                  <ScrollArea className="h-[300px] mt-2 p-3 bg-muted rounded-lg">
                    <pre className="text-xs whitespace-pre-wrap">{extractedData.rawMarkdown.substring(0, 10000)}</pre>
                  </ScrollArea>
                </details>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
