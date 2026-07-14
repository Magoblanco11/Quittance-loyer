import { Building2, Home, Shield, TrendingUp, Users, Lock, FileCheck, Eye, BadgeCheck, ArrowRight, HelpCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const trustPillars = [
  {
    icon: Users,
    title: "Né d'une expérience réelle",
    description:
      "Ce service a été créé parce que nous avons vécu le problème dans nos familles. Pas une idée de startup — une nécessité découverte sur le terrain.",
  },
  {
    icon: Shield,
    title: "Uniquement des sources officielles",
    description:
      "Chaque calcul s'appuie sur les données DGFiP, les coefficients légaux et les articles du CGI. Aucune estimation, aucune approximation : la même méthodologie que l'administration.",
  },
  {
    icon: TrendingUp,
    title: "On gagne si vous gagnez",
    description:
      "Notre commission s'applique uniquement en cas de remboursement obtenu. Nos intérêts sont parfaitement alignés avec les vôtres — nous n'avons aucune raison de vous envoyer une réclamation injustifiée.",
  },
];

export const FounderStory = () => {
  return (
    <section className="py-16 lg:py-24 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 text-primary text-sm font-semibold mb-4">
            <Home className="w-4 h-4" />
            Notre histoire
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Nous avons découvert le problème dans notre propre famille
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Ce n'est pas un algorithme qui nous a alerté. Ce sont trois situations concrètes,
            vécues dans nos propres familles et dans notre entourage proche.
          </p>
        </div>

        {/* Story cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <Card className="bg-card border-border/50 overflow-hidden">
            <div className="h-1 bg-warning w-full" />
            <CardContent className="p-8">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center mb-4">
                <Home className="w-6 h-6 text-warning" />
              </div>
              <h3 className="font-bold text-foreground text-lg mb-3">
                La maison de la grand-mère
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Avec sa petite retraite, elle payait sa taxe foncière chaque année sans jamais la remettre en
                question. En épluchant son avis d'imposition, j'ai découvert que sa maison avait été enregistrée
                avec des mètres carrés excédentaires — une erreur cadastrale qui datait de décennies.{" "}
                <span className="text-foreground font-medium">
                  Elle payait trop depuis des années, sans le savoir.
                </span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/50 overflow-hidden">
            <div className="h-1 bg-primary w-full" />
            <CardContent className="p-8">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Home className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-bold text-foreground text-lg mb-3">
                Le premier appartement
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                À l'achat de son appartement, les données cadastrales indiquaient{" "}
                <span className="text-foreground font-medium">10 m² de trop</span> et une classification
                «&nbsp;très bon état&nbsp;» — pour un bien sans rénovation depuis plus de 30 ans.
                Deux erreurs distinctes, sur un seul bien, que personne n'avait jamais vérifiées.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/50 overflow-hidden">
            <div className="h-1 bg-destructive w-full" />
            <CardContent className="p-8">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center mb-4">
                <Building2 className="w-6 h-6 text-destructive" />
              </div>
              <h3 className="font-bold text-foreground text-lg mb-3">
                L'immeuble familial de Matthieu
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Matthieu a acquis un immeuble en état de péril — légalement inhabitable et inlouable, nécessitant
                des travaux lourds avant toute mise en location. Les impôts le classaient pourtant en catégorie
                «&nbsp;ordinaire&nbsp;»,{" "}
                <span className="text-foreground font-medium">
                  comme s'il s'agissait d'un bien standard et exploitable.
                </span>{" "}
                Il payait une taxe calculée sur une valeur sans rapport avec la réalité du bien.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Bridge text */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <blockquote className="text-xl lg:text-2xl font-medium text-foreground leading-relaxed">
            "Ces erreurs n'étaient pas des exceptions. Elles étaient systémiques.
            Nous avons créé ce service pour que chaque propriétaire puisse vérifier ce que nous avons
            dû découvrir nous-mêmes — sans avoir besoin d'être expert en droit fiscal."
          </blockquote>
        </div>

        {/* Nos engagements — 4 cartes */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-3">
              Nos engagements envers vous
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Quatre principes non négociables qui guident chacune de nos décisions.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: TrendingUp,
                title: "Aucun frais sans résultat",
                description:
                  "Notre commission de 30% TTC s'applique uniquement en cas de dégrèvement obtenu. Aucun acompte, aucun frais de dossier, aucune surprise.",
              },
              {
                icon: Lock,
                title: "Données protégées",
                description:
                  "Vos données sont chiffrées en transit et au repos, hébergées dans l'Union Européenne, et conformes au RGPD. Jamais revendues.",
              },
              {
                icon: FileCheck,
                title: "Méthodologie DGFiP",
                description:
                  "Nos calculs suivent strictement le Code Général des Impôts (Art. 324 O–R, Art. 1518 bis CGI). La même méthodologie que l'administration.",
              },
              {
                icon: Eye,
                title: "Transparence totale",
                description:
                  "Chaque coefficient appliqué, chaque tarif communal et chaque source légale sont consultables. Aucune boîte noire.",
              },
            ].map((engagement) => (
              <Card
                key={engagement.title}
                className="bg-card border-border/50 hover:shadow-elegant transition-all"
              >
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <engagement.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">{engagement.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {engagement.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Pourquoi nous faire confiance — mini-FAQ */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 text-primary text-sm font-semibold mb-4">
              <HelpCircle className="w-4 h-4" />
              Pourquoi nous faire confiance
            </div>
            <h3 className="text-2xl lg:text-3xl font-bold text-foreground">
              Les questions que vous vous posez (et nos réponses honnêtes)
            </h3>
          </div>
          <div className="space-y-4">
            {[
              {
                q: "Êtes-vous affiliés à l'administration fiscale ?",
                a: "Non. Nous sommes un service privé et indépendant. Nous agissons exclusivement pour le compte du propriétaire, sur la base d'un mandat de représentation conforme au règlement eIDAS. L'administration fiscale n'est ni partenaire, ni cliente.",
              },
                {
                q: "Que se passe-t-il si ma contestation échoue ?",
                a: "Vous ne payez rien. Zéro euro de frais d'annulation, zéro euro de frais de dossier. Notre rémunération est intégralement conditionnée à l'obtention d'un dégrèvement effectif — c'est notre garantie d'alignement d'intérêts.",
              },
              {
                q: "Comment garantissez-vous la confidentialité de mes données ?",
                a: "Vos informations personnelles et fiscales sont chiffrées en transit (TLS) et au repos, hébergées dans l'Union Européenne, et soumises au RGPD. Elles ne sont jamais revendues ni transmises à des tiers commerciaux. Vous pouvez demander leur suppression à tout moment.",
              },
              {
                q: "Sur quelles bases légales repose votre calcul ?",
                a: "Notre moteur applique les articles 324 O à R du CGI (calcul de la Valeur Locative Cadastrale 1970) et 1518 bis du CGI (coefficients de revalorisation annuels). Toutes les sources sont citées dans le dossier de réclamation transmis à l'administration.",
              },
            ].map((item) => (
              <Card key={item.q} className="bg-card border-border/50">
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-2 flex items-start gap-2">
                    <span className="text-primary mt-0.5">→</span>
                    <span>{item.q}</span>
                  </h4>
                  <p className="text-muted-foreground leading-relaxed pl-6">{item.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA final */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">
                Prêt à vérifier votre taxe foncière ?
              </h3>
              <p className="text-muted-foreground mb-6">
                Vérification gratuite en 5 minutes. Vous ne payez qu'en cas de succès.
              </p>
              <Button asChild size="lg" variant="success">
                <Link to="/taxe-fonciere">
                  Vérifier ma taxe foncière
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 3 trust pillars */}
        <div className="grid md:grid-cols-3 gap-6">
          {trustPillars.map((pillar, index) => (
            <Card
              key={index}
              className="bg-card border-border/50 hover:shadow-elegant transition-all"
            >
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <pillar.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{pillar.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
