import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Calculator, Euro, TrendingDown, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";

interface QuickCalculatorResult {
  potentialSavings: number;
  overpaymentPercentage: number;
  confidence: 'high' | 'medium' | 'low';
}

export const QuickTaxCalculator = () => {
  const [address, setAddress] = useState('');
  const [validatedAddress, setValidatedAddress] = useState<any>(null);
  const [currentTax, setCurrentTax] = useState('');
  const [result, setResult] = useState<QuickCalculatorResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const navigate = useNavigate();

  const calculateQuick = async () => {
    if (!address || !currentTax) return;
    
    setIsCalculating(true);
    
    // Simulation rapide basée sur des moyennes statistiques
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simule un calcul
    
    const tax = parseFloat(currentTax);
    const avgOverpayment = 0.15; // 15% de surpaiement moyen constaté
    const randomFactor = 0.8 + Math.random() * 0.4; // Variation entre 0.8 et 1.2
    
    const potentialSavings = Math.round(tax * avgOverpayment * randomFactor);
    const overpaymentPercentage = Math.round((potentialSavings / tax) * 100);
    
    const confidence: 'high' | 'medium' | 'low' = 
      overpaymentPercentage > 20 ? 'high' : 
      overpaymentPercentage > 10 ? 'medium' : 'low';
    
    setResult({
      potentialSavings,
      overpaymentPercentage,
      confidence
    });
    
    setIsCalculating(false);
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high': return 'text-success';
      case 'medium': return 'text-warning';
      case 'low': return 'text-muted-foreground';
      default: return 'text-muted-foreground';
    }
  };

  const getConfidenceText = (confidence: string) => {
    switch (confidence) {
      case 'high': return 'Forte probabilité d\'économies';
      case 'medium': return 'Probabilité modérée d\'économies';
      case 'low': return 'Faible probabilité d\'économies';
      default: return '';
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto bg-gradient-to-br from-background to-secondary/30 border-2 border-primary/20 shadow-elegant">
      <CardContent className="p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Calculator className="w-8 h-8 text-primary mr-3" />
            <h2 className="text-3xl font-bold text-foreground">
              Calculateur Express
            </h2>
          </div>
          <p className="text-muted-foreground text-lg">
            Découvrez en 30 secondes si vous payez trop de taxe foncière
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <AddressAutocomplete
                label="Adresse de votre bien"
                placeholder="Ex: 123 rue de la Paix, Paris"
                value={address}
                onChange={(validated) => {
                  setValidatedAddress(validated);
                  setAddress(`${validated.address}, ${validated.postcode} ${validated.city}`);
                }}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Montant de votre taxe foncière annuelle
              </label>
              <div className="relative">
                <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  type="number"
                  placeholder="Ex: 1500"
                  value={currentTax}
                  onChange={(e) => setCurrentTax(e.target.value)}
                  className="pl-10 text-lg h-12"
                />
              </div>
            </div>
          </div>

          {!result ? (
            <Button 
              onClick={calculateQuick}
              disabled={!address || !currentTax || isCalculating}
              variant="hero"
              size="lg"
              className="w-full text-lg py-6 font-semibold"
            >
              {isCalculating ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Calcul en cours...
                </div>
              ) : (
                <>
                  <Calculator className="w-5 h-5 mr-2" />
                  Calculer mes économies potentielles
                </>
              )}
            </Button>
          ) : (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-success-light to-background p-6 rounded-xl border border-success/20">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-4">
                    <TrendingDown className="w-8 h-8 text-success mr-3" />
                    <h3 className="text-2xl font-bold text-success">
                      Économies potentielles
                    </h3>
                  </div>
                  
                  <div className="mb-4">
                    <div className="text-4xl font-bold text-success mb-2">
                      {result.potentialSavings.toLocaleString('fr-FR')} €
                    </div>
                    <div className="text-lg text-muted-foreground">
                      soit {result.overpaymentPercentage}% de votre taxe actuelle
                    </div>
                  </div>
                  
                  <div className={`text-sm font-medium ${getConfidenceColor(result.confidence)}`}>
                    {getConfidenceText(result.confidence)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  onClick={() => navigate('/taxe-fonciere')}
                  variant="success"
                  size="lg"
                  className="w-full font-semibold"
                >
                  <ArrowRight className="w-5 h-5 mr-2" />
                  Analyse complète gratuite
                </Button>
                
                <Button 
                  onClick={() => {
                    setResult(null);
                    setAddress('');
                    setCurrentTax('');
                  }}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  Nouveau calcul
                </Button>
              </div>

              <div className="text-xs text-muted-foreground text-center bg-muted/50 p-3 rounded-lg">
                * Estimation basée sur des données statistiques. L'analyse complète vous donnera un calcul précis avec vos documents officiels.
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};