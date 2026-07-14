import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Euro, Shield, Scale, Clock, Users } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

export default function Terms() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead title="Conditions Générales d'Utilisation — MaTaxeFoncière" description="CGU du service MaTaxeFoncière.fr : conditions d'utilisation, responsabilité, commission au succès et garanties." />
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Conditions Générales d'Utilisation</h1>
            <p className="text-muted-foreground">
              Conditions régissant l'utilisation du service MaTaxeFoncière.fr
            </p>
          </div>

          {/* Éditeur */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Éditeur
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Le service MaTaxeFoncière.fr est édité par <strong>Nicolas Trochoux</strong>, 
                Entreprise individuelle, SIRET 938 243 334 00019, dont le siège social est 
                situé au 71-73 avenue d'Italie, 75013 Paris.
              </p>
              <p>Contact : contact@ma-taxe-fonciere.fr</p>
            </CardContent>
          </Card>

          {/* Article 1 - Objet */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Article 1 - Objet du service
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                MaTaxeFoncière.fr est un service en ligne d'analyse et d'accompagnement 
                dans la contestation de la taxe foncière des propriétaires français.
              </p>
              <p>Le service comprend :</p>
              <ul>
                <li>L'analyse automatisée de votre situation fiscale immobilière</li>
                <li>Le calcul de la valeur locative cadastrale théorique de votre bien</li>
                <li>L'identification d'éventuelles erreurs ou surévaluations</li>
                <li>La préparation et le suivi du dossier de réclamation auprès de l'administration fiscale</li>
              </ul>
            </CardContent>
          </Card>

          {/* Article 2 - Processus */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Article 2 - Fonctionnement du service
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>Le service fonctionne en plusieurs étapes :</p>
              <ol>
                <li>
                  <strong>Analyse gratuite</strong> : Vous renseignez les informations de votre bien 
                  (adresse, superficie, caractéristiques). Le service calcule automatiquement 
                  le potentiel d'économie.
                </li>
                <li>
                  <strong>Vérification d'identité</strong> : Si un potentiel d'économie est identifié, 
                  vous confirmez votre identité et signez électroniquement un mandat.
                </li>
                <li>
                  <strong>Préparation du dossier</strong> : Nous préparons votre dossier de réclamation 
                  conforme aux exigences de l'administration fiscale.
                </li>
                <li>
                  <strong>Dépôt et suivi</strong> : La réclamation est transmise au centre des impôts 
                  compétent. Vous suivez l'avancement de votre dossier en temps réel.
                </li>
              </ol>
            </CardContent>
          </Card>

          {/* Article 3 - Tarification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Euro className="w-5 h-5" />
                Article 3 - Tarification
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p><strong>Le service fonctionne au succès uniquement.</strong></p>
              <ul>
                <li>L'analyse de votre situation est <strong>100% gratuite</strong></li>
                <li>Aucun frais n'est dû si votre réclamation est rejetée</li>
                <li>
                  En cas de succès, une commission de <strong>30% TTC</strong> des économies 
                  obtenues est facturée
                </li>
                <li>
                  Les économies obtenues comprennent : le remboursement du trop-perçu sur les 
                  années antérieures et la réduction de la taxe foncière pour l'année en cours
                </li>
              </ul>
              <p className="text-sm text-muted-foreground mt-4">
                Exemple : Si vous obtenez un remboursement de 1 000€, les honoraires s'élèvent 
                à 300€ TTC. Vous conservez 700€.
              </p>
            </CardContent>
          </Card>

          {/* Article 4 - Responsabilités */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Article 4 - Responsabilités et garanties
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <h4>4.1 Obligations de l'utilisateur</h4>
              <ul>
                <li>Fournir des informations exactes et complètes sur votre bien immobilier</li>
                <li>Être le propriétaire du bien ou disposer d'un mandat pour agir en son nom</li>
                <li>Répondre aux éventuelles demandes de pièces complémentaires</li>
                <li>S'acquitter des honoraires en cas de succès de la réclamation</li>
              </ul>

              <h4>4.2 Obligations du service</h4>
              <ul>
                <li>Traiter votre dossier avec diligence et professionnalisme</li>
                <li>Vous tenir informé de l'avancement de votre dossier</li>
                <li>Protéger vos données personnelles conformément au RGPD</li>
              </ul>

              <h4>4.3 Limitation de responsabilité</h4>
              <p>
                MaTaxeFoncière.fr s'engage à mettre en œuvre tous les moyens nécessaires 
                pour optimiser vos chances de succès. Toutefois, la décision finale 
                appartient à l'administration fiscale et nous ne pouvons garantir 
                le résultat de votre réclamation.
              </p>
            </CardContent>
          </Card>

          {/* Article 5 - Propriété intellectuelle */}
          <Card>
            <CardHeader>
              <CardTitle>Article 5 - Propriété intellectuelle</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Les rapports d'analyse et documents générés par le service restent la 
                propriété intellectuelle de MaTaxeFoncière.fr. L'utilisateur dispose 
                d'un droit d'usage personnel pour les besoins de sa réclamation fiscale.
              </p>
              <p>
                Il est interdit de reproduire, distribuer ou commercialiser ces documents 
                sans autorisation écrite préalable.
              </p>
            </CardContent>
          </Card>

          {/* Article 6 - Résiliation */}
          <Card>
            <CardHeader>
              <CardTitle>Article 6 - Résiliation</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                L'utilisateur peut à tout moment demander l'annulation de son dossier, 
                tant que la réclamation n'a pas été transmise à l'administration fiscale.
              </p>
              <p>
                Le service se réserve le droit de refuser un dossier si les conditions 
                d'éligibilité ne sont pas remplies ou si les informations fournies 
                sont incomplètes ou inexactes.
              </p>
            </CardContent>
          </Card>

          {/* Article 7 - Médiation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Article 7 - Médiation consommateur
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Conformément aux articles L.616-1 et R.616-1 du Code de la consommation, 
                en cas de litige, vous pouvez recourir gratuitement à un médiateur de 
                la consommation.
              </p>
              <p>
                Avant de saisir le médiateur, vous devez avoir tenté de résoudre votre 
                litige directement avec notre service client en adressant une réclamation 
                écrite à : contact@ma-taxe-fonciere.fr
              </p>
              <p>
                <strong>Médiateur compétent :</strong> CNPM Médiation — Centre National
                de la Médiation des Particuliers.{" "}
                Saisine en ligne :{" "}
                <a href="https://www.mediateur-de-la-consommation-cnpm.fr" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  www.mediateur-de-la-consommation-cnpm.fr
                </a>.
              </p>
            </CardContent>
          </Card>

          {/* Article 8 - Droit applicable */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="w-5 h-5" />
                Article 8 - Droit applicable et juridiction
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Les présentes Conditions Générales d'Utilisation sont soumises au droit français.
              </p>
              <p>
                En cas de litige non résolu à l'amiable, les tribunaux français seront 
                seuls compétents pour en connaître.
              </p>
              <p>
                Pour les consommateurs, les règles de compétence territoriale de droit 
                commun s'appliquent.
              </p>
            </CardContent>
          </Card>

          {/* Article 9 - Modifications */}
          <Card>
            <CardHeader>
              <CardTitle>Article 9 - Modifications des CGU</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Nous nous réservons le droit de modifier les présentes Conditions Générales 
                d'Utilisation à tout moment. Les utilisateurs seront informés par email 
                de toute modification substantielle.
              </p>
              <p>
                La poursuite de l'utilisation du service après notification vaut 
                acceptation des nouvelles conditions.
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
