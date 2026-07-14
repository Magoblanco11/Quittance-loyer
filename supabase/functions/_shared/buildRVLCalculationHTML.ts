/**
 * Génère le HTML du détail de calcul RVL (Révision des Valeurs Locatives)
 * pour les locaux professionnels et commerciaux (Art. 1518 A bis CGI).
 * Utilisé pour les dossiers property_type = 'commercial' | 'bureau'.
 *
 * Base légale :
 *   - Art. 1518 A bis CGI  : méthode RVL, surfaces pondérées, tarif DGFiP
 *   - Art. 1518 B CGI      : planchonnement (gel des variations)
 *   - Art. 1518 E CGI      : coefficient de neutralisation
 *   - Art. 1388 CGI        : abattement 50 % → base imposable
 *   - Art. 1521, 1641 CGI  : taux et frais de gestion
 */

const ENTRETIEN_LABELS: Record<string, string> = {
  excellent: 'Comme neuf',
  bon: 'Bien entretenu',
  assez_bon: 'Assez bon',
  passable: 'Passable',
  mediocre: 'Médiocre',
  mauvais: 'Mauvais état',
};

const SITUATION_GENERALE_LABELS: Record<string, string> = {
  tres_bonne: 'Très bonne',
  bonne: 'Bonne',
  normale: 'Normale',
  mediocre: 'Médiocre',
  mauvaise: 'Mauvaise',
};

const SITUATION_PARTICULIERE_LABELS: Record<string, string> = {
  tres_favorable: 'Très favorable',
  favorable: 'Favorable',
  normale: 'Normale',
  defavorable: 'Défavorable',
  tres_defavorable: 'Très défavorable',
};

const BLUE = '#0a4bcd';
const GREEN = '#2e7d32';

const S = {
  section: 'margin-bottom:16px;border:1px solid #dce3ef;',
  table: 'width:100%;border-collapse:collapse;font-size:12px;',
  th: 'background:#f3f6fa;border:1px solid #dce3ef;padding:6px 10px;text-align:left;font-weight:bold;color:#555;',
  td: 'border:1px solid #dce3ef;padding:6px 10px;',
  tdRight: 'border:1px solid #dce3ef;padding:6px 10px;text-align:right;font-weight:bold;',
  tdEven: 'border:1px solid #dce3ef;padding:6px 10px;background:#f9fafb;',
  tdEvenRight: 'border:1px solid #dce3ef;padding:6px 10px;text-align:right;font-weight:bold;background:#f9fafb;',
  tdTotal: `border:1px solid #dce3ef;padding:6px 10px;background:#e8f0fe;font-weight:bold;color:${BLUE};`,
  tdTotalRight: `border:1px solid #dce3ef;padding:6px 10px;text-align:right;background:#e8f0fe;font-weight:bold;color:${BLUE};`,
  formula: `background:#f0f7f0;border-left:4px solid ${GREEN};padding:10px 14px;font-size:12px;color:#1b5e20;margin:8px 0;`,
  formulaBlue: `background:#e8f0fe;border-left:4px solid ${BLUE};padding:10px 14px;font-size:12px;color:#1a237e;margin:8px 0;`,
  cardLabel: 'font-size:11px;color:#555;margin-bottom:2px;',
  cardSub: 'font-size:10px;color:#888;margin-bottom:6px;',
  cardVal: `font-size:16px;font-weight:bold;color:${BLUE};`,
  badge: `background:${BLUE};color:white;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:bold;margin-left:6px;`,
};

function fmt(n: number, dec = 2): string {
  return Number(n || 0).toFixed(dec);
}

function pct(delta: number): string {
  const sign = delta >= 0 ? '+' : '';
  return `${sign}${(delta * 100).toFixed(0)}%`;
}

function sectionHeader(title: string, badge: string): string {
  return `<table style="width:100%;background:#e8f0fe;border-left:4px solid ${BLUE};border-collapse:collapse;">
    <tr>
      <td style="padding:8px 12px;font-weight:bold;color:${BLUE};font-size:13px;">${title}</td>
      <td style="padding:8px 12px;text-align:right;white-space:nowrap;">
        <span style="${S.badge}">${badge}</span>
      </td>
    </tr>
  </table>`;
}

function tableRows(rows: string[][], totalRowIndex?: number): string {
  return rows.map((cells, rowIndex) => {
    const isTotal = totalRowIndex !== undefined && rowIndex === totalRowIndex;
    const isEven = rowIndex % 2 === 1;
    return `<tr>${cells.map((c, i) => {
      const isLast = i === cells.length - 1;
      let style: string;
      if (isTotal) {
        style = isLast ? S.tdTotalRight : S.tdTotal;
      } else if (isEven) {
        style = isLast ? S.tdEvenRight : S.tdEven;
      } else {
        style = isLast ? S.tdRight : S.td;
      }
      return `<td style="${style}">${c}</td>`;
    }).join('')}</tr>`;
  }).join('');
}

