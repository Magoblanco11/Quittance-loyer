/**
 * Composant affichant le détail complet du calcul VLC 1970
 * Sections en accordion dépliables pour chaque étape
 */

import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { VLCHabitationResult } from "@/lib/vlcHabitationCalculations";

interface VLCCalculationBreakdownProps {
  result: VLCHabitationResult;
}

function fmt(n: number, decimals = 2): string {
  return n.toFixed(decimals);
}

function fmtPct(n: number): string {
  const sign = n >= 0 ? '+' : '';
  return `${sign}${(n * 100).toFixed(0)}%`;
}

export function VLCCalculationBreakdown({ result }: VLCCalculationBreakdownProps) {
  return (
    <Accordion type="multiple" className="w-full">
      {/* 1. Surface principale */}
      <AccordionItem value="surface-principale">
        <AccordionTrigger className="hover:no-underline text-sm">
          <div className="flex items-center justify-between w-full pr-4">
            <span>📐 Surface principale pondérée</span>
            <Badge variant="secondary">{fmt(result.surface_principale.surface_ponderee)} m²</Badge>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Surface réelle : <strong>{fmt(result.surface_principale.surface_reelle)} m²</strong> — Coefficients d'importance par tranche (Art. 324 O CGI)
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tranche</TableHead>
                  <TableHead className="text-right">Surface</TableHead>
                  <TableHead className="text-right">Coefficient</TableHead>
                  <TableHead className="text-right">Résultat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.surface_principale.details_tranches.map((t, i) => (
                  <TableRow key={i}>
                    <TableCell>{t.tranche}</TableCell>
                    <TableCell className="text-right">{fmt(t.surface)} m²</TableCell>
                    <TableCell className="text-right">{t.coefficient}</TableCell>
                    <TableCell className="text-right font-medium">{fmt(t.resultat)} m²</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="font-medium">
              Surface pondérée principale = <strong>{fmt(result.surface_principale.surface_ponderee)} m²</strong>
            </p>
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* 2. Dépendances incorporées */}
      {Object.keys(result.surface_dependances.details).length > 0 && (
        <AccordionItem value="dependances-incorporees">
          <AccordionTrigger className="hover:no-underline text-sm">
            <div className="flex items-center justify-between w-full pr-4">
              <span>🏗️ Dépendances incorporées</span>
              <Badge variant="secondary">{fmt(result.surface_dependances.total)} m²</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Surface</TableHead>
                  <TableHead className="text-right">Coefficient</TableHead>
                  <TableHead className="text-right">Pondérée</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(result.surface_dependances.details).map(([key, d]) => (
                  <TableRow key={key}>
                    <TableCell className="capitalize">{key.replace(/_/g, ' ')}</TableCell>
                    <TableCell className="text-right">{fmt(d.surface)} m²</TableCell>
                    <TableCell className="text-right">{d.coefficient}</TableCell>
                    <TableCell className="text-right font-medium">{fmt(d.surface_ponderee)} m²</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AccordionContent>
        </AccordionItem>
      )}

      {/* 3. Dépendances isolées */}
      {result.dependances_isolees && result.dependances_isolees.details.length > 0 && (
        <AccordionItem value="dependances-isolees">
          <AccordionTrigger className="hover:no-underline text-sm">
            <div className="flex items-center justify-between w-full pr-4">
              <span>🏠 Dépendances isolées</span>
              <Badge variant="secondary">{fmt(result.dependances_isolees.vlc_total)} €</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Surface</TableHead>
                  <TableHead className="text-right">Coef.</TableHead>
                  <TableHead className="text-right">Tarif</TableHead>
                  <TableHead className="text-right">VLC 1970</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.dependances_isolees.details.map((d, i) => (
                  <TableRow key={i}>
                    <TableCell className="capitalize">{d.type.replace(/_/g, ' ')}</TableCell>
                    <TableCell className="text-right">{fmt(d.surface_reelle)} m²</TableCell>
                    <TableCell className="text-right">{d.coefficient_ponderation}</TableCell>
                    <TableCell className="text-right">{fmt(d.tarif_m2)} €/m²</TableCell>
                    <TableCell className="text-right font-medium">{fmt(d.vlc_1970)} €</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AccordionContent>
        </AccordionItem>
      )}

      {/* 4. Correctif d'ensemble */}
      <AccordionItem value="correctif">
        <AccordionTrigger className="hover:no-underline text-sm">
          <div className="flex items-center justify-between w-full pr-4">
            <span>🔧 Correctif d'ensemble</span>
            <Badge variant={result.correctif_ensemble.total < 1 ? "default" : "secondary"}>
              {fmtPct(result.correctif_ensemble.total - 1)}
            </Badge>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              Surface brute : <strong>{fmt(result.surface_brute)} m²</strong> (principale + dépendances incorporées)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-muted/50">
                <div className="text-xs text-muted-foreground">Entretien (Art. 324 Q)</div>
                <div className="font-medium">{fmtPct(result.correctif_ensemble.coefficient_entretien - 1)}</div>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <div className="text-xs text-muted-foreground">Situation générale (Art. 324 R)</div>
                <div className="font-medium">{fmtPct(result.correctif_ensemble.situation_generale)}</div>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <div className="text-xs text-muted-foreground">Situation particulière (Art. 324 S)</div>
                <div className="font-medium">{fmtPct(result.correctif_ensemble.situation_particuliere)}</div>
              </div>
            </div>
            <p>
              Surface nette = {fmt(result.surface_brute)} × {fmt(result.correctif_ensemble.total)} = <strong>{fmt(result.surface_nette)} m²</strong>
            </p>
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* 5. Équivalences superficielles */}
      {result.equivalences_superficielles.total > 0 && (
        <AccordionItem value="equivalences">
          <AccordionTrigger className="hover:no-underline text-sm">
            <div className="flex items-center justify-between w-full pr-4">
              <span>🚿 Équivalences superficielles</span>
              <Badge variant="secondary">+{fmt(result.equivalences_superficielles.total)} m²</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">Éléments de confort convertis en m² équivalents (Instruction 1970)</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.entries(result.equivalences_superficielles.details)
                  .filter(([, v]) => v > 0)
                  .map(([key, val]) => (
                    <div key={key} className="flex justify-between p-2 rounded bg-muted/50">
                      <span className="capitalize text-muted-foreground">{key.replace(/_/g, ' ')}</span>
                      <span className="font-medium">+{fmt(val)} m²</span>
                    </div>
                  ))}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      )}

      {/* 6. VLC 1970 */}
      <AccordionItem value="vlc-1970">
        <AccordionTrigger className="hover:no-underline text-sm">
          <div className="flex items-center justify-between w-full pr-4">
            <span>📋 VLC 1970</span>
            <Badge variant="secondary">{fmt(result.vlc_1970_totale)} €</Badge>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-2 text-sm">
            <p>
              Surface pondérée totale : {fmt(result.surface_nette)} + {fmt(result.equivalences_superficielles.total)} = <strong>{fmt(result.surface_ponderee_totale)} m²</strong>
            </p>
            <p>
              Tarif communal : <strong>{fmt(result.tarif_m2)} €/m²</strong>
              {result.categorie && (
                <span className="text-muted-foreground"> (catégorie {result.categorie.numero} — {result.categorie.libelle})</span>
              )}
            </p>
            <p>
              VLC 1970 (partie principale) = {fmt(result.surface_ponderee_totale)} × {fmt(result.tarif_m2)} = <strong>{fmt(result.vlc_1970)} €</strong>
            </p>
            {result.dependances_isolees && result.dependances_isolees.vlc_total > 0 && (
              <p>
                + Dépendances isolées : {fmt(result.dependances_isolees.vlc_total)} € → VLC totale = <strong>{fmt(result.vlc_1970_totale)} €</strong>
              </p>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* 7. VLC actualisée */}
      <AccordionItem value="vlc-actualisee">
        <AccordionTrigger className="hover:no-underline text-sm">
          <div className="flex items-center justify-between w-full pr-4">
            <span>📈 VLC actualisée 2026</span>
            <Badge>{fmt(result.vlc_actualisee)} €</Badge>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-2 text-sm">
            <p>
              VLC 1970 totale : <strong>{fmt(result.vlc_1970_totale)} €</strong>
            </p>
            <p>
              × Coefficient d'actualisation départemental : <strong>{fmt(result.coefficient_actualisation, 3)}</strong>
              <span className="text-muted-foreground"> (Tableau 230 BOFiP, fixé en 1980)</span>
            </p>
            <p>
              × Coefficient de revalorisation cumulé 2026 : <strong>{fmt(result.coefficient_revalorisation, 3)}</strong>
              <span className="text-muted-foreground"> (Art. 1518 bis CGI)</span>
            </p>
            <p className="font-medium text-primary">
              VLC actualisée = {fmt(result.vlc_1970_totale)} × {fmt(result.coefficient_actualisation, 3)} × {fmt(result.coefficient_revalorisation, 3)} = <strong>{fmt(result.vlc_actualisee)} €</strong>
            </p>
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* 8. Détail des taxes */}
      <AccordionItem value="detail-taxes">
        <AccordionTrigger className="hover:no-underline text-sm">
          <div className="flex items-center justify-between w-full pr-4">
            <span>💰 Détail des taxes</span>
            <Badge>{fmt(result.taxe_fonciere_estimee)} €</Badge>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Base imposable = VLC actualisée × 50% = <strong>{fmt(result.base_imposable)} €</strong>
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Composante</TableHead>
                  <TableHead className="text-right">Taux</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                  <TableHead className="text-right">Frais gestion</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>Communale</TableCell>
                  <TableCell className="text-right">{fmt(result.taxes.communale.taux, 4)}%</TableCell>
                  <TableCell className="text-right">{fmt(result.taxes.communale.montant)} €</TableCell>
                  <TableCell className="text-right text-muted-foreground">{fmt(result.taxes.frais_gestion.communal)} € (3%)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Intercommunale</TableCell>
                  <TableCell className="text-right">{fmt(result.taxes.intercommunale.taux, 4)}%</TableCell>
                  <TableCell className="text-right">{fmt(result.taxes.intercommunale.montant)} €</TableCell>
                  <TableCell className="text-right text-muted-foreground">{fmt(result.taxes.frais_gestion.intercommunal)} € (3%)</TableCell>
                </TableRow>
                {result.taxes.ordures_menageres && (
                  <TableRow>
                    <TableCell>TEOM</TableCell>
                    <TableCell className="text-right">{fmt(result.taxes.ordures_menageres.taux, 4)}%</TableCell>
                    <TableCell className="text-right">{fmt(result.taxes.ordures_menageres.montant)} €</TableCell>
                    <TableCell className="text-right text-muted-foreground">{fmt(result.taxes.frais_gestion.teom)} € (8%)</TableCell>
                  </TableRow>
                )}
                {result.taxes.gemapi && (
                  <TableRow>
                    <TableCell>GEMAPI</TableCell>
                    <TableCell className="text-right">{fmt(result.taxes.gemapi.taux, 4)}%</TableCell>
                    <TableCell className="text-right">{fmt(result.taxes.gemapi.montant)} €</TableCell>
                    <TableCell className="text-right text-muted-foreground">{fmt(result.taxes.frais_gestion.gemapi)} € (3%)</TableCell>
                  </TableRow>
                )}
                {result.taxes.tse && (
                  <TableRow>
                    <TableCell>TSE</TableCell>
                    <TableCell className="text-right">{fmt(result.taxes.tse.taux, 4)}%</TableCell>
                    <TableCell className="text-right">{fmt(result.taxes.tse.montant)} €</TableCell>
                    <TableCell className="text-right text-muted-foreground">{fmt(result.taxes.frais_gestion.tse)} € (9%)</TableCell>
                  </TableRow>
                )}
                <TableRow className="font-medium border-t-2">
                  <TableCell>Total</TableCell>
                  <TableCell className="text-right">—</TableCell>
                  <TableCell className="text-right">{fmt(result.taxe_fonciere_estimee - result.taxes.frais_gestion.total)} €</TableCell>
                  <TableCell className="text-right">{fmt(result.taxes.frais_gestion.total)} €</TableCell>
                </TableRow>
                <TableRow className="font-bold bg-primary/5">
                  <TableCell colSpan={2}>Taxe foncière totale estimée</TableCell>
                  <TableCell className="text-right" colSpan={2}>{fmt(result.taxe_fonciere_estimee)} €</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export default VLCCalculationBreakdown;
