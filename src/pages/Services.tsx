import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Home, 
  Trash2, 
  Leaf, 
  Building, 
  DoorClosed, 
  ArrowRight, 
  Check, 
  Shield, 
  Percent,
  Clock
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";

interface ServiceDefinition {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  commission: number;
  commissionType: 'success' | 'savings';
  legalBasis: string;
  features: string[];
  status: 'active' | 'coming_soon';
  route?: string;
  colorClass: string;
  badge?: string;
  badgeVariant?: 'default' | 'secondary' | 'outline';
}

const SERVICES: ServiceDefinition[] = [
  {
    id: 'taxe-fonciere',
    title: 'Taxe Foncière',
    description: 'Contestez votre taxe foncière en recalculant votre Valeur Locative Cadastrale 1970',
    icon: Home,
    commission: 30,
    commissionType: 'success',
    legalBasis: 'Art. 1388 CGI',
    features: [
      'Recalcul Valeur Locative Cadastrale 1970',
      'Analyse des équivalences de confort',
      'Génération du dossier complet',
      'Suivi de la réclamation'
    ],
    status: 'active',
    route: '/taxe-fonciere',
    colorClass: 'primary',
    badge: 'Populaire',
    badgeVariant: 'default'
  },
  {
    id: 'teom',
    title: 'TEOM',
    description: "Contestez votre taxe d'enlèvement des ordures ménagères",
    icon: Trash2,
    commission: 30,
    commissionType: 'success',
    legalBasis: 'Art. 1520-1526 CGI',
    features: [
      'Vérification base imposable (VLC × 50%)',
      'Analyse du service rendu',
      'Contestation automatisée',
      'Arguments juridiques Art. 1520-1521 CGI'
    ],
    status: 'active',
    route: '/teom',
    colorClass: 'accent',
    badge: 'Nouveau',
    badgeVariant: 'default'
  },
  {
    id: 'exoneration-renovation',
    title: 'Exonération Rénovation',
    description: 'Obtenez une exonération de 50 à 100% après travaux de rénovation énergétique',
    icon: Leaf,
    commission: 20,
    commissionType: 'savings',
    legalBasis: 'Art. 1383-0 B CGI',
    features: [
      'Vérification éligibilité automatique',
      'Calcul économie sur 3 ans',
      'Formulaire déclaration pré-rempli',
      'Liste pièces justificatives'
    ],
    status: 'active',
    route: '/exoneration-renovation',
    colorClass: 'success',
    badge: 'Nouveau',
    badgeVariant: 'default'
  },
  {
    id: 'th-secondaire',
    title: 'TH Résidence Secondaire',
    description: 'Contestez votre taxe d\'habitation sur résidence secondaire',
    icon: Building,
    commission: 30,
    commissionType: 'success',
    legalBasis: 'Art. 1407 / 1407 ter CGI',
    features: [
      'Vérification qualification du bien',
      'Analyse majoration zone tendue',
      'Détection exonérations applicables',
      'Demande de dégrèvement'
    ],
    status: 'active',
    route: '/taxe-habitation-secondaire',
    colorClass: 'warning',
    badge: 'Nouveau',
    badgeVariant: 'default'
  },
  {
    id: 'tlv',
    title: 'Taxe Logement Vacant',
    description: 'Contestez la taxe sur les logements vacants (TLV / THLV)',
    icon: DoorClosed,
    commission: 30,
    commissionType: 'success',
    legalBasis: 'Art. 232 / 1407 bis CGI',
    features: [
      'Qualification de la vacance',
      'Motifs d\'exonération Art. 232 CGI',
      'Calcul TLV (17% / 34%) et THLV',
      'Pièces justificatives générées'
    ],
    status: 'active',
    route: '/taxe-logement-vacant',
    colorClass: 'muted',
    badge: 'Nouveau',
    badgeVariant: 'default'
  }
];

