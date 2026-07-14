
import { Link } from "react-router-dom";

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: "Service",
      links: [
        { name: "Comment ça marche", href: "/#how-it-works" },
        { name: "Tarifs", href: "/tarifs" },
        { name: "FAQ", href: "/faq" },
        { name: "Statistiques", href: "/statistiques" },
        { name: "Notre histoire", href: "/notre-histoire" }
      ]
    },
    {
      title: "Guides",
      links: [
        { name: "Tous les guides", href: "/guides" },
        { name: "Dates limites 2026", href: "/guide/dates-limites-taxe-fonciere" },
        { name: "Taxe foncière 2026", href: "/guide/taxe-fonciere-2026" },
        { name: "Locataire ou propriétaire ?", href: "/guide/taxe-fonciere-locataire" },
        { name: "Exonération rénovation DPE", href: "/guide/exoneration-renovation-energetique" },
        { name: "Contester sa taxe foncière", href: "/guide/contester-taxe-fonciere" },
        { name: "Valeur locative cadastrale", href: "/guide/valeur-locative-cadastrale" },
        { name: "Calcul taxe foncière", href: "/guide/calcul-taxe-fonciere" },
        { name: "Lire son avis de taxe foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
        { name: "Délais de contestation", href: "/guide/delais-contestation-taxe-fonciere" },
        { name: "TEOM : comment contester", href: "/guide/teom-contestation" },
        { name: "Exonérations", href: "/guide/exoneration-taxe-fonciere" },
        { name: "Taxe trop élevée ?", href: "/guide/taxe-fonciere-trop-elevee" },
        { name: "Surface pondérée", href: "/guide/surface-ponderee" },
        { name: "TFPB : tout comprendre", href: "/guide/taxe-fonciere-proprietes-baties" },
        { name: "Résultats d'une contestation", href: "/guide/resultats-contestation" }
      ]
    },
    {
      title: "Légal",
      links: [
        { name: "Mentions légales", href: "/legal" },
        { name: "Confidentialité", href: "/confidentialite" },
        { name: "CGU", href: "/terms" },
        { name: "RGPD", href: "/gdpr" }
      ]
    },
    {
      title: "Support",
      links: [
        { name: "Contact", href: "/contact" },
        { name: "API", href: "/api" }
      ]
    }
  ];

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="MaTaxeFoncière.fr" className="w-8 h-8 rounded-lg" />
              <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                MaTaxeFoncière.fr
              </span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              La première plateforme pour vérifier et contester 
              votre taxe foncière automatiquement.
            </p>
            <div className="flex items-center gap-2 text-sm text-success">
              <div className="w-2 h-2 bg-success rounded-full" />
              Conforme DGFIP • Sécurisé RGPD
            </div>
          </div>

          {/* Footer Sections */}
          {footerSections.map((section) => (
            <div key={section.title} className="space-y-4">
              <h3 className="font-semibold text-foreground">
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-muted-foreground hover:text-foreground transition-colors duration-200 text-sm"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-muted-foreground">
              © {currentYear} MaTaxeFoncière.fr. Tous droits réservés.
            </div>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span>🇫🇷 Service français</span>
              <span>⚡ 100% automatisé</span>
              <span>🔒 Données sécurisées</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
