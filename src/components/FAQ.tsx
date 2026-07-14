import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const FAQ = () => {
  const navigate = useNavigate();

  const faqItems = [
    {
      question: "Que se passe-t-il si ma contestation est refusée ?",
      answer:
        "Vous ne payez rien. Notre commission s'applique uniquement en cas de succès, c'est-à-dire si vous obtenez un remboursement ou une réduction de votre taxe foncière.",
      cta: true,
    },
    {
      question: "Est-ce légal de contester sa taxe foncière ?",
      answer:
        "Tout à fait. La contestation de la taxe foncière est un droit prévu par le Livre des Procédures Fiscales. Vous disposez d'un délai de réclamation jusqu'au 31 décembre de l'année suivant la mise en recouvrement.",
      cta: true,
    },
    {
      question: "Mes données sont-elles sécurisées ?",
      answer:
        "Vos données sont chiffrées en transit et au repos, stockées sur des serveurs en Union Européenne, et nous sommes conformes au RGPD. Nous ne partageons jamais vos informations avec des tiers.",
    },
    {
      question: "Comment savez-vous si ma taxe foncière est trop élevée ?",
      answer:
        "Nous recalculons votre Valeur Locative Cadastrale 1970 selon la méthodologie officielle de la DGFIP. En comparant notre calcul avec les données de votre avis d'imposition, nous détectons les écarts potentiels : erreur de surface, mauvaise catégorie cadastrale, éléments de confort mal comptabilisés.",
      cta: true,
    },
    {
      question: "Quels documents dois-je fournir ?",
      answer:
        "Pour une analyse complète, nous avons besoin de votre avis de taxe foncière (PDF ou photo lisible). Optionnellement, le DPE (Diagnostic de Performance Énergétique) de votre bien nous permet d'affiner l'analyse avec des données officielles sur la surface et les caractéristiques.",
    },
    {
      question: "Combien de temps dure le processus complet ?",
      answer:
        "L'analyse initiale est instantanée. Si une contestation est justifiée, le délai de réponse de l'administration fiscale varie généralement de 2 à 6 mois. Nous vous accompagnons tout au long du processus.",
    },
    {
      question: "Puis-je contester pour plusieurs biens immobiliers ?",
      answer:
        "Oui, vous pouvez analyser et contester la taxe foncière de plusieurs propriétés. Chaque bien fait l'objet d'une analyse séparée avec un rapport dédié.",
    },
    {
      question: "Quel est le délai pour contester ma taxe foncière 2026 ?",
      answer:
        "Pour la taxe foncière émise en 2026, vous avez jusqu'au 31 décembre 2027 pour déposer votre réclamation. Ce délai est fixé par l'article R*. 196-2 du Livre des Procédures Fiscales. Il est donc inutile de se précipiter : vous pouvez prendre le temps de rassembler vos justificatifs et d'analyser correctement votre avis d'imposition.",
      cta: true,
    },
    {
      question: "La contestation de taxe foncière est-elle valable pour les locataires ?",
      answer:
        "Non. La taxe foncière est due par le propriétaire du bien, pas par le locataire. Seul le propriétaire — ou l'usufruitier — peut présenter une réclamation auprès du centre des finances publiques. En revanche, si le propriétaire obtient un dégrèvement, cela peut ouvrir droit à une renégociation du loyer ou d'autres dispositions contractuelles.",
    },
    {
      question: "Comment savoir si ma valeur locative cadastrale est correcte ?",
      answer:
        "La valeur locative cadastrale (VLC) figure sur votre avis de taxe foncière sous la ligne « revenu cadastral ». Pour vérifier si elle est juste, il faut la recalculer selon la méthode officielle 1970 de la DGFIP : surface pondérée × tarif au m² de votre commune × coefficients de correctif. Notre simulateur effectue ce calcul automatiquement et le compare à la base de l'administration.",
      cta: true,
    },
    {
      question: "Peut-on contester une taxe foncière reçue il y a plusieurs années ?",
      answer:
        "Oui, dans la limite du délai de prescription. Vous pouvez contester les taxes foncières des années non prescrites, c'est-à-dire celles pour lesquelles la date limite de réclamation n'est pas encore dépassée (31 décembre de l'année N+1). Si une même erreur cadastrale existe depuis plusieurs années, le dégrèvement peut donc être rétroactif et générer un remboursement significatif.",
      cta: true,
    },
  ];

  return (
    <section id="faq" className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 text-primary text-sm font-semibold mb-4">
            <HelpCircle className="w-4 h-4" />
            Questions fréquentes
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Vous avez des questions ?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Retrouvez les réponses aux questions les plus courantes sur notre service.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-border/50"
              >
                <AccordionTrigger className="text-left hover:no-underline hover:text-primary">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground space-y-3">
                  <p>{item.answer}</p>
                  {item.cta && (
                    <Button
                      variant="link"
                      className="p-0 h-auto text-primary font-semibold gap-1"
                      onClick={() => navigate("/taxe-fonciere")}
                    >
                      Vérifier ma taxe maintenant
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};
