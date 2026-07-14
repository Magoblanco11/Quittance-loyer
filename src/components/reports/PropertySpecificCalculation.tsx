import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Home, MapPin, Ruler, Calculator, Euro, TrendingDown, FileCheck, AlertTriangle } from "lucide-react";

export const PropertySpecificCalculation = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Home className="w-5 h-5 text-emerald-500" />
          Calcul Spécifique au Bien - 15 Rue des Jardins, Paris 16e
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Identification du bien */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
          <h4 className="font-semibold text-emerald-800 mb-3">Identification Cadastrale</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Référence cadastrale :</span>
                  <span className="font-semibold font-mono">AB 0123 H 45</span>
                </div>
                <div className="flex justify-between">
                  <span>Section :</span>
                  <span className="font-semibold">AB</span>
                </div>
                <div className="flex justify-between">
                  <span>Parcelle :</span>
                  <span className="font-semibold">0123</span>
                </div>
                <div className="flex justify-between">
                  <span>Invariant :</span>
                  <span className="font-semibold">45</span>
                </div>
              </div>
            </div>
            <div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Commune :</span>
                  <span className="font-semibold">Paris 16e (75116)</span>
                </div>
                <div className="flex justify-between">
                  <span>Zone tarifaire :</span>
                  <span className="font-semibold">Zone II</span>
                </div>
                <div className="flex justify-between">
                  <span>Date construction :</span>
                  <span className="font-semibold">1985</span>
                </div>
                <div className="flex justify-between">
                  <span>Type :</span>
                  <span className="font-semibold">Maison individuelle</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mesures précises */}
        <div>
          <h4 className="font-semibold mb-4">Mesures et Surfaces Exactes</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Ruler className="w-4 h-4 text-blue-500" />
                <span className="font-medium">Surface Principale</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="bg-red-50 border border-red-200 rounded p-2">
                  <div className="flex justify-between">
                    <span>Déclarée :</span>
                    <span className="font-semibold text-red-700">145 m²</span>
                  </div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded p-2">
                  <div className="flex justify-between">
                    <span>Mesurée :</span>
                    <span className="font-semibold text-green-700">120 m²</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Source : Plans architecte + relevé laser
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Home className="w-4 h-4 text-orange-500" />
                <span className="font-medium">Annexes</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="bg-red-50 border border-red-200 rounded p-2">
                  <div className="flex justify-between">
                    <span>Déclarées :</span>
                    <span className="font-semibold text-red-700">0 m²</span>
                  </div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded p-2">
                  <div className="flex justify-between">
                    <span>Réelles :</span>
                    <span className="font-semibold text-green-700">15 m²</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Garage accolé (coeff. 0.5)
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Calculator className="w-4 h-4 text-green-500" />
                <span className="font-medium">Surface Pondérée</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="bg-red-50 border border-red-200 rounded p-2">
                  <div className="flex justify-between">
                    <span>Appliquée :</span>
                    <span className="font-semibold text-red-700">145 m²</span>
                  </div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded p-2">
                  <div className="flex justify-between">
                    <span>Correcte :</span>
                    <span className="font-semibold text-green-700">127.5 m²</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  120 + (15 × 0.5) = 127.5 m²
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Classification et tarification */}
        <div>
          <h4 className="font-semibold mb-4">Classification et Tarification</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <h5 className="font-semibold text-red-700 mb-3">Classification Appliquée (Erronée)</h5>
                <div className="space-y-3">
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Catégorie 6</span>
                      <Badge variant="destructive">Incorrecte</Badge>
                    </div>
                    <div className="text-sm text-red-700">
                      <div>Maison de grande qualité</div>
                      <div>Équipements luxueux</div>
                      <div>Matériaux nobles</div>
                      <div>État impeccable</div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-700">33.54€/m²</div>
                    <div className="text-sm text-red-600">Tarif zone II - 1970</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <h5 className="font-semibold text-green-700 mb-3">Classification Correcte</h5>
                <div className="space-y-3">
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Catégorie 4</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-700">Correcte</Badge>
                    </div>
                    <div className="text-sm text-green-700">
                      <div>Maison ordinaire</div>
                      <div>Équipements standards</div>
                      <div>Matériaux courants</div>
                      <div>État moyen/dégradé</div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-700">23.67€/m²</div>
                    <div className="text-sm text-green-600">Tarif zone II - 1970</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coefficient d'entretien détaillé */}
        <div>
          <h4 className="font-semibold mb-4">Évaluation Détaillée du Coefficient d'Entretien</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <h5 className="font-semibold text-red-700 mb-3">Coefficient Appliqué : 1.2</h5>
              <div className="space-y-2">
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <div className="text-sm space-y-1">
                    <div className="font-medium text-red-800 mb-2">Conditions requises pour 1.2 :</div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>Rénovation récente complète</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>Équipements modernes haut de gamme</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>Isolation aux normes actuelles</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>État impeccable</span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-red-600 italic">
                  Aucune de ces conditions n'est remplie
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h5 className="font-semibold text-green-700 mb-3">Coefficient Justifié : 0.65</h5>
              <div className="space-y-2">
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <div className="text-sm space-y-1">
                    <div className="font-medium text-green-800 mb-2">État réel constaté :</div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>Aucune rénovation depuis 1985</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>Isolation inexistante</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>DPE classe F</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>Vétusté générale importante</span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-green-600 italic">
                  Coefficient "médiocre" selon barème officiel
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Calculs finaux */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
          <h4 className="font-semibold mb-4 flex items-center gap-2">
            <Euro className="w-5 h-5 text-slate-600" />
            Calculs Finaux - Comparaison Détaillée
          </h4>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calcul actuel */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h5 className="font-semibold text-red-800 mb-3 text-center">Calcul Actuel (Erroné)</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Surface :</span>
                  <span className="font-semibold">145 m²</span>
                </div>
                <div className="flex justify-between">
                  <span>Tarif cat. 6 :</span>
                  <span className="font-semibold">33.54€/m²</span>
                </div>
                <div className="flex justify-between">
                  <span>Coeff. entretien :</span>
                  <span className="font-semibold">1.2</span>
                </div>
                <hr className="border-red-300" />
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-xs">
                    <span>145 × 33.54 × 1.2</span>
                    <span>=</span>
                  </div>
                  <div className="flex justify-between font-bold text-red-700">
                    <span>Valeur Locative Cadastrale :</span>
                    <span>5 832€</span>
                  </div>
                  <div className="flex justify-between font-bold text-red-700">
                    <span>Taxe foncière :</span>
                    <span>5 764€</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Calcul corrigé */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h5 className="font-semibold text-green-800 mb-3 text-center">Calcul Corrigé</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Surface :</span>
                  <span className="font-semibold">127.5 m²</span>
                </div>
                <div className="flex justify-between">
                  <span>Tarif cat. 4 :</span>
                  <span className="font-semibold">23.67€/m²</span>
                </div>
                <div className="flex justify-between">
                  <span>Coeff. entretien :</span>
                  <span className="font-semibold">0.65</span>
                </div>
                <hr className="border-green-300" />
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-xs">
                    <span>127.5 × 23.67 × 0.65</span>
                    <span>=</span>
                  </div>
                  <div className="flex justify-between font-bold text-green-700">
                    <span>Valeur Locative Cadastrale :</span>
                    <span>1 962€</span>
                  </div>
                  <div className="flex justify-between font-bold text-green-700">
                    <span>Taxe foncière :</span>
                    <span>1 937€</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Économie */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h5 className="font-semibold text-blue-800 mb-3 text-center">Économie Réalisée</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Différence de Valeur Locative Cadastrale :</span>
                  <span className="font-semibold">3 870€</span>
                </div>
                <div className="flex justify-between">
                  <span>Taux communal :</span>
                  <span className="font-semibold">98.67%</span>
                </div>
                <div className="flex justify-between">
                  <span>Réduction :</span>
                  <span className="font-semibold">66%</span>
                </div>
                <hr className="border-blue-300" />
                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-blue-700 text-lg">
                    <span>Économie/an :</span>
                    <span>3 827€</span>
                  </div>
                  <div className="flex justify-between font-bold text-blue-700">
                    <span>Sur 3 ans :</span>
                    <span>11 481€</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Validation technique */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 text-emerald-800 flex items-center gap-2">
            <FileCheck className="w-4 h-4" />
            Validation Technique du Calcul
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">✓</div>
              <div className="font-semibold text-emerald-700">Surfaces</div>
              <div className="text-emerald-600">Mesurées au laser</div>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">✓</div>
              <div className="font-semibold text-emerald-700">Catégorie</div>
              <div className="text-emerald-600">Grille 1970 officielle</div>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">✓</div>
              <div className="font-semibold text-emerald-700">Coefficient</div>
              <div className="text-emerald-600">Barème réglementaire</div>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">✓</div>
              <div className="font-semibold text-emerald-700">Méthode</div>
              <div className="text-emerald-600">Conforme CGI</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};