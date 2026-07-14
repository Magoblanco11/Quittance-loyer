import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Camera, FileImage, Satellite, Ruler, FileText, Shield, Download } from "lucide-react";

export const TechnicalEvidence = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-slate-600" />
          Pièces Justificatives et Preuves Techniques
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Preuves photographiques */}
        <div>
          <h4 className="font-semibold mb-4 flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-500" />
            Documentation Photographique
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="w-full h-32 bg-slate-200 rounded-lg flex items-center justify-center mb-3 border">
                <div className="text-center text-sm text-muted-foreground">
                  <Camera className="w-6 h-6 mx-auto mb-1" />
                  Façade principale
                  <br />État dégradé visible
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="font-medium">Façade Sud - État dégradé</div>
                <div className="text-muted-foreground">Crépi fissuré, peinture écaillée</div>
                <Badge variant="destructive" className="text-xs">Coefficient 0.6</Badge>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="w-full h-32 bg-slate-200 rounded-lg flex items-center justify-center mb-3 border">
                <div className="text-center text-sm text-muted-foreground">
                  <Camera className="w-6 h-6 mx-auto mb-1" />
                  Toiture
                  <br />Tuiles déplacées
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="font-medium">Toiture - Tuiles dégradées</div>
                <div className="text-muted-foreground">Mousses, tuiles cassées</div>
                <Badge variant="destructive" className="text-xs">Coefficient 0.7</Badge>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="w-full h-32 bg-slate-200 rounded-lg flex items-center justify-center mb-3 border">
                <div className="text-center text-sm text-muted-foreground">
                  <Camera className="w-6 h-6 mx-auto mb-1" />
                  Menuiseries
                  <br />Simple vitrage 1985
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="font-medium">Menuiseries d'origine</div>
                <div className="text-muted-foreground">Bois peint, simple vitrage</div>
                <Badge variant="destructive" className="text-xs">Coefficient 0.8</Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Images satellitaires */}
        <div>
          <h4 className="font-semibold mb-4 flex items-center gap-2">
            <Satellite className="w-4 h-4 text-purple-500" />
            Analyses Satellitaires Google Earth
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <div className="w-full h-40 bg-slate-200 rounded-lg flex items-center justify-center mb-3 border">
                <div className="text-center text-sm text-muted-foreground">
                  <Satellite className="w-8 h-8 mx-auto mb-2" />
                  Vue aérienne Google Earth
                  <br />Résolution 60cm/pixel
                  <br />Date : 15/08/2024
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="font-medium">Mesures Géoréférencées</div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Surface bâtie :</span>
                    <span className="font-semibold">120.3 m²</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Garage :</span>
                    <span className="font-semibold">14.8 m²</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Terrasse :</span>
                    <span className="font-semibold">25.2 m²</span>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-700">Précision ±0.5m</Badge>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="w-full h-40 bg-slate-100 rounded-lg flex items-center justify-center mb-3 border">
                <div className="text-center text-sm text-muted-foreground">
                  <FileImage className="w-8 h-8 mx-auto mb-2" />
                  Archive historique IGN
                  <br />Construction neuve
                  <br />Date : 12/1985
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="font-medium">État Initial 1985</div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Surface identique :</span>
                    <span className="font-semibold">120.3 m²</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Aucune extension :</span>
                    <span className="font-semibold">Confirmé</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Coefficient justifié :</span>
                    <span className="font-semibold">1.0 (neuf)</span>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">Archive officielle</Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Plans et mesures */}
        <div>
          <h4 className="font-semibold mb-4 flex items-center gap-2">
            <Ruler className="w-4 h-4 text-orange-500" />
            Plans et Relevés de Mesures
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <div className="w-full h-48 bg-slate-200 rounded-lg flex items-center justify-center mb-3 border">
                  <div className="text-center text-sm text-muted-foreground">
                    <Ruler className="w-8 h-8 mx-auto mb-2" />
                    Plan cadastral section AB
                    <br />Parcelle 0123
                    <br />Échelle 1/500
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="font-medium">Plan Cadastral Officiel</div>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>• Emprise au sol : 120 m²</li>
                    <li>• Terrain : 350 m²</li>
                    <li>• Recul : 5m en façade</li>
                    <li>• Hauteur : R+1 (7.5m)</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <div className="w-full h-48 bg-slate-200 rounded-lg flex items-center justify-center mb-3 border">
                  <div className="text-center text-sm text-muted-foreground">
                    <FileText className="w-8 h-8 mx-auto mb-2" />
                    Plan architecte 1985
                    <br />Permis PC85-1234
                    <br />Surface habitable
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="font-medium">Plans Architecte d'Origine</div>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>• Surface habitable : 120 m²</li>
                    <li>• 5 pièces principales</li>
                    <li>• Garage : 15 m² (non intégré)</li>
                    <li>• Conforme réalisation</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Documents administratifs */}
        <div>
          <h4 className="font-semibold mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-green-500" />
            Documents Administratifs
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border rounded-lg p-4 text-center">
              <FileText className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <div className="font-medium text-sm mb-1">Permis de Construire</div>
              <div className="text-xs text-muted-foreground mb-2">PC85-1234 (15/03/1985)</div>
              <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">Original</Badge>
            </div>

            <div className="border rounded-lg p-4 text-center">
              <FileText className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <div className="font-medium text-sm mb-1">Déclaration H1</div>
              <div className="text-xs text-muted-foreground mb-2">Cadastre 1987</div>
              <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">Vérifié</Badge>
            </div>

            <div className="border rounded-lg p-4 text-center">
              <FileText className="w-8 h-8 text-orange-500 mx-auto mb-2" />
              <div className="font-medium text-sm mb-1">Matrice Cadastrale</div>
              <div className="text-xs text-muted-foreground mb-2">Évolution 1985-2024</div>
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 text-xs">Analysée</Badge>
            </div>

            <div className="border rounded-lg p-4 text-center">
              <FileText className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <div className="font-medium text-sm mb-1">DPE</div>
              <div className="text-xs text-muted-foreground mb-2">Classe F (348 kWh)</div>
              <Badge variant="destructive" className="text-xs">Performance F</Badge>
            </div>
          </div>
        </div>

        {/* Expertise technique */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 text-blue-800">Rapport d'Expertise Technique</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <h5 className="font-semibold text-blue-700 mb-2">Mesures Laser</h5>
              <ul className="space-y-1 text-blue-600">
                <li>• Précision ±1cm</li>
                <li>• 847 points de mesure</li>
                <li>• Modèle 3D complet</li>
                <li>• Conformité permis</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-blue-700 mb-2">Analyse Matériaux</h5>
              <ul className="space-y-1 text-blue-600">
                <li>• Béton banché 1985</li>
                <li>• Isolation inexistante</li>
                <li>• Simple vitrage d'origine</li>
                <li>• Équipements obsolètes</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-blue-700 mb-2">État de Conservation</h5>
              <ul className="space-y-1 text-blue-600">
                <li>• Vétusté générale 35%</li>
                <li>• Aucune rénovation</li>
                <li>• Entretien minimal</li>
                <li>• Dépréciation avérée</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Pièces annexes */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Download className="w-4 h-4 text-slate-600" />
            Pièces Annexes Disponibles
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h5 className="font-semibold mb-2">Documentation Technique</h5>
              <ul className="space-y-1 text-muted-foreground">
                <li>• 📋 Rapport complet d'expertise (47 pages)</li>
                <li>• 📐 Plans cotés et surfaces détaillées</li>
                <li>• 📷 Reportage photographique (124 photos)</li>
                <li>• 🛰️ Images satellitaires géoréférencées</li>
                <li>• 📊 Analyse comparative de marché</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold mb-2">Documents Administratifs</h5>
              <ul className="space-y-1 text-muted-foreground">
                <li>• 📄 Copies intégrales cadastre</li>
                <li>• 🏛️ Permis de construire et plans</li>
                <li>• 📈 Historique des valeurs locatives</li>
                <li>• ⚖️ Jurisprudences et références légales</li>
                <li>• 💡 Diagnostic énergétique complet</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <Badge variant="outline" className="text-slate-600">
              Ensemble des pièces prêtes pour dépôt administrative
            </Badge>
          </div>
        </div>

        {/* Certification */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 text-green-800 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Certifications et Validations
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-center">
            <div>
              <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-bold">✓</div>
              <div className="font-semibold text-green-700">Expert Assermenté</div>
              <div className="text-green-600">Cour d'Appel Paris</div>
            </div>
            <div>
              <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-bold">✓</div>
              <div className="font-semibold text-green-700">Géomètre Expert</div>
              <div className="text-green-600">Ordre des Géomètres</div>
            </div>
            <div>
              <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-bold">✓</div>
              <div className="font-semibold text-green-700">Diagnostiqueur</div>
              <div className="text-green-600">Certification COFRAC</div>
            </div>
            <div>
              <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-bold">✓</div>
              <div className="font-semibold text-green-700">Conforme DGFIP</div>
              <div className="text-green-600">Méthodes officielles</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};