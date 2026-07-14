import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Home, Building2, ArrowRight } from "lucide-react";
import { HabitationVLCForm } from "@/components/HabitationVLCForm";
import { ProfessionnelRVLForm } from "@/components/ProfessionnelRVLForm";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
type PropertyCategory = 'habitation' | 'professionnel' | null;
export default function PropertyTax() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type');
  const presetCategory: PropertyCategory =
    initialType === 'habitation' || initialType === 'professionnel' ? initialType : null;
  const [selectedCategory, setSelectedCategory] = useState<PropertyCategory>(presetCategory);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const navigate = useNavigate();
  const handleAuthRequired = () => {
    setShowAuthPrompt(true);
  };

  // Show auth prompt if needed
  if (showAuthPrompt) {
    return <div className="min-h-screen bg-background pt-16">
        <SEOHead title="Simulateur Valeur Locative Cadastrale 1970 — MaTaxeFoncière" description="Recalculez votre valeur locative cadastrale selon la méthode officielle DGFIP. Simulateur gratuit pour vérifier votre taxe foncière." />
        <SchemaOrg type="WebApplication" />
        <Header />
        
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <Card className="shadow-elegant">
              <CardHeader>
                <CardTitle className="text-2xl">Connexion requise</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Pour continuer l'analyse de votre taxe foncière, veuillez vous connecter ou créer un compte.
                </p>
                <div className="flex gap-4 justify-center">
                  <Button variant="hero" onClick={() => navigate('/auth')}>
                    Se connecter / S'inscrire
                  </Button>
                  <Button variant="outline" onClick={() => setShowAuthPrompt(false)}>
                    Retour au formulaire
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>

        <Footer />
      </div>;
  }

  // Si une catégorie est sélectionnée, afficher le formulaire correspondant
  if (selectedCategory) {
    return <div className="min-h-screen bg-background pt-16">
        <SEOHead title="Simulateur Valeur Locative Cadastrale 1970 — MaTaxeFoncière" description="Recalculez votre valeur locative cadastrale selon la méthode officielle DGFIP. Simulateur gratuit pour vérifier votre taxe foncière." />
        <SchemaOrg type="WebApplication" />
        <Header />
        
        <main className="container mx-auto px-4 py-8">
          <Button variant="ghost" onClick={() => setSelectedCategory(null)} className="mb-4">
            ← Retour au choix du type de local
          </Button>
          
          {selectedCategory === 'habitation' ? <HabitationVLCForm /> : <ProfessionnelRVLForm />}
        </main>

        <Footer />
      </div>;
  }

  // Page de sélection du type de local
  return <div className="min-h-screen bg-background pt-16">
      <SEOHead title="Simulateur Valeur Locative Cadastrale 1970 — MaTaxeFoncière" description="Recalculez votre valeur locative cadastrale selon la méthode officielle DGFIP. Simulateur gratuit pour vérifier votre taxe foncière." />
      <SchemaOrg type="WebApplication" />
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Analyse de Taxe Foncière
            </h1>
            <h2 className="text-xl font-normal text-muted-foreground mb-8">
              Découvrez si vous payez trop et récupérez votre argent
            </h2>
            
            <div className="bg-gradient-to-r from-success-light to-accent/10 p-4 rounded-xl border border-success/20 max-w-2xl mx-auto">
              <p className="text-sm font-medium text-success whitespace-pre-line">
                ✓ Analyse 100% gratuite •  ✓ Commission uniquement si vous gagnez {"\n"}
                •  Aucun envoi aux impôts sans votre accord
              </p>
            </div>
          </div>
          
          {/* Sélecteur du type de local */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-center mb-6">
              Quel type de bien souhaitez-vous analyser ?
            </h2>
            <p className="text-center text-muted-foreground mb-8">
              La méthode de calcul diffère selon le type de local
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Locaux d'habitation */}
            <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-primary/50 group" onClick={() => setSelectedCategory('habitation')}>
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                  <Home className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl">Locaux d'habitation</CardTitle>
                <CardDescription>
                  Maisons individuelles et appartements
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Méthode de la Valeur Locative Cadastrale 1970</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Surface pondérée + équivalences de confort</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Coefficients d'actualisation départementaux</span>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  Analyser mon logement
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
            
            {/* Locaux professionnels */}
            <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-accent/50 group" onClick={() => setSelectedCategory('professionnel')}>
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-accent/20 transition-colors">
                  <Building2 className="w-8 h-8 text-accent" />
                </div>
                <CardTitle className="text-xl">Locaux professionnels</CardTitle>
                <CardDescription>
                  Commerces, bureaux, locaux industriels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <span className="text-accent">•</span>
                    <span>Méthode RVL (Révision des Valeurs Locatives)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-accent">•</span>
                    <span>Tarif au m² par secteur géographique</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-accent">•</span>
                    <span>Coefficient de localisation et neutralisation</span>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                  Analyser mon local professionnel
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
          
          {/* Info sur les méthodes */}
          <div className="mt-12 bg-muted/50 rounded-xl p-6 border">
            <h3 className="font-semibold mb-3">Pourquoi deux méthodes différentes ?</h3>
            <p className="text-sm text-muted-foreground">
              <strong>VLC 1970</strong> s'applique aux locaux d'habitation et utilise des valeurs de référence de 1970, 
              actualisées chaque année par des coefficients départementaux.
              <br /><br />
              <strong>RVL</strong> (Révision des Valeurs Locatives) s'applique aux locaux professionnels depuis 2017 
              et utilise des tarifs au m² mis à jour régulièrement selon les loyers du marché.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>;
}