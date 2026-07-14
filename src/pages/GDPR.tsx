import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  Eye, 
  Edit3, 
  Trash2, 
  Download, 
  Ban, 
  FileText,
  Mail,
  ExternalLink,
  CheckCircle2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/SEOHead";
import { supabase } from "@/integrations/supabase/client";

export default function GDPR() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    email: "",
    requestType: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const rights = [
    {
      icon: Eye,
      title: "Droit d'accès",
      description: "Obtenir une copie de toutes les données personnelles que nous détenons sur vous."
    },
    {
      icon: Edit3,
      title: "Droit de rectification",
      description: "Demander la correction de données personnelles inexactes ou incomplètes."
    },
    {
      icon: Trash2,
      title: "Droit à l'effacement",
      description: "Demander la suppression de vos données personnelles dans certaines conditions."
    },
    {
      icon: Download,
      title: "Droit à la portabilité",
      description: "Recevoir vos données dans un format structuré et couramment utilisé."
    },
    {
      icon: Ban,
      title: "Droit d'opposition",
      description: "Vous opposer au traitement de vos données pour des motifs légitimes."
    },
    {
      icon: FileText,
      title: "Droit à la limitation",
      description: "Demander la limitation du traitement de vos données dans certains cas."
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          name: "Demande RGPD",
          email: formData.email,
          subject: `RGPD - ${formData.requestType}`,
          message: formData.message
        });

      if (error) throw error;

      setIsSubmitted(true);
      toast({
        title: "Demande envoyée",
        description: "Votre demande a été enregistrée. Nous vous répondrons sous 30 jours maximum.",
      });
    } catch (error) {
      console.error('Error submitting GDPR request:', error);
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
      <SEOHead title="Vos Droits RGPD — MaTaxeFoncière" description="Exercez vos droits RGPD : accès, rectification, suppression de vos données personnelles sur MaTaxeFoncière.fr." />
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold mb-4">Vos droits RGPD</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Conformément au Règlement Général sur la Protection des Données (RGPD), 
              vous disposez de droits sur vos données personnelles.
            </p>
          </div>

          {/* Vos droits */}
          <Card>
            <CardHeader>
              <CardTitle>Vos droits sur vos données</CardTitle>
              <CardDescription>
                Le RGPD vous confère les droits suivants concernant vos données personnelles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                {rights.map((right, index) => (
                  <div key={index} className="flex gap-3 p-4 rounded-lg bg-muted/50">
                    <div className="flex-shrink-0">
                      <right.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{right.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {right.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Comment exercer vos droits */}
          <Card>
            <CardHeader>
              <CardTitle>Comment exercer vos droits ?</CardTitle>
              <CardDescription>
                Deux options s'offrent à vous pour exercer vos droits
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Option 1: Suppression directe */}
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">Option 1 : Suppression directe de votre compte</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Si vous êtes connecté, vous pouvez supprimer votre compte et toutes vos données 
                  directement depuis la page de confidentialité.
                </p>
                <Button variant="outline" asChild>
                  <a href="/confidentialite">
                    Accéder à la page de confidentialité
                  </a>
                </Button>
              </div>

              {/* Option 2: Formulaire */}
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">Option 2 : Formulaire de demande</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Pour toute autre demande, utilisez le formulaire ci-dessous. 
                  Nous vous répondrons sous 30 jours maximum.
                </p>

                {isSubmitted ? (
                  <Alert className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800 dark:text-green-200">
                      Votre demande a été enregistrée. Nous vous contacterons à l'adresse 
                      indiquée sous 30 jours maximum.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Votre email *</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        placeholder="votre@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="requestType">Type de demande *</Label>
                      <select
                        id="requestType"
                        required
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={formData.requestType}
                        onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                      >
                        <option value="">Sélectionnez une option</option>
                        <option value="access">Droit d'accès - Obtenir mes données</option>
                        <option value="rectification">Droit de rectification - Corriger mes données</option>
                        <option value="erasure">Droit à l'effacement - Supprimer mes données</option>
                        <option value="portability">Droit à la portabilité - Exporter mes données</option>
                        <option value="opposition">Droit d'opposition</option>
                        <option value="other">Autre demande</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Précisions (optionnel)</Label>
                      <Textarea
                        id="message"
                        placeholder="Décrivez votre demande en détail si nécessaire..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        rows={4}
                      />
                    </div>

                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Envoi en cours..." : "Envoyer ma demande"}
                    </Button>
                  </form>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contact DPO */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Délégué à la Protection des Données
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Pour toute question concernant le traitement de vos données personnelles, 
                vous pouvez contacter notre responsable du traitement :
              </p>
              <div className="p-4 bg-muted/50 rounded-lg space-y-1">
                <p className="font-medium">Nicolas Trochoux</p>
                <p className="text-sm text-muted-foreground">Entreprise individuelle – SIRET 938 243 334 00019</p>
                <p className="text-sm text-muted-foreground">71-73 avenue d'Italie, 75013 Paris</p>
                <p className="text-sm text-muted-foreground">Email : contact@ma-taxe-fonciere.fr</p>
              </div>
            </CardContent>
          </Card>

          {/* Réclamation CNIL */}
          <Card>
            <CardHeader>
              <CardTitle>Réclamation auprès de la CNIL</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Si vous estimez que le traitement de vos données personnelles n'est pas 
                conforme à la réglementation, vous avez le droit d'introduire une réclamation 
                auprès de la Commission Nationale de l'Informatique et des Libertés (CNIL).
              </p>
              <Button variant="outline" asChild>
                <a 
                  href="https://www.cnil.fr/fr/plaintes" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  Déposer une plainte sur cnil.fr
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </CardContent>
          </Card>

          {/* Mise à jour */}
          <div className="text-center text-sm text-muted-foreground pt-8">
            <p>Dernière mise à jour : 21 février 2026</p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