// §1 — Surfaces pondérées P1–P4 (Art. 1518 A bis CGI)
function buildSection1(rvl: Record<string, any>): string {
  const sp = rvl.surface_ponderee;
  if (!sp) return '';
  const total = fmt(rvl.surface_ponderee_totale || sp.total || 0);
  const rows: string[][] = [
    ['P1 — Surface principale', `${fmt(sp.p1_ponderee / 1.0)} m²`, '× 1,00', `${fmt(sp.p1_ponderee)} m²`],
    ['P2 — Surface secondaire couverte', `${fmt(sp.p2_ponderee / 0.5)} m²`, '× 0,50', `${fmt(sp.p2_ponderee)} m²`],
    ['P3 — Surface secondaire non couverte', `${fmt(sp.p3_ponderee / 0.2)} m²`, '× 0,20', `${fmt(sp.p3_ponderee)} m²`],
    ['P4.1 — Stationnement couvert', `${fmt(sp.p4_1_ponderee / 0.5)} m²`, '× 0,50', `${fmt(sp.p4_1_ponderee)} m²`],
    ['P4.2 — Stationnement non couvert', `${fmt(sp.p4_2_ponderee / 0.2)} m²`, '× 0,20', `${fmt(sp.p4_2_ponderee)} m²`],
    ['<strong>Total pondéré</strong>', '', '', `<strong>${total} m²</strong>`],
  ].filter(row => {
    const val = parseFloat(row[3].replace(/<[^>]+>/g, '').replace(' m²', '').trim());
    return row[0].includes('Total') || val > 0;
  });
  return `<div style="${S.section}">
    ${sectionHeader('§1 — Surfaces pondérées P1–P4 (Art. 1518 A bis CGI)', `${total} m²`)}
    <table style="${S.table}">
      <thead><tr><th style="${S.th}">Surface</th><th style="${S.th}">Réelle</th><th style="${S.th}">Coefficient</th><th style="${S.th}">Pondérée</th></tr></thead>
      <tbody>${tableRows(rows, rows.length - 1)}</tbody>
    </table>
  </div>`;
}

// §2 — Valeur Locative Brute (Art. 1518 A bis CGI)
function buildSection2(rvl: Record<string, any>): string {
  const surface = fmt(rvl.surface_ponderee_totale || 0);
  const tarif = fmt(rvl.tarif_m2 || 0);
  const coefLoc = fmt(rvl.coefficient_localisation || 1, 2);
  const vlb = fmt(rvl.vlb_brute || 0);
  return `<div style="${S.section}">
    ${sectionHeader('§2 — Valeur Locative Brute / VLB (Art. 1518 A bis CGI)', `${vlb} €`)}
    <div style="${S.formula}">
      Surface pondérée (${surface} m²) × Tarif DGFiP (${tarif} €/m²) × Coef. localisation (${coefLoc})<br>
      = <strong>${vlb} €</strong>
    </div>
    <div style="padding:6px 12px;font-size:11px;color:#555;">
      Tarif au m² : source DGFiP, dataset <em>descriptif-tarifs-des-locaux</em>, nature K/P (commerce/bureau).
    </div>
  </div>`;
}

// §3 — Coefficient de neutralisation (Art. 1518 E CGI)
function buildSection3(rvl: Record<string, any>): string {
  const vlb = fmt(rvl.vlb_brute || 0);
  const coefNeutr = fmt(rvl.coefficient_neutralisation || 1, 4);
  const vlcNeutr = fmt(rvl.vlc_neutralisee || 0);
  return `<div style="${S.section}">
    ${sectionHeader('§3 — Coefficient de neutralisation (Art. 1518 E CGI)', `${vlcNeutr} €`)}
    <div style="${S.formula}">
      VLB (${vlb} €) × Coefficient de neutralisation (${coefNeutr})<br>
      = VLC neutralisée <strong>${vlcNeutr} €</strong>
    </div>
    <div style="padding:6px 12px;font-size:11px;color:#555;">
      Le coefficient de neutralisation (entre 0,60 et 1,00) lisse les variations inter-communes
      lors du passage à la méthode RVL (décret 2011-1884).
    </div>
  </div>`;
}

