import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Globe, Mail, User } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

export default function Legal() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead title="Mentions Légales — MaTaxeFoncière" description="Mentions légales du site MaTaxeFoncière.fr : éditeur, hébergeur, propriété intellectuelle et responsabilité." />
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Mentions Légales</h1>
            <p className="text-muted-foreground">
              Informations légales relatives au site MaTaxeFoncière.fr
            </p>
          </div>

          {/* Éditeur */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Éditeur du site
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Dénomination</p>
                  <p className="font-medium">MaTaxeFoncière.fr – Nicolas Trochoux</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Forme juridique</p>
                  <p className="font-medium">Entreprise individuelle</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">SIREN</p>
                  <p className="font-medium">938 243 334</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">SIRET</p>
                  <p className="font-medium">938 243 334 00019</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Siège social</p>
                  <p className="font-medium">71-73 avenue d'Italie, 75013 Paris, France</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Responsable de publication */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Responsable de publication
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nom</p>
                  <p className="font-medium">Nicolas Trochoux</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Qualité</p>
                  <p className="font-medium">Entrepreneur individuel</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">contact@ma-taxe-fonciere.fr</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Site web</p>
                  <p className="font-medium">https://mataxefonciere.fr</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Hébergeur */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                Hébergement
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Hébergeur</p>
                  <p className="font-medium">Supabase Inc.</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Adresse</p>
                  <p className="font-medium">550 Market Street, Suite 2801, San Francisco, CA 94105, États-Unis</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Site web</p>
                  <p className="font-medium">https://supabase.com</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  <strong>Note :</strong> Les données sont hébergées sur des serveurs situés 
                  dans l'Union Européenne, conformément au RGPD.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Propriété intellectuelle */}
          <Card>
            <CardHeader>
              <CardTitle>Propriété intellectuelle</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                L'ensemble du contenu du site MaTaxeFoncière.fr (textes, images, graphismes, 
                logo, icônes, logiciels, bases de données) est la propriété exclusive de 
                l'éditeur ou de ses partenaires et est protégé par les lois françaises et 
                internationales relatives à la propriété intellectuelle.
              </p>
              <p>
                Toute reproduction, représentation, modification, publication, transmission, 
                dénaturation, totale ou partielle du site ou de son contenu, par quelque 
                procédé que ce soit, et sur quelque support que ce soit est interdite sans 
                autorisation écrite préalable de l'éditeur.
              </p>
            </CardContent>
          </Card>

          {/* Données personnelles */}
          <Card>
            <CardHeader>
              <CardTitle>Protection des données personnelles</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Conformément au Règlement Général sur la Protection des Données (RGPD) et 
                à la loi Informatique et Libertés, vous disposez d'un droit d'accès, de 
                rectification, d'effacement et de portabilité de vos données.
              </p>
              <p>
                Pour plus d'informations sur le traitement de vos données personnelles, 
                consultez notre <a href="/confidentialite" className="text-primary hover:underline">
                Politique de confidentialité</a> et notre page <a href="/gdpr" className="text-primary hover:underline">
                RGPD</a>.
              </p>
            </CardContent>
          </Card>

          {/* Cookies */}
          <Card>
            <CardHeader>
              <CardTitle>Cookies</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Le site utilise des cookies techniques nécessaires à son bon fonctionnement 
                ainsi que des cookies d'analyse pour améliorer l'expérience utilisateur.
              </p>
              <p>
                Vous pouvez à tout moment modifier vos préférences en matière de cookies 
                via les paramètres de votre navigateur.
              </p>
            </CardContent>
          </Card>

          {/* Médiation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Médiation de la consommation
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Conformément aux articles L.616-1 et R.616-1 du Code de la consommation,
                notre médiateur de la consommation est :{" "}
                <strong>CNPM Médiation — Centre National de la Médiation des Particuliers</strong>.{" "}
                Saisine en ligne :{" "}
                <a href="https://www.mediateur-de-la-consommation-cnpm.fr" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  www.mediateur-de-la-consommation-cnpm.fr
                </a>.
              </p>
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
