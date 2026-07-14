/**
 * Génère le HTML du détail de calcul VLC 1970 pour l'email de contestation.
 * Reproduit les 7 sections de VLCCalculationBreakdown.tsx en version
 * statique email-safe (inline styles uniquement, tables, sans Tailwind ni CSS classes).
 */

// ── Labels (identiques à generate-complete-dossier) ──────────────────────────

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

const CATEGORIES_LABELS: Record<number, string> = {
  1: 'Grand luxe', 2: 'Luxe', 3: 'Tres confortable', 4: 'Confortable',
  5: 'Assez confortable', 6: 'Ordinaire', 7: 'Mediocre', 8: 'Tres mediocre',
};

const BLUE = '#0a4bcd';

// ── Inline style constants ────────────────────────────────────────────────────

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
  formula: 'background:#f0f7f0;border-left:4px solid #2e7d32;padding:10px 14px;font-size:12px;color:#1b5e20;margin:8px 0;',
  cardLabel: 'font-size:11px;color:#555;margin-bottom:2px;',
  cardSub: 'font-size:10px;color:#888;margin-bottom:6px;',
  cardVal: `font-size:16px;font-weight:bold;color:${BLUE};`,
};

// ── Helpers ───────────────────────────────────────────────────────────────────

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
        <span style="background:${BLUE};color:white;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:bold;">${badge}</span>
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

// ── Sections ─────────────────────────────────────────────────────────────────

function buildSection1(vlc: Record<string, any>): string {
  const sp = vlc.surface_principale;
  if (!sp) return '';
  const surfPonderee = fmt(sp.surface_ponderee ?? sp.surface_reelle ?? 0);
  const tranches: string[][] = (sp.details_tranches || [])
    .filter((t: any) => (t.surface || 0) > 0)
    .map((t: any) => [t.tranche, `${fmt(t.surface)} m²`, `× ${Number(t.coefficient).toFixed(2)}`, `${fmt(t.resultat)} m²`]);
  if (tranches.length === 0) {
    tranches.push(['Principale', `${fmt(sp.surface_reelle || 0)} m²`, '(tranches)', `${surfPonderee} m²`]);
  }
  const cat = vlc.categorie?.numero ?? vlc.categorie ?? '';
  const catLabel = cat !== '' ? (CATEGORIES_LABELS[Number(cat)] || '') : '';
  const catLine = cat !== ''
    ? `<p style="margin:4px 12px 8px;font-size:12px;color:#555;">Catégorie ${cat}${catLabel ? ` — ${catLabel}` : ''}</p>`
    : '';
  return `<div style="${S.section}">
    ${sectionHeader('§1 — Surface principale pondérée (Art. 324 O CGI)', `${surfPonderee} m²`)}
    ${catLine}<table style="${S.table}">
      <thead><tr><th style="${S.th}">Tranche</th><th style="${S.th}">Surface</th><th style="${S.th}">Coefficient</th><th style="${S.th}">Résultat</th></tr></thead>
      <tbody>${tableRows(tranches)}</tbody>
    </table>
  </div>`;
}

function buildSection2(vlc: Record<string, any>): string {
  const deps = vlc.surface_dependances;
  if (!deps || !deps.details || deps.total === 0) return '';
  const rows: string[][] = Object.entries(deps.details)
    .filter(([, v]: any) => (v.surface || 0) > 0)
    .map(([key, v]: any) => [key, `${fmt(v.surface)} m²`, String(v.coefficient ?? '-'), `${fmt(v.surface_ponderee ?? v.surface * (v.coefficient || 1))} m²`]);
  if (rows.length === 0) return '';
  return `<div style="${S.section}">
    ${sectionHeader('§2 — Dépendances incorporées (Art. 324 D CGI)', `${fmt(deps.total)} m²`)}
    <table style="${S.table}">
      <thead><tr><th style="${S.th}">Type</th><th style="${S.th}">Surface</th><th style="${S.th}">Coefficient</th><th style="${S.th}">Pondérée</th></tr></thead>
      <tbody>${tableRows(rows)}</tbody>
    </table>
  </div>`;
}

function buildSection2b(vlc: Record<string, any>): string {
  const di = vlc.dependances_isolees;
  if (!di || !di.details || di.details.length === 0) return '';
  const rows: string[][] = di.details.map((d: any) => [
    d.type || d.nom || '-',
    `${fmt(d.surface_reelle || d.surface || 0)} m²`,
    String(d.coefficient_ponderation ?? d.coefficient ?? '-'),
    `${fmt(d.tarif_m2 || 0)} €/m²`,
    `${fmt(d.vlc_1970 || 0)} €`,
  ]);
  const total = di.vlc_total || di.details.reduce((s: number, d: any) => s + (d.vlc_1970 || 0), 0);
  return `<div style="${S.section}">
    ${sectionHeader('§2b — Dépendances isolées (Art. 324 D CGI)', `${fmt(total)} €`)}
    <table style="${S.table}">
      <thead><tr><th style="${S.th}">Type</th><th style="${S.th}">Surface</th><th style="${S.th}">Coef.</th><th style="${S.th}">Tarif</th><th style="${S.th}">VLC 1970</th></tr></thead>
      <tbody>${tableRows(rows)}</tbody>
    </table>
  </div>`;
}

