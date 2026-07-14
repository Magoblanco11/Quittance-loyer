import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Thermometer, Zap, Droplets, Wind, AlertTriangle, TrendingDown } from "lucide-react";

export const DPEAnalysis = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Thermometer className="w-5 h-5 text-red-500" />
          Analyse DPE - Performance Énergétique
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* DPE synthétique */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-semibold">Étiquette Énergétique</h4>
            <div className="bg-gradient-to-r from-green-500 via-yellow-500 via-orange-500 to-red-500 p-4 rounded-lg">
              <div className="grid grid-cols-7 gap-1 text-white text-xs font-bold text-center">
                <div className="bg-black/20 rounded p-1">A</div>
                <div className="bg-black/20 rounded p-1">B</div>
                <div className="bg-black/20 rounded p-1">C</div>
                <div className="bg-black/20 rounded p-1">D</div>
                <div className="bg-black/20 rounded p-1">E</div>
                <div className="bg-white text-black rounded p-1 ring-2 ring-black">F</div>
                <div className="bg-black/20 rounded p-1">G</div>
              </div>
              <div className="text-center text-white font-bold mt-2">
                348 kWh/m².an
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Classe F - Performance énergétique très faible
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Émissions GES</h4>
            <div className="bg-gradient-to-r from-purple-500 via-blue-500 via-green-500 via-yellow-500 via-orange-500 to-red-500 p-4 rounded-lg">
              <div className="grid grid-cols-7 gap-1 text-white text-xs font-bold text-center">
                <div className="bg-black/20 rounded p-1">A</div>
                <div className="bg-black/20 rounded p-1">B</div>
                <div className="bg-black/20 rounded p-1">C</div>
                <div className="bg-black/20 rounded p-1">D</div>
                <div className="bg-black/20 rounded p-1">E</div>
                <div className="bg-white text-black rounded p-1 ring-2 ring-black">F</div>
                <div className="bg-black/20 rounded p-1">G</div>
              </div>
              <div className="text-center text-white font-bold mt-2">
                72 kg CO2/m².an
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Classe F - Émissions importantes
            </p>
          </div>
        </div>

        {/* Détail des consommations */}
        <div>
          <h4 className="font-semibold mb-3">Répartition des Consommations Énergétiques</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-red-500" />
                  <span className="font-medium">Chauffage</span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-red-700">245 kWh/m².an</div>
                  <div className="text-xs text-red-600">70% du total</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">Eau chaude</span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-blue-700">68 kWh/m².an</div>
                  <div className="text-xs text-blue-600">19% du total</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  <span className="font-medium">Électricité</span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-yellow-700">35 kWh/m².an</div>
                  <div className="text-xs text-yellow-600">11% du total</div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h5 className="font-semibold text-orange-800 mb-2">Facteurs de Surconsommation</h5>
                <ul className="text-sm text-orange-700 space-y-1">
                  <li>• Isolation inexistante (murs et toiture)</li>
                  <li>• Ponts thermiques importants</li>
                  <li>• Menuiseries simple vitrage</li>
                  <li>• Système de chauffage obsolète</li>
                  <li>• Ventilation défaillante</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Analyse technique détaillée */}
        <div>
          <h4 className="font-semibold mb-3">Analyse Technique des Déperditions</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Wind className="w-4 h-4 text-blue-500" />
                <span className="font-medium">Enveloppe Thermique</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Murs :</span>
                  <span className="font-semibold text-red-600">U = 1.8 W/m².K</span>
                </div>
                <div className="flex justify-between">
                  <span>Toiture :</span>
                  <span className="font-semibold text-red-600">U = 2.1 W/m².K</span>
                </div>
                <div className="flex justify-between">
                  <span>Menuiseries :</span>
                  <span className="font-semibold text-red-600">U = 5.8 W/m².K</span>
                </div>
                <div className="flex justify-between">
                  <span>Sol :</span>
                  <span className="font-semibold text-orange-600">U = 1.2 W/m².K</span>
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Thermometer className="w-4 h-4 text-orange-500" />
                <span className="font-medium">Système de Chauffage</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Type :</span>
                  <span className="font-semibold">Chaudière fioul</span>
                </div>
                <div className="flex justify-between">
                  <span>Année :</span>
                  <span className="font-semibold text-red-600">1985</span>
                </div>
                <div className="flex justify-between">
                  <span>Rendement :</span>
                  <span className="font-semibold text-red-600">65%</span>
                </div>
                <div className="flex justify-between">
                  <span>Régulation :</span>
                  <span className="font-semibold text-red-600">Manuelle</span>
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Wind className="w-4 h-4 text-green-500" />
                <span className="font-medium">Ventilation</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Type :</span>
                  <span className="font-semibold text-red-600">Naturelle</span>
                </div>
                <div className="flex justify-between">
                  <span>Étanchéité :</span>
                  <span className="font-semibold text-red-600">Q4 {'>'} 10</span>
                </div>
                <div className="flex justify-between">
                  <span>Renouvellement :</span>
                  <span className="font-semibold text-red-600">Non maîtrisé</span>
                </div>
                <div className="flex justify-between">
                  <span>Récupération :</span>
                  <span className="font-semibold text-red-600">Aucune</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Impact sur l'évaluation fiscale */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 text-red-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Impact sur l'Évaluation Fiscale
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h5 className="font-semibold text-red-700 mb-2">Performance Énergétique Dégradée</h5>
              <ul className="space-y-1 text-red-600">
                <li>• Classe F : coefficient de dévalorisation -25%</li>
                <li>• Coût chauffage 4x supérieur au standard</li>
                <li>• Inconfort thermique majeur</li>
                <li>• Obsolescence énergétique avérée</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-red-700 mb-2">Correction Coefficient d'Entretien</h5>
              <ul className="space-y-1 text-red-600">
                <li>• Coefficient appliqué : 1.2 (surprenant)</li>
                <li>• Performance réelle : classe F</li>
                <li>• Coefficient justifié : 0.6 maximum</li>
                <li>• Écart injustifié : +100%</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Recommandations et coûts */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 text-blue-800 flex items-center gap-2">
            <TrendingDown className="w-4 h-4" />
            Estimation Coûts de Mise aux Normes
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-700">85 000€</div>
              <div className="text-blue-600">Rénovation complète</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-700">45 000€</div>
              <div className="text-blue-600">Isolation + menuiseries</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-700">15 000€</div>
              <div className="text-blue-600">Chauffage moderne</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-700">8 000€</div>
              <div className="text-blue-600">VMC double flux</div>
            </div>
          </div>
          <p className="text-xs text-blue-600 mt-3 text-center">
            Coûts démontrant l'obsolescence du bien et justifiant un coefficient d'entretien fortement déprécié
          </p>
        </div>
      </CardContent>
    </Card>
  );
};