import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, FileText, Scale, BookOpen } from "lucide-react";

export const CalculationMethodology = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-indigo-500" />
          Méthodologie de Calcul - Base Légale 1970
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Principe général */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <h4 className="font-semibold text-indigo-800 mb-3">Principe de Calcul de la Valeur Locative Cadastrale</h4>
          <div className="text-sm text-indigo-700 space-y-2">
            <p className="font-medium">Valeur Locative Cadastrale 1970 = Surface pondérée totale × Tarif au m²</p>
            <p>Où : Surface pondérée totale = (Surface brute × Correctif d'ensemble) + Équivalences superficielles</p>
            <p className="font-medium">Correctif d'ensemble = Coefficient d'entretien + Situation générale + Situation particulière</p>
            <p className="text-xs">Formule officielle ADDITIVE (IDL 2025-19-106-2 p.24) - Ex: 1,20 + 0 + 0,05 = 1,25</p>
            <p>Référence légale : Articles 324 P, Q, R, S de l'annexe III au CGI</p>
          </div>
        </div>

        {/* Décomposition du calcul */}
        <div>
          <h4 className="font-semibold mb-4">Décomposition Détaillée du Calcul</h4>
          
          {/* Étape 1: Surface */}
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h5 className="font-semibold text-purple-700 mb-3 flex items-center gap-2">
                <Scale className="w-4 h-4" />
                Étape 1 : Détermination de la Surface
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h6 className="font-medium mb-2">Surface Prise en Compte (Erreur)</h6>
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Surface principale :</span>
                        <span className="font-semibold text-red-700">145 m²</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pondération :</span>
                        <span className="font-semibold">× 1.0</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Annexes (garage) :</span>
                        <span className="font-semibold text-red-700">0 m²</span>
                      </div>
                      <hr className="border-red-300" />
                      <div className="flex justify-between font-bold text-red-700">
                        <span>Total pondéré :</span>
                        <span>145 m²</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h6 className="font-medium mb-2">Surface Réelle (Correction)</h6>
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Surface principale :</span>
                        <span className="font-semibold text-green-700">120 m²</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pondération :</span>
                        <span className="font-semibold">× 1.0</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Annexes (garage) :</span>
                        <span className="font-semibold text-green-700">15 m² × 0.5</span>
                      </div>
                      <hr className="border-green-300" />
                      <div className="flex justify-between font-bold text-green-700">
                        <span>Total pondéré :</span>
                        <span>127.5 m²</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Étape 2: Tarif */}
            <div className="border rounded-lg p-4">
              <h5 className="font-semibold text-blue-700 mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Étape 2 : Application du Tarif au m²
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <h6 className="font-medium mb-2">Catégorie Appliquée (Erreur)</h6>
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Catégorie :</span>
                        <span className="font-semibold text-red-700">6</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Description :</span>
                        <span className="text-xs text-red-600">Maison luxueuse</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tarif 1970 :</span>
                        <span className="font-semibold text-red-700">33.54€/m²</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h6 className="font-medium mb-2">Catégorie Correcte</h6>
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Catégorie :</span>
                        <span className="font-semibold text-green-700">4</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Description :</span>
                        <span className="text-xs text-green-600">Maison ordinaire</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tarif 1970 :</span>
                        <span className="font-semibold text-green-700">23.67€/m²</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h6 className="font-medium mb-2">Justification Légale</h6>
                  <div className="bg-blue-50 border border-blue-200 rounded p-3">
                    <ul className="text-xs text-blue-600 space-y-1">
                      <li>• Construction 1985</li>
                      <li>• Matériaux standard</li>
                      <li>• Pas d'équipements luxueux</li>
                      <li>• Référence grille 1970</li>
                      <li>• Instruction 6E-5-11</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Étape 3: Coefficient d'entretien */}
            <div className="border rounded-lg p-4">
              <h5 className="font-semibold text-orange-700 mb-3 flex items-center gap-2">
                <Calculator className="w-4 h-4" />
                Étape 3 : Coefficient d'Entretien
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h6 className="font-medium mb-2">Coefficient Appliqué (Erreur)</h6>
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Coefficient :</span>
                        <span className="font-semibold text-red-700">1.2</span>
                      </div>
                      <div className="text-xs text-red-600">
                        Qualifie un bien en excellent état, récemment rénové, équipements modernes
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h6 className="font-medium mb-2">Coefficient Justifié</h6>
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Coefficient :</span>
                        <span className="font-semibold text-green-700">0.65</span>
                      </div>
                      <div className="text-xs text-green-600">
                        Reflète la vétusté, absence d'isolation, équipements obsolètes
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 bg-orange-50 border border-orange-200 rounded p-3">
                <h6 className="font-medium text-orange-800 mb-2">Barème Officiel d'Entretien (Article 324 P annexe III CGI)</h6>
                <div className="grid grid-cols-5 gap-2 text-xs">
                  <div className="text-center">
                    <div className="font-semibold text-green-700">1.20</div>
                    <div className="text-green-600">Excellent</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-blue-700">1.10</div>
                    <div className="text-blue-600">Bon</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-yellow-700">1.00</div>
                    <div className="text-yellow-600">Assez bon</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-orange-700">0.90</div>
                    <div className="text-orange-600">Passable</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-red-700">0.80</div>
                    <div className="text-red-600">Médiocre</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Calculs finaux */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="font-semibold mb-4">Calculs Finaux Comparatifs</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="font-semibold text-red-700 mb-3">Calcul Actuel (Erroné)</h5>
              <div className="space-y-2 text-sm font-mono">
                <div>Surface : 145 m²</div>
                <div>× Tarif catégorie 6 : 33.54€/m²</div>
                <div>× Coefficient entretien : 1.2</div>
                <div>× Coefficient situation : 1.0</div>
                <hr className="border-red-300" />
                <div className="font-bold text-red-700">= 5 832€/an</div>
                <div className="text-xs text-red-600">Taxe foncière : 5 764€</div>
              </div>
            </div>
            
            <div>
              <h5 className="font-semibold text-green-700 mb-3">Calcul Corrigé</h5>
              <div className="space-y-2 text-sm font-mono">
                <div>Surface : 127.5 m²</div>
                <div>× Tarif catégorie 4 : 23.67€/m²</div>
                <div>× Coefficient entretien : 0.65</div>
                <div>× Coefficient situation : 1.0</div>
                <hr className="border-green-300" />
                <div className="font-bold text-green-700">= 1 962€/an</div>
                <div className="text-xs text-green-600">Taxe foncière : 1 937€</div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-blue-100 border border-blue-300 rounded text-center">
            <div className="font-bold text-blue-800">Économie annuelle : 3 827€</div>
            <div className="text-sm text-blue-700">Réduction de 66% de la taxe foncière</div>
          </div>
        </div>

        {/* Références légales */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-gray-600" />
            Références Légales et Réglementaires
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div>
              <h5 className="font-semibold mb-2">Code Général des Impôts</h5>
              <ul className="space-y-1">
                <li>• Article 1388 : Base d'évaluation</li>
                <li>• Article 1389 : Méthode comparative</li>
                <li>• Article 1390 : Coefficient d'entretien</li>
                <li>• Article 1391 : Catégories de locaux</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold mb-2">Instructions Fiscales</h5>
              <ul className="space-y-1">
                <li>• 6E-5-11 : Évaluation des propriétés bâties</li>
                <li>• 6E-5-21 : Coefficient d'entretien</li>
                <li>• 6E-2-11 : Révisions de valeurs locatives</li>
                <li>• Grille tarifaire officielle 1970</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};