function buildSection3(vlc: Record<string, any>, savedFormData?: Record<string, any>): string {
  const corr = vlc.correctif_ensemble || {};

  const etatKey = savedFormData?.etat_entretien || 'assez_bon';
  const sitGenKey = savedFormData?.situation_generale || 'normale';
  const sitPartKey = savedFormData?.situation_particuliere || 'normale';

  // Lookup tables — fallback si vlcResult ne stocke pas les sous-champs
  const COEF_ENT: Record<string, number> = {
    excellent: 1.20, bon: 1.10, assez_bon: 1.00, passable: 0.90, mediocre: 0.80, mauvais: 0.70
  };
  const COEF_GEN: Record<string, number> = {
    tres_bonne: 0.10, bonne: 0.05, normale: 0.00, mediocre: -0.05, mauvaise: -0.10
  };
  const COEF_PART: Record<string, number> = {
    tres_favorable: 0.10, favorable: 0.05, normale: 0.00, defavorable: -0.05, tres_defavorable: -0.10
  };

  // Priorité au lookup par clé (source authoritative = choix utilisateur) pour éviter
  // que des valeurs stockées à 0 (via || 0) n'écrasent le vrai coefficient via ??
  const coefEntretien = COEF_ENT[etatKey.toLowerCase()] ?? corr.coefficient_entretien ?? corr.entretien ?? 1;
  const coefSitGen = COEF_GEN[sitGenKey.toLowerCase()] ?? corr.situation_generale ?? 0;
  const coefSitPart = COEF_PART[sitPartKey.toLowerCase()] ?? corr.situation_particuliere ?? 0;
  const coefTotal = corr.total ?? (coefEntretien + coefSitGen + coefSitPart);

  const entretienLabel = ENTRETIEN_LABELS[etatKey] || etatKey;
  const sitGenLabel = SITUATION_GENERALE_LABELS[sitGenKey] || sitGenKey;
  const sitPartLabel = SITUATION_PARTICULIERE_LABELS[sitPartKey] || sitPartKey;

  const pctTotal = `${coefTotal >= 1 ? '+' : ''}${((coefTotal - 1) * 100).toFixed(0)}%`;
  const pctEnt = `${coefEntretien >= 1 ? '+' : ''}${((coefEntretien - 1) * 100).toFixed(0)}%`;
  const pctGen = pct(coefSitGen);
  const pctPart = pct(coefSitPart);

  const cardStyle = `width:33%;background:#f3f6fa;border:1px solid #dce3ef;border-radius:4px;padding:10px;text-align:center;vertical-align:top;`;

  return `<div style="${S.section}">
    ${sectionHeader('§3 — Correctif d\'ensemble (Art. 324 P CGI)', pctTotal)}
    <table style="width:100%;border-collapse:separate;border-spacing:8px;padding:8px;">
      <tr>
        <td style="${cardStyle}">
          <div style="${S.cardLabel}">Entretien (Art. 324 Q)</div>
          <div style="${S.cardSub}">${entretienLabel}</div>
          <div style="${S.cardVal}">${pctEnt}</div>
        </td>
        <td style="${cardStyle}">
          <div style="${S.cardLabel}">Situation générale (Art. 324 R)</div>
          <div style="${S.cardSub}">${sitGenLabel}</div>
          <div style="${S.cardVal}">${pctGen}</div>
        </td>
        <td style="${cardStyle}">
          <div style="${S.cardLabel}">Situation particulière (Art. 324 S)</div>
          <div style="${S.cardSub}">${sitPartLabel}</div>
          <div style="${S.cardVal}">${pctPart}</div>
        </td>
      </tr>
    </table>
  </div>`;
}

function buildSection4(vlc: Record<string, any>): string {
  const eq = vlc.equivalences_superficielles;
  if (!eq || eq.total === 0) return '';
  const items: string[] = [];
  if (eq.details && typeof eq.details === 'object') {
    Object.entries(eq.details).forEach(([k, v]: any) => {
      if ((v || 0) > 0) items.push(`${k} : +${fmt(v)} m²`);
    });
  }
  if (items.length === 0) return '';
  const spans = items.map(i => `<span style="display:inline-block;background:#f3f6fa;border:1px solid #dce3ef;border-radius:3px;padding:4px 8px;font-size:12px;margin:2px;">${i}</span>`).join('');
  return `<div style="${S.section}">
    ${sectionHeader('§4 — Équivalences superficielles (Art. 324 S CGI)', `+${fmt(eq.total)} m²`)}
    <div style="margin:8px 0;padding:0 8px;">${spans}</div>
  </div>`;
}

