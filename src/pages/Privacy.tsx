import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Database, Clock, UserCheck, Trash2, Lock, Mail } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-gradient-subtle pt-16">
      <SEOHead title="Politique de Confidentialité — MaTaxeFoncière" description="Politique de confidentialité de MaTaxeFoncière.fr : collecte, traitement et protection de vos données personnelles conformément au RGPD." />
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-4">Politique de Confidentialité</h1>
          <p className="text-muted-foreground text-center mb-12">
            Dernière mise à jour : 21 février 2026
          </p>

          <div className="space-y-8">
            {/* Introduction */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Protection de vos données personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <p>
                  Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi 
                  Informatique et Libertés, nous nous engageons à protéger vos données personnelles.
                  Cette politique explique comment nous collectons, utilisons et protégeons vos informations.
                </p>
              </CardContent>
            </Card>

            {/* Données collectées */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  Données collectées
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Données d'identification</h4>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1">
                    <li>Nom et prénom</li>
                    <li>Adresse email</li>
                    <li>Adresse postale du bien immobilier</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Données fiscales et immobilières</h4>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1">
                    <li>Montant de la taxe foncière</li>
                    <li>Caractéristiques du bien (surface, pièces, équipements)</li>
                    <li>Diagnostic de Performance Énergétique (DPE)</li>
                    <li>Documents fiscaux téléversés</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Données techniques</h4>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1">
                    <li>Adresse IP (pour la sécurité)</li>
                    <li>Logs de connexion</li>
                    <li>Type de navigateur</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Finalités */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-primary" />
                  Finalités du traitement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">1.</span>
                    <span><strong>Analyse fiscale :</strong> Évaluation de votre taxe foncière et détection d'éventuels trop-perçus</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">2.</span>
                    <span><strong>Génération de rapports :</strong> Création de documents de contestation auprès de l'administration fiscale</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">3.</span>
                    <span><strong>Communication :</strong> Envoi des résultats d'analyse et suivi de votre dossier</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">4.</span>
                    <span><strong>Amélioration du service :</strong> Statistiques anonymisées pour améliorer nos algorithmes</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Base légale */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-primary" />
                  Base légale du traitement
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <p>
                  Le traitement de vos données repose sur votre <strong>consentement explicite</strong>, 
                  recueilli lors de la création de votre compte. Ce consentement peut être retiré à tout moment.
                </p>
                <p>
                  Pour certaines fonctionnalités (comme les logs de sécurité), le traitement repose sur 
                  notre <strong>intérêt légitime</strong> à protéger notre service et nos utilisateurs.
                </p>
              </CardContent>
            </Card>

            {/* Durée de conservation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Durée de conservation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li><strong>Données de compte :</strong> Conservées jusqu'à la suppression du compte</li>
                  <li><strong>Dossiers fiscaux :</strong> 5 ans (prescription fiscale)</li>
                  <li><strong>Logs de sécurité :</strong> 1 an</li>
                  <li><strong>Documents téléversés :</strong> Supprimés après traitement OCR (généralement sous 24h)</li>
                </ul>
              </CardContent>
            </Card>

            {/* Vos droits */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trash2 className="h-5 w-5 text-primary" />
                  Vos droits RGPD
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Conformément au RGPD, vous disposez des droits suivants :
                </p>
                <ul className="space-y-2">
                  <li><strong>Droit d'accès :</strong> Obtenir une copie de vos données</li>
                  <li><strong>Droit de rectification :</strong> Corriger vos données inexactes</li>
                  <li><strong>Droit à l'effacement :</strong> Supprimer toutes vos données</li>
                  <li><strong>Droit à la portabilité :</strong> Recevoir vos données dans un format lisible</li>
                  <li><strong>Droit d'opposition :</strong> Vous opposer à certains traitements</li>
                  <li><strong>Droit de retirer votre consentement :</strong> À tout moment</li>
                </ul>
                <div className="bg-muted p-4 rounded-lg mt-4">
                  <p className="text-sm">
                    Pour exercer ces droits, accédez à votre espace personnel ou contactez-nous 
                    à l'adresse indiquée ci-dessous. La suppression de votre compte entraîne 
                    l'effacement de toutes vos données conformément à l'article 17 du RGPD.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Sécurité */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Sécurité des données
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Chiffrement des données en transit (HTTPS/TLS)</li>
                  <li>Chiffrement des données au repos</li>
                  <li>Authentification sans mot de passe (code OTP à usage unique par email)</li>
                  <li>Contrôle d'accès strict (Row Level Security)</li>
                  <li>Logs d'audit pour traçabilité</li>
                  <li>Hébergement conforme RGPD (serveurs UE)</li>
                </ul>
              </CardContent>
            </Card>

            {/* Contact */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-primary" />
                  Contact DPO
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Pour toute question concernant vos données personnelles ou pour exercer vos droits :
                </p>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p><strong>Responsable du traitement</strong></p>
                  <p className="text-muted-foreground">Nicolas Trochoux, Entreprise individuelle</p>
                  <p className="text-muted-foreground">SIRET : 938 243 334 00019</p>
                  <p className="text-muted-foreground">71-73 avenue d'Italie, 75013 Paris</p>
                  <p className="text-muted-foreground">Email : contact@ma-taxe-fonciere.fr</p>
                  <p className="text-muted-foreground mt-2">
                    Vous pouvez également déposer une réclamation auprès de la CNIL : 
                    <a href="https://www.cnil.fr" className="text-primary hover:underline ml-1" target="_blank" rel="noopener noreferrer">
                      www.cnil.fr
                    </a>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
