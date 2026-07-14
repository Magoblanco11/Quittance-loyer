import { Check, X, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const comparisonData = [
  {
    criterion: "Coût initial",
    mataxefonciere: { value: "0 €", positive: true },
    avocat: { value: "500 - 2 000 €", positive: false }
  },
  {
    criterion: "Commission",
    mataxefonciere: { value: "30% uniquement si succès", positive: true },
    avocat: { value: "Honoraires fixes", positive: false }
  },
  {
    criterion: "Risque financier",
    mataxefonciere: { value: "Aucun - vous ne payez que si vous gagnez", positive: true },
    avocat: { value: "Vous payez que vous gagniez ou perdiez", positive: false, warning: true }
  },
  {
    criterion: "Temps requis",
    mataxefonciere: { value: "5 minutes en ligne", positive: true },
    avocat: { value: "Prise de RDV + déplacements", positive: false }
  },
  {
    criterion: "Délai de traitement",
    mataxefonciere: { value: "Analyse automatisée", positive: true },
    avocat: { value: "Plusieurs semaines", positive: false }
  },
  {
    criterion: "Expertise",
    mataxefonciere: { value: "Méthodologie officielle VLC 1970", positive: true },
    avocat: { value: "Variable selon l'avocat", positive: false }
  }
];

export const ComparisonTable = () => {
  return (
    <section className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Pourquoi nous choisir ?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comparez notre service avec les alternatives traditionnelles
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Desktop Table */}
          <Card className="hidden md:block shadow-elegant overflow-hidden">
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="p-4 text-left text-sm font-medium text-muted-foreground">
                      Critère
                    </th>
                    <th className="p-4 text-center bg-primary/5 border-l border-r border-primary/20">
                      <div className="space-y-1">
                        <Badge className="bg-primary text-primary-foreground">
                          Recommandé
                        </Badge>
                        <div className="font-bold text-primary">MaTaxeFoncière.fr</div>
                      </div>
                    </th>
                    <th className="p-4 text-center text-sm font-medium text-muted-foreground">
                      Avocat fiscaliste
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonData.map((row, index) => (
                    <tr key={index} className="border-b border-border last:border-0">
                      <td className="p-4 font-medium text-foreground">
                        {row.criterion}
                      </td>
                      <td className="p-4 text-center bg-primary/5 border-l border-r border-primary/20">
                        <div className="flex items-center justify-center gap-2">
                          <Check className="w-5 h-5 text-success shrink-0" />
                          <span className="text-sm font-medium text-foreground">
                            {row.mataxefonciere.value}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {row.avocat.warning ? (
                            <AlertTriangle className="w-5 h-5 text-warning shrink-0" />
                          ) : (
                            <X className="w-5 h-5 text-destructive shrink-0" />
                          )}
                          <span className={`text-sm ${row.avocat.warning ? 'text-warning font-medium' : 'text-muted-foreground'}`}>
                            {row.avocat.value}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            <Card className="shadow-elegant border-2 border-primary/20">
              <CardHeader className="bg-primary/5 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-primary">MaTaxeFoncière.fr</CardTitle>
                  <Badge className="bg-primary text-primary-foreground">
                    Recommandé
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                {comparisonData.map((row, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs text-muted-foreground">{row.criterion}</div>
                      <div className="text-sm font-medium">{row.mataxefonciere.value}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-muted-foreground text-lg">Avocat fiscaliste</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                {comparisonData.map((row, index) => (
                  <div key={index} className="flex items-start gap-2">
                    {row.avocat.warning ? (
                      <AlertTriangle className="w-4 h-4 text-warning mt-0.5 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                    )}
                    <div>
                      <div className="text-xs text-muted-foreground">{row.criterion}</div>
                      <div className={`text-sm ${row.avocat.warning ? 'text-warning font-medium' : 'text-muted-foreground'}`}>
                        {row.avocat.value}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Key message */}
          <div className="mt-8 p-6 bg-warning/10 border border-warning/20 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-warning shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground mb-1">
                  Important à savoir
                </h4>
                <p className="text-sm text-muted-foreground">
                  Avec un avocat fiscaliste, les honoraires sont dus <strong className="text-foreground">quelle que soit l'issue de votre réclamation</strong>. 
                  Avec MaTaxeFoncière.fr, vous ne payez que si nous obtenons un remboursement pour vous.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
