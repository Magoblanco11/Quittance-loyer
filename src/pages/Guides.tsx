import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { ArrowRight, BookOpen } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const guides = [
  {
    path: "/guide/dates-limites-taxe-fonciere",
    title: "Dates Limites Taxe Foncière 2026 : Calendrier Complet",
    description: "Réception de l'avis, date limite de paiement, majoration de retard et date limite de contestation : toutes les échéances 2026.",
    tag: "Actualité",
  },
  {
    path: "/guide/taxe-fonciere-locataire",
    title: "Taxe Foncière : Locataire ou Propriétaire, Qui Doit Payer ?",
    description: "La taxe foncière est due uniquement par le propriétaire (Art. 1415 CGI). Droits, exception TEOM et cas particuliers.",
    tag: "Comprendre",
  },
  {
    path: "/guide/exoneration-renovation-energetique",
    title: "Exonération Taxe Foncière Rénovation Énergétique 2026 — Art. 1383-0 B CGI",
    description: "Jusqu'à 100 % d'exonération sur 5 ans après travaux DPE si votre commune a délibéré. Conditions et vérification.",
    tag: "Exonération",
  },
  {
    path: "/guide/taxe-fonciere-2026",
    title: "Taxe Foncière 2026 : Hausse, Calcul et Comment Payer Moins",
    description: "Tout sur la taxe foncière 2026 : coefficient de revalorisation, simulation de hausse, et comment obtenir une réduction.",
    tag: "Actualité",
  },
  {
    path: "/guide/revalorisation-taxe-fonciere",
    title: "Réévaluation Taxe Foncière 2025-2026 : Hausse et Recours",
    description: "Revalorisation nationale, hausse des taux locaux, erreurs de base : les trois causes d'augmentation et comment réagir.",
    tag: "Actualité",
  },
  {
    path: "/guide/contester-taxe-fonciere",
    title: "Contester sa Taxe Foncière — Guide 2026",
    description: "Délais, procédure complète, modèle de lettre et arguments légaux pour contester votre taxe foncière.",
    tag: "Réclamation",
  },
  {
    path: "/guide/calcul-taxe-fonciere",
    title: "Calcul Taxe Foncière 2026 : Méthode et Exemples",
    description: "Comprendre la formule officielle : valeur locative cadastrale, taux communaux, abattement de 50%. Exemples chiffrés.",
    tag: "Calcul",
  },
  {
    path: "/guide/valeur-locative-cadastrale",
    title: "Valeur Locative Cadastrale : Définition et Contestation",
    description: "Qu'est-ce que la VLC 1970 et pourquoi elle est souvent erronée ? Comment la recalculer et la contester.",
    tag: "Calcul",
  },
  {
    path: "/guide/exoneration-taxe-fonciere",
    title: "Exonération de Taxe Foncière 2026 : Toutes les Conditions",
    description: "Construction neuve, rénovation énergétique, seniors, handicap : tous les cas d'exonération expliqués.",
    tag: "Exonération",
  },
  {
    path: "/guide/degrevement-taxe-fonciere",
    title: "Dégrèvement Taxe Foncière 2026 : Conditions, Procédure et Délais",
    description: "Différence avec l'exonération, dégrèvements de plein droit (vacance, plafonnement, perte de récolte), procédure SIP et délais légaux.",
    tag: "Procédure",
  },
  {
    path: "/guide/taxe-fonciere-seniors-exoneration",
    title: "À Quel Âge On Ne Paye Plus la Taxe Foncière ? Guide Seniors 2026",
    description: "Conditions d'exonération et de dégrèvement pour les personnes âgées et les titulaires de l'ASPA.",
    tag: "Exonération",
  },
  {
    path: "/guide/taxe-fonciere-trop-elevee",
    title: "Taxe Foncière Trop Élevée : Comment Réagir",
    description: "Votre taxe a fortement augmenté ? Les causes fréquentes et les recours disponibles.",
    tag: "Réclamation",
  },
  {
    path: "/guide/delais-contestation-taxe-fonciere",
    title: "Délais pour Contester sa Taxe Foncière : Ce Que Dit la Loi",
    description: "Dates limites de réclamation, prescription et situations exceptionnelles selon le Livre des Procédures Fiscales.",
    tag: "Procédure",
  },
  {
    path: "/guide/comment-lire-avis-taxe-fonciere",
    title: "Comment Lire son Avis de Taxe Foncière : Guide Détaillé",
    description: "Décryptage ligne par ligne de votre avis d'imposition : base, taux, montants et mentions à vérifier.",
    tag: "Comprendre",
  },
  {
    path: "/guide/surface-ponderee",
    title: "Surface Pondérée Taxe Foncière : Définition et Rôle",
    description: "Qu'est-ce que la surface pondérée 1970 et comment une erreur sur ce chiffre gonfle votre taxe.",
    tag: "Calcul",
  },
  {
    path: "/guide/taxe-fonciere-proprietes-baties",
    title: "Taxe Foncière sur Propriétés Bâties : Tout Comprendre",
    description: "Champ d'application, assiette, redevables et exonérations de la TFPB selon le CGI.",
    tag: "Comprendre",
  },
  {
    path: "/guide/teom-contestation",
    title: "TEOM Trop Élevée : Comment Contester la Taxe sur les Ordures",
    description: "Fonctionnement de la TEOM, erreurs fréquentes et procédure de contestation auprès du SIP.",
    tag: "Réclamation",
  },
  {
    path: "/guide/resultats-contestation",
    title: "Résultats d'une Contestation de Taxe Foncière : À Quoi S'Attendre",
    description: "Acceptation totale, partielle ou rejet : que signifient les différentes réponses de l'administration.",
    tag: "Procédure",
  },
];

const tagColors: Record<string, string> = {
  Actualité: "bg-blue-50 text-blue-700",
  Réclamation: "bg-primary/10 text-primary",
  Calcul: "bg-amber-50 text-amber-700",
  Exonération: "bg-green-50 text-green-700",
  Procédure: "bg-purple-50 text-purple-700",
  Comprendre: "bg-gray-100 text-gray-700",
};

export default function Guides() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        title="Guides Taxe Foncière — Tous nos Articles Experts 2026"
        description="18 guides complets sur la taxe foncière : calcul, contestation, exonérations, dégrèvement, délais légaux et procédures. Écrits par des experts en fiscalité foncière."
      />
      <SchemaOrg
        type="BreadcrumbList"
        data={{
          items: [
            { name: "Accueil", url: DOMAIN },
            { name: "Guides", url: `${DOMAIN}/guides` },
          ],
        }}
      />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[{ label: "Guides" }]} />

          <div className="mb-10">
            <div className="flex items-center gap-3 mb-3">
              <BookOpen className="w-7 h-7 text-primary" />
              <h1 className="text-4xl font-bold text-foreground">
                Guides Taxe Foncière
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Tout ce que vous devez savoir pour comprendre, vérifier et contester votre taxe foncière — rédigé par des experts en droit fiscal immobilier.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {guides.map((guide) => (
              <Link
                key={guide.path}
                to={guide.path}
                className="group block rounded-xl border border-border bg-card p-5 hover:border-primary/40 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <span
                      className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${tagColors[guide.tag] ?? "bg-gray-100 text-gray-600"}`}
                    >
                      {guide.tag}
                    </span>
                    <h2 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors leading-snug mb-1">
                      {guide.title}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {guide.description}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary mt-1 flex-shrink-0 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
