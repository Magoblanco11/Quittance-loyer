import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SEOHead } from "@/components/SEOHead";
import { 
  Code2, 
  Building2, 
  Home, 
  Briefcase, 
  TrendingUp, 
  Shield,
  Check,
  Zap,
  ArrowRight,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { trackB2BContact } from "@/lib/analyticsService";

export default function API() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const features = [
    {
      icon: TrendingUp,
      title: "TaxRisk Score",
      description: "Score de risque fiscal de 0 à 100 basé sur l'analyse de la valeur locative cadastrale."
    },
    {
      icon: Zap,
      title: "Estimation instantanée",
      description: "Calcul du trop-perçu potentiel en quelques secondes, avec comparaison aux biens similaires."
    },
    {
      icon: Shield,
      title: "Données fiables",
      description: "Basé sur les données officielles DGFIP, DPE, et les transactions immobilières."
    }
  ];

  const useCases = [
    {
      icon: Building2,
      title: "Notaires",
      description: "Intégrez le score de risque fiscal dans vos diagnostics pré-transaction. Valorisez votre conseil auprès de vos clients acquéreurs.",
      benefit: "Différenciation concurrentielle"
    },
    {
      icon: Home,
      title: "Agents immobiliers",
      description: "Offrez un service exclusif à vos clients vendeurs et acquéreurs. Identifiez les économies potentielles sur la taxe foncière.",
      benefit: "Fidélisation client"
    },
    {
      icon: Briefcase,
      title: "Conseillers en Gestion de Patrimoine",
      description: "Optimisez la fiscalité immobilière de vos clients. Intégrez l'analyse dans vos bilans patrimoniaux.",
      benefit: "Valeur ajoutée conseil"
    }
  ];

  const pricingPlans = [
    {
      name: "Découverte",
      price: "Gratuit",
      requests: "10 requêtes/mois",
      features: ["TaxRisk Score", "Support email", "Documentation API"],
      highlighted: false
    },
    {
      name: "Pro",
      price: "49€/mois",
      requests: "100 requêtes/mois",
      features: ["TaxRisk Score", "Estimation trop-perçu", "Données comparatives", "Support prioritaire"],
      highlighted: true
    },
    {
      name: "Business",
      price: "Sur devis",
      requests: "Illimité",
      features: ["Toutes fonctionnalités", "Intégration sur mesure", "Account manager dédié", "SLA garanti"],
      highlighted: false
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          name: formData.name,
          email: formData.email,
          subject: `[B2B API] Demande de ${formData.company || 'Non spécifié'}`,
          message: `Téléphone: ${formData.phone || 'Non renseigné'}\n\n${formData.message}`
        });

      if (error) throw error;

      trackB2BContact(formData.company);
      setIsSubmitted(true);
      toast({
        title: "Demande envoyée !",
        description: "Notre équipe commerciale vous contactera sous 24-48h.",
      });
    } catch (error) {
      console.error('Error submitting B2B request:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Une erreur est survenue. Veuillez réessayer.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead title="API TaxRisk Score — MaTaxeFoncière pour Professionnels" description="Intégrez notre API d'analyse fiscale immobilière : TaxRisk Score, estimation de trop-perçu, données DGFIP. Pour banques, assureurs et proptech." />
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-4">
              <Code2 className="w-3 h-3 mr-1" />
              API B2B
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Intégrez le <span className="text-primary">TaxRisk Score</span> dans vos outils
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              API d'analyse fiscale immobilière pour les professionnels. 
              Évaluez le risque de surévaluation de la taxe foncière en temps réel.
            </p>
            <Button size="lg" asChild>
              <a href="#contact">
                Demander un accès
                <ArrowRight className="w-4 h-4 ml-2" />
              </a>
            </Button>
          </div>
        </section>

        {/* Provisional notice */}
        <section className="container mx-auto px-4 pb-8">
          <div className="max-w-4xl mx-auto">
            <Alert className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                <strong>Offre en préparation</strong> - L'API est actuellement en développement. 
                Inscrivez-vous pour être informé du lancement et bénéficier d'un accès prioritaire.
              </AlertDescription>
            </Alert>
          </div>
        </section>

        {/* Features */}
        <section className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Fonctionnalités de l'API</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <Card key={index}>
                  <CardContent className="pt-6">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-4">Cas d'usage</h2>
              <p className="text-center text-muted-foreground mb-12">
                L'API TaxRisk Score s'intègre dans vos outils métier existants
              </p>
              <div className="grid md:grid-cols-3 gap-6">
                {useCases.map((useCase, index) => (
                  <Card key={index} className="relative overflow-hidden">
                    <div className="absolute top-0 right-0 px-3 py-1 bg-primary/10 rounded-bl-lg">
                      <span className="text-xs font-medium text-primary">{useCase.benefit}</span>
                    </div>
                    <CardContent className="pt-10">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <useCase.icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{useCase.title}</h3>
                      <p className="text-sm text-muted-foreground">{useCase.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-4">Tarifs indicatifs</h2>
            <p className="text-center text-muted-foreground mb-12">
              Des formules adaptées à votre volume d'utilisation
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              {pricingPlans.map((plan, index) => (
                <Card 
                  key={index} 
                  className={plan.highlighted ? "border-primary shadow-lg relative" : ""}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge>Recommandé</Badge>
                    </div>
                  )}
                  <CardHeader className="text-center">
                    <CardTitle>{plan.name}</CardTitle>
                    <div className="mt-4">
                      <span className="text-3xl font-bold">{plan.price}</span>
                    </div>
                    <CardDescription>{plan.requests}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground mt-8">
              * Tarifs susceptibles d'évoluer. Contactez-nous pour un devis personnalisé.
            </p>
          </div>
        </section>

        {/* API Preview */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-12">Aperçu de l'API</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-mono">Requête</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-background p-4 rounded-lg overflow-x-auto text-xs">
{`POST /api/v1/risk-score
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

{
  "address": "15 rue de la Paix",
  "postal_code": "75002",
  "city": "Paris",
  "surface": 75,
  "property_type": "apartment"
}`}
                    </pre>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-mono">Réponse</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-background p-4 rounded-lg overflow-x-auto text-xs">
{`{
  "tax_risk_score": 72,
  "risk_level": "high",
  "estimated_overpayment": 450,
  "estimated_overpayment_range": {
    "min": 320,
    "max": 580
  },
  "confidence": 0.85,
  "similar_properties_count": 23
}`}
                    </pre>
                  </CardContent>
                </Card>
              </div>
              <p className="text-center text-sm text-muted-foreground mt-8">
                Documentation complète disponible après obtention de l'accès API
              </p>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section id="contact" className="container mx-auto px-4 py-16">
          <div className="max-w-xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-4">Demander un accès</h2>
            <p className="text-center text-muted-foreground mb-8">
              Remplissez le formulaire ci-dessous, notre équipe vous contactera sous 24-48h
            </p>

            <Card>
              <CardContent className="pt-6">
                {isSubmitted ? (
                  <div className="text-center py-8">
                    <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Demande envoyée !</h3>
                    <p className="text-muted-foreground">
                      Notre équipe commerciale vous contactera très prochainement.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nom complet *</Label>
                        <Input
                          id="name"
                          required
                          placeholder="Jean Dupont"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="company">Société</Label>
                        <Input
                          id="company"
                          placeholder="Nom de votre entreprise"
                          value={formData.company}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email professionnel *</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          placeholder="jean@entreprise.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Téléphone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="06 12 34 56 78"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Votre projet</Label>
                      <Textarea
                        id="message"
                        placeholder="Décrivez brièvement votre besoin et votre volume estimé..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        rows={4}
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? "Envoi en cours..." : "Demander un accès"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