// §4 — Planchonnement (Art. 1518 B CGI)
function buildSection4(rvl: Record<string, any>): string {
  const planch = rvl.planchonnement;
  if (!planch) return '';
  const vlc70 = fmt(planch.vlc_1970_actualisee || 0);
  const vlcNeutr = fmt(rvl.vlc_neutralisee || 0);
  const vlcFinal = fmt(planch.vlc_apres_planchonnement || rvl.vlc_neutralisee || 0);
  const applique = planch.planchonnement_applique;
  const montant = fmt(planch.montant_planchonnement || 0);
  const badgeColor = applique ? '#e65100' : GREEN;
  const badge = applique
    ? `Planchonnement appliqué — ajustement +${montant} €`
    : 'Non appliqué — VLC neutralisée retenue';
  return `<div style="${S.section}">
    ${sectionHeader('§4 — Planchonnement (Art. 1518 B CGI)', vlcFinal + ' €')}
    <div style="padding:8px 12px;">
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <tr>
          <td style="${S.td}">VLC neutralisée</td>
          <td style="${S.tdRight}">${vlcNeutr} €</td>
        </tr>
        <tr>
          <td style="${S.tdEven}">VLC 1970 actualisée (base plancher)</td>
          <td style="${S.tdEvenRight}">${vlc70} €</td>
        </tr>
        <tr>
          <td style="${S.td}"><strong>VLC retenue après planchonnement</strong></td>
          <td style="${S.tdRight}"><strong>${vlcFinal} €</strong></td>
        </tr>
      </table>
      <div style="margin-top:8px;padding:6px 10px;background:${applique ? '#fff3e0' : '#f0f7f0'};border-left:4px solid ${badgeColor};font-size:12px;color:${applique ? '#e65100' : GREEN};">
        ${badge}
      </div>
    </div>
  </div>`;
}

// §5 — Correcteur d'ensemble (Art. 1518 A bis al. 4 CGI)
function buildSection5(rvl: Record<string, any>, savedFormData?: Record<string, any>): string {
  const coefCorr = rvl.details?.coefficient_correcteur;
  if (!coefCorr) return '';

  const etatKey = savedFormData?.etat_entretien || 'assez_bon';
  const sitGenKey = savedFormData?.situation_generale || 'normale';
  const sitPartKey = savedFormData?.situation_particuliere || 'normale';

  const COEF_ENT: Record<string, number> = {
    excellent: 1.20, bon: 1.10, assez_bon: 1.00, passable: 0.90, mediocre: 0.80, mauvais: 0.70
  };
  const COEF_GEN: Record<string, number> = {
    tres_bonne: 0.10, bonne: 0.05, normale: 0.00, mediocre: -0.05, mauvaise: -0.10
  };
  const COEF_PART: Record<string, number> = {
    tres_favorable: 0.10, favorable: 0.05, normale: 0.00, defavorable: -0.05, tres_defavorable: -0.10
  };

  const coefEntretien = COEF_ENT[etatKey] ?? 1.00;
  const coefSitGen = COEF_GEN[sitGenKey] ?? 0.00;
  const coefSitPart = COEF_PART[sitPartKey] ?? 0.00;

  const entretienLabel = ENTRETIEN_LABELS[etatKey] || etatKey;
  const sitGenLabel = SITUATION_GENERALE_LABELS[sitGenKey] || sitGenKey;
  const sitPartLabel = SITUATION_PARTICULIERE_LABELS[sitPartKey] || sitPartKey;

  const pctTotal = `${coefCorr >= 1 ? '+' : ''}${((coefCorr - 1) * 100).toFixed(0)}%`;
  const pctEnt = `${coefEntretien >= 1 ? '+' : ''}${((coefEntretien - 1) * 100).toFixed(0)}%`;
  const pctGen = pct(coefSitGen);
  const pctPart = pct(coefSitPart);

  const cardStyle = `width:33%;background:#f3f6fa;border:1px solid #dce3ef;border-radius:4px;padding:10px;text-align:center;vertical-align:top;`;

  return `<div style="${S.section}">
    ${sectionHeader("§5 — Correcteur d'ensemble (Art. 1518 A bis al. 4 CGI)", pctTotal)}
    <table style="width:100%;border-collapse:separate;border-spacing:8px;padding:8px;">
      <tr>
        <td style="${cardStyle}">
          <div style="${S.cardLabel}">État d'entretien</div>
          <div style="${S.cardSub}">${entretienLabel}</div>
          <div style="${S.cardVal}">${pctEnt}</div>
        </td>
        <td style="${cardStyle}">
          <div style="${S.cardLabel}">Situation générale</div>
          <div style="${S.cardSub}">${sitGenLabel}</div>
          <div style="${S.cardVal}">${pctGen}</div>
        </td>
        <td style="${cardStyle}">
          <div style="${S.cardLabel}">Situation particulière</div>
          <div style="${S.cardSub}">${sitPartLabel}</div>
          <div style="${S.cardVal}">${pctPart}</div>
        </td>
      </tr>
    </table>
    <div style="padding:0 12px 8px;font-size:11px;color:#777;">
      Note : coefficients indicatifs — les valeurs officielles K/P/S sont fixées par décision DGFiP par secteur d'évaluation.
    </div>
  </div>`;
}

