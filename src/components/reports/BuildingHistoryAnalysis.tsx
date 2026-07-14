import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, FileText, Hammer, Calendar, AlertCircle } from "lucide-react";

export const BuildingHistoryAnalysis = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5 text-purple-500" />
          Historique et Évolution du Bâtiment
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Timeline des événements */}
        <div>
          <h4 className="font-semibold mb-4">Chronologie des Événements</h4>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                1985
              </div>
              <div className="flex-1">
                <h5 className="font-semibold text-green-800">Construction Initiale</h5>
                <p className="text-sm text-green-700 mb-2">Permis de construire PC85-1234 délivré le 15/03/1985</p>
                <ul className="text-xs text-green-600 space-y-1">
                  <li>• Surface habitable : 120 m²</li>
                  <li>• Catégorie fiscale : 4 (maison ordinaire)</li>
                  <li>• Coefficient d'entretien initial : 1.0</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                1987
              </div>
              <div className="flex-1">
                <h5 className="font-semibold text-blue-800">Première Déclaration H1</h5>
                <p className="text-sm text-blue-700 mb-2">Déclaration initiale cadastre - Valeur locative établie</p>
                <ul className="text-xs text-blue-600 space-y-1">
                  <li>• VLC initiale : 2 840€ (6 400 F)</li>
                  <li>• Base cadastre 1970 : 23,67€/m²</li>
                  <li>• Aucune actualisation depuis</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                2003
              </div>
              <div className="flex-1">
                <h5 className="font-semibold text-orange-800">Révision Cadastrale Erronée</h5>
                <p className="text-sm text-orange-700 mb-2">Changement de catégorie sans justification technique</p>
                <ul className="text-xs text-orange-600 space-y-1">
                  <li>• Passage en catégorie 6 (luxueuse)</li>
                  <li>• Surface majorée à 145 m²</li>
                  <li>• Coefficient entretien porté à 1.2</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                2024
              </div>
              <div className="flex-1">
                <h5 className="font-semibold text-red-800">État Actuel Dégradé</h5>
                <p className="text-sm text-red-700 mb-2">Vétusté importante non prise en compte</p>
                <ul className="text-xs text-red-600 space-y-1">
                  <li>• Aucun rafraîchissement depuis 39 ans</li>
                  <li>• Isolation inexistante (normes 1985)</li>
                  <li>• Coefficient entretien maintenu à 1.2</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Documents administratifs */}
        <div>
          <h4 className="font-semibold mb-3">Documents Administratifs Analysés</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-blue-500" />
                <span className="font-medium">Permis de Construire (1985)</span>
                <Badge variant="secondary" className="bg-green-100 text-green-700">Vérifié</Badge>
              </div>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• N° PC85-1234</li>
                <li>• Surface autorisée : 120 m²</li>
                <li>• Hauteur : R+1</li>
                <li>• Matériaux : Béton/Brique</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-purple-500" />
                <span className="font-medium">Matrice Cadastrale</span>
                <Badge variant="secondary" className="bg-green-100 text-green-700">Analysée</Badge>
              </div>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Parcelle AB 0123</li>
                <li>• Evolution cat. 4 → 6 (2003)</li>
                <li>• Surf. 120 → 145 m² (2003)</li>
                <li>• Pas de travaux déclarés</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Hammer className="w-4 h-4 text-orange-500" />
                <span className="font-medium">Historique des Travaux</span>
                <Badge variant="secondary" className="bg-orange-100 text-orange-700">Incomplet</Badge>
              </div>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Aucune DP déclarée</li>
                <li>• Pas de rénovation énergétique</li>
                <li>• Entretien minimal visible</li>
                <li>• Vétusté progressive</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-green-500" />
                <span className="font-medium">Grille Tarifaire 1970</span>
                <Badge variant="secondary" className="bg-green-100 text-green-700">Référence</Badge>
              </div>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Catégorie 4 : 23,67€/m²</li>
                <li>• Zone II Paris 16e</li>
                <li>• Coeff. entretien moyen : 0.8</li>
                <li>• Base légale 1970</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Analyse comparative */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-slate-600" />
            Analyse Comparative de l'Évolution
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <h5 className="font-semibold text-green-700 mb-2">1985 - État Neuf</h5>
              <ul className="space-y-1 text-green-600">
                <li>• Catégorie 4 (correcte)</li>
                <li>• 120 m² (exacte)</li>
                <li>• Coeff. 1.0 (justifié)</li>
                <li>• VLC : 2 840€</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-orange-700 mb-2">2003 - Révision</h5>
              <ul className="space-y-1 text-orange-600">
                <li>• Catégorie 6 (injustifiée)</li>
                <li>• 145 m² (surévaluée)</li>
                <li>• Coeff. 1.2 (inadéquat)</li>
                <li>• VLC : 4 280€</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-red-700 mb-2">2024 - Réalité</h5>
              <ul className="space-y-1 text-red-600">
                <li>• Catégorie 4 (correcte)</li>
                <li>• 120 m² (réelle)</li>
                <li>• Coeff. 0.65 (vétusté)</li>
                <li>• VLC : 1 847€</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Sources et références */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold mb-2 text-blue-800">Sources et Références Légales</h4>
          <ul className="text-sm space-y-1 text-blue-700">
            <li>• Archives municipales Paris 16e - Service urbanisme</li>
            <li>• Cadastre DGFiP - Consultation matrice 1985-2024</li>
            <li>• Instruction fiscale 6 E-5-11 (évaluation bâtiments)</li>
            <li>• Grille tarifaire DGFIP 1970 - Zone II Paris</li>
            <li>• Code général des impôts art. 1388 et suivants</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};