const ServiceCard = ({ service }: { service: ServiceDefinition }) => {
  const navigate = useNavigate();
  const isActive = service.status === 'active';
  const Icon = service.icon;

  const colorStyles: Record<string, { icon: string; border: string }> = {
    primary: { icon: 'bg-primary/10 text-primary', border: 'border-primary/20' },
    accent: { icon: 'bg-accent/10 text-accent', border: 'border-accent/20' },
    success: { icon: 'bg-success/10 text-success', border: 'border-success/20' },
    warning: { icon: 'bg-warning/10 text-warning', border: 'border-warning/20' },
    muted: { icon: 'bg-muted text-muted-foreground', border: 'border-muted' }
  };

  const styles = colorStyles[service.colorClass] || colorStyles.muted;

  return (
    <Card 
      className={cn(
        "relative overflow-hidden transition-all duration-300 h-full flex flex-col",
        isActive 
          ? "hover:shadow-glow hover:scale-[1.02] cursor-pointer" 
          : "opacity-60 cursor-not-allowed",
        styles.border,
        "border-2"
      )}
      onClick={() => isActive && service.route && navigate(service.route)}
    >
      {/* Badge */}
      {service.badge && (
        <div className="absolute top-4 right-4">
          <Badge variant={service.badgeVariant}>
            {service.badge}
          </Badge>
        </div>
      )}

      <CardHeader className="pb-4">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4", styles.icon)}>
          <Icon className="w-6 h-6" />
        </div>
        <CardTitle className="text-xl">{service.title}</CardTitle>
        <CardDescription className="text-sm">{service.description}</CardDescription>
      </CardHeader>

      <CardContent className="flex-1">
        {/* Commission */}
        <div className="flex items-center gap-2 mb-4 p-3 bg-muted/50 rounded-lg">
          <Percent className="w-5 h-5 text-success" />
          <div>
            <span className="font-bold text-foreground">{service.commission}%</span>
            <span className="text-sm text-muted-foreground ml-1">
              {service.commissionType === 'success' 
                ? 'du remboursement obtenu' 
                : 'de l\'économie sur 3 ans'}
            </span>
          </div>
        </div>

        {/* Legal basis */}
        <div className="text-xs text-muted-foreground mb-4 font-mono bg-muted/30 px-2 py-1 rounded inline-block">
          {service.legalBasis}
        </div>

        {/* Features */}
        <ul className="space-y-2">
          {service.features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
              <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="pt-4">
        <Button 
          variant={isActive ? "success" : "outline"}
          className="w-full"
          disabled={!isActive}
        >
          {isActive ? (
            <>
              Commencer
              <ArrowRight className="w-4 h-4 ml-2" />
            </>
          ) : (
            <>
              <Clock className="w-4 h-4 mr-2" />
              Bientôt disponible
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

const Services = () => {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead title="Services de Contestation de Taxe Foncière — MaTaxeFoncière" description="Audit et contestation de taxe foncière, TEOM, exonération rénovation. Service clé en main avec commission uniquement au succès." />
      <SchemaOrg type="Service" data={{ name: "Contestation de taxe foncière", serviceType: "Audit fiscal immobilier", description: "Service d'audit et de contestation de taxe foncière pour les propriétaires français" }} />
      <Header />
      <main>
        {/* Hero Section */}
        <section className="pt-16 lg:pt-24 pb-8 lg:pb-12 bg-gradient-to-br from-background via-background to-secondary/20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 bg-success/10 border border-success/20 rounded-full px-4 py-2 text-success text-sm font-semibold mb-6">
              <Shield className="w-4 h-4" />
              Zéro risque : payez uniquement sur succès
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl mb-6">
              Nos Services{" "}
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Fiscaux
              </span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choisissez le service adapté à votre situation. Nous vous accompagnons dans vos démarches fiscales avec une tarification 100% transparente.
            </p>
          </div>
        </section>

        {/* Services Grid */}
        <section className="pt-8 lg:pt-12 pb-16 lg:pb-24" aria-labelledby="services-grid-heading">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="services-grid-heading" className="text-2xl lg:text-3xl font-bold text-center text-foreground mb-8">
              Tous nos services fiscaux
            </h2>
            {/* Grid 2x2 for first 4 services */}
            <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto mb-6">
              {SERVICES.slice(0, 4).map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>

            {/* Full width for last service (TLV) */}
            <div className="max-w-2xl mx-auto">
              <ServiceCard service={SERVICES[4]} />
            </div>

            <div className="mt-12 text-center">
              <a
                href="/tarifs"
                className="inline-flex items-center gap-1 text-primary hover:text-primary/80 font-medium transition-colors"
              >
                Voir le détail de notre tarification
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Services;