function buildSection5(vlc: Record<string, any>): string {
  const vlc1970 = vlc.vlc_1970 || vlc.vlc_1970_totale || 0;
  const tarif = vlc.tarif_m2 || 0;
  const surface = vlc.surface_ponderee_totale || 0;
  const cat = vlc.categorie?.numero || vlc.categorie || '?';
  const catLabel = CATEGORIES_LABELS[Number(cat)] || '';
  return `<div style="${S.section}">
    ${sectionHeader(`§5 — VLC 1970 (Art. 324 A-N CGI) — Catégorie ${cat} : ${catLabel}`, `${fmt(vlc1970)} €`)}
    <div style="${S.formula}">
      ${fmt(surface)} m² × ${fmt(tarif)} €/m² = <strong>${fmt(vlc1970)} €</strong>
    </div>
  </div>`;
}

function buildSection6(vlc: Record<string, any>): string {
  const vlc1970 = vlc.vlc_1970 || vlc.vlc_1970_totale || 0;
  const coefAct = vlc.coefficient_actualisation || 1;
  const coefRev = vlc.coefficient_revalorisation || 3.825;
  const vlcAct = vlc.vlc_actualisee || (vlc1970 * coefAct * coefRev);
  const base = vlc.base_imposable || vlcAct * 0.5;
  return `<div style="${S.section}">
    ${sectionHeader('§6 — VLC actualisée (Art. 1388 CGI)', `${fmt(vlcAct)} €`)}
    <div style="${S.formula}">
      VLC 1970 (${fmt(vlc1970)} €) × Coef. actualisation (${fmt(coefAct)}) × Coef. revalorisation (${fmt(coefRev, 3)})<br>
      = <strong>${fmt(vlcAct)} €</strong> &nbsp;|&nbsp; Base imposable (50 %) = <strong>${fmt(base)} €</strong>
    </div>
  </div>`;
}

function buildSection7(vlc: Record<string, any>): string {
  const taxes = vlc.taxes || {};
  const rows: string[][] = [];
  if (taxes.communale) rows.push(['Taxe communale', `${(taxes.taux_communal || taxes.communale?.taux || 0).toFixed(2)} %`, `${fmt(taxes.communale?.montant ?? taxes.communale)} €`]);
  if (taxes.intercommunale) rows.push(['Taxe intercommunale', `${(taxes.taux_intercommunal || taxes.intercommunale?.taux || 0).toFixed(2)} %`, `${fmt(taxes.intercommunale?.montant ?? taxes.intercommunale)} €`]);
  if (taxes.teom || taxes.ordures_menageres) {
    const teomVal = taxes.teom || taxes.ordures_menageres?.montant || 0;
    const teomTaux = taxes.taux_teom || taxes.ordures_menageres?.taux;
    const teomTauxStr = teomTaux ? `${Number(teomTaux).toFixed(2)} %` : '-';
    rows.push(['TEOM (ordures)', teomTauxStr, `${fmt(teomVal)} €`]);
  }
  if (taxes.gemapi) {
    const gemapiData = taxes.gemapi;
    const gemapiTaux = taxes.taux_gemapi || (typeof gemapiData === 'object' ? gemapiData?.taux : null);
    rows.push(['GEMAPI', gemapiTaux ? `${Number(gemapiTaux).toFixed(2)} %` : '-', `${fmt(gemapiData?.montant ?? gemapiData)} €`]);
  }
  if (taxes.tse) {
    const tseTaux = taxes.taux_tse || (typeof taxes.tse === 'object' ? taxes.tse?.taux : null);
    rows.push(['TSE (Art. 1599 quater B bis)', tseTaux ? `${Number(tseTaux).toFixed(2)} %` : '-', `${fmt(taxes.tse?.montant ?? taxes.tse)} €`]);
  }
  if (taxes.frais_gestion) rows.push(['Frais de gestion (Art. 1641 CGI)', '3.00 %', `${fmt(taxes.frais_gestion?.total ?? taxes.frais_gestion)} €`]);
  if (rows.length === 0) return '';
  const taxeEstimee = vlc.taxe_fonciere_estimee || vlc.tf_estimee || 0;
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

export function buildVLCCalculationHTML(
  vlcResult: Record<string, any>,
  savedFormData?: Record<string, any>,
): string {
  if (!vlcResult || Object.keys(vlcResult).length === 0) return '';

  const sections = [
    buildSection1(vlcResult),
    buildSection2(vlcResult),
    buildSection2b(vlcResult),
    buildSection3(vlcResult, savedFormData),
    buildSection4(vlcResult),
    buildSection5(vlcResult),
    buildSection6(vlcResult),
    buildSection7(vlcResult),
  ].filter(Boolean).join('\n');

  return `<div style="font-family:Arial,sans-serif;font-size:13px;color:#333;max-width:680px;margin:0 auto;">${sections}</div>`;
}