// §6 — Base imposable (Art. 1388 CGI)
function buildSection6(rvl: Record<string, any>): string {
  const vlcFinal = fmt(rvl.planchonnement?.vlc_apres_planchonnement || rvl.vlc_neutralisee || 0);
  const base = fmt(rvl.base_imposable || 0);
  return `<div style="${S.section}">
    ${sectionHeader('§6 — Base imposable (Art. 1388 CGI)', `${base} €`)}
    <div style="${S.formulaBlue}">
      VLC finale (${vlcFinal} €) × 50 % (abattement forfaitaire Art. 1388)<br>
      = Base imposable <strong>${base} €</strong>
    </div>
  </div>`;
}

// §7 — Détail des taxes (Art. 1521, 1641 CGI)
function buildSection7(rvl: Record<string, any>): string {
  const taxes = rvl.taxes || {};
  const rows: string[][] = [];
  if (taxes.communale) rows.push(['Taxe communale', `${(taxes.taux_communal || taxes.communale?.taux || 0).toFixed(2)} %`, `${fmt(taxes.communale?.montant ?? taxes.communale)} €`]);
  if (taxes.intercommunale) rows.push(['Taxe intercommunale', `${(taxes.taux_intercommunal || taxes.intercommunale?.taux || 0).toFixed(2)} %`, `${fmt(taxes.intercommunale?.montant ?? taxes.intercommunale)} €`]);
  if (taxes.teom || taxes.ordures_menageres) {
    const teomVal = taxes.teom || taxes.ordures_menageres?.montant || 0;
    const teomTaux = taxes.taux_teom || taxes.ordures_menageres?.taux;
    rows.push(['TEOM (ordures ménagères)', teomTaux ? `${Number(teomTaux).toFixed(2)} %` : '-', `${fmt(teomVal)} €`]);
  }
  if (taxes.gemapi) {
    const gemapiTaux = taxes.taux_gemapi || (typeof taxes.gemapi === 'object' ? taxes.gemapi?.taux : null);
    rows.push(['GEMAPI', gemapiTaux ? `${Number(gemapiTaux).toFixed(2)} %` : '-', `${fmt(taxes.gemapi?.montant ?? taxes.gemapi)} €`]);
  }
  if (taxes.tse) {
    const tseTaux = taxes.taux_tse || (typeof taxes.tse === 'object' ? taxes.tse?.taux : null);
    rows.push(['TSE (Art. 1599 quater B bis)', tseTaux ? `${Number(tseTaux).toFixed(2)} %` : '-', `${fmt(taxes.tse?.montant ?? taxes.tse)} €`]);
  }
  if (taxes.frais_gestion) rows.push(['Frais de gestion (Art. 1641 CGI)', '3,00 %', `${fmt(taxes.frais_gestion?.total ?? taxes.frais_gestion)} €`]);
  if (rows.length === 0) return '';
  const taxeEstimee = rvl.taxe_fonciere_estimee || 0;
  const totalRow: string[][] = [['Total taxe estimée', '', `${fmt(taxeEstimee)} €`]];
  return `<div style="${S.section}">
    ${sectionHeader('§7 — Détail des taxes (Art. 1521, 1641 CGI)', `${fmt(taxeEstimee)} €`)}
    <table style="${S.table}">
      <thead><tr><th style="${S.th}">Composante</th><th style="${S.th}">Taux</th><th style="${S.th}">Montant</th></tr></thead>
      <tbody>${tableRows(rows)}${tableRows(totalRow, 0)}</tbody>
    </table>
  </div>`;
}

// ── Export principal ──────────────────────────────────────────────────────────

export function buildRVLCalculationHTML(
  rvlResult: Record<string, any>,
  savedFormData?: Record<string, any>,
): string {
  if (!rvlResult || Object.keys(rvlResult).length === 0) return '';

  const header = `<div style="background:#1e3a5f;color:#fff;padding:12px 16px;border-radius:4px;margin-bottom:16px;font-size:13px;">
    <strong>Méthode RVL — Locaux professionnels et commerciaux</strong><br>
    <span style="opacity:0.8;font-size:11px;">Révision des Valeurs Locatives — Art. 1518 A bis CGI (Loi 2010-1658, Décret 2011-1884)</span>
  </div>`;

  const sections = [
    buildSection1(rvlResult),
    buildSection2(rvlResult),
    buildSection3(rvlResult),
    buildSection4(rvlResult),
    buildSection5(rvlResult, savedFormData),
    buildSection6(rvlResult),
    buildSection7(rvlResult),
  ].filter(Boolean).join('\n');

  return `<div style="font-family:Arial,sans-serif;font-size:13px;color:#333;max-width:680px;margin:0 auto;">${header}${sections}</div>`;
}
