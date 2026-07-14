import { describe, it, expect } from 'vitest';
import { formatMontant, getPeriodeLabel, getTotalQuittance, MOIS_FR } from '../quittanceLoyerPdf';

describe('quittanceLoyerPdf', () => {
  describe('getTotalQuittance', () => {
    it('additionne loyer et charges', () => {
      expect(getTotalQuittance({ loyerHorsCharges: 850, charges: 75 })).toBe(925);
    });

    it('évite les erreurs d\'arrondi flottant', () => {
      expect(getTotalQuittance({ loyerHorsCharges: 0.1, charges: 0.2 })).toBe(0.3);
    });

    it('gère des charges à zéro', () => {
      expect(getTotalQuittance({ loyerHorsCharges: 600, charges: 0 })).toBe(600);
    });
  });

  describe('formatMontant', () => {
    it('formate avec virgule et deux décimales', () => {
      expect(formatMontant(925)).toBe('925,00 €');
      expect(formatMontant(75.5)).toBe('75,50 €');
    });
  });

  describe('getPeriodeLabel', () => {
    it('couvre le mois entier avec le bon dernier jour', () => {
      expect(getPeriodeLabel(1, 2026)).toBe('du 1er janvier 2026 au 31 janvier 2026');
      expect(getPeriodeLabel(4, 2026)).toBe('du 1er avril 2026 au 30 avril 2026');
    });

    it('gère février des années bissextiles', () => {
      expect(getPeriodeLabel(2, 2024)).toBe('du 1er février 2024 au 29 février 2024');
      expect(getPeriodeLabel(2, 2026)).toBe('du 1er février 2026 au 28 février 2026');
    });
  });

  it('expose les 12 mois en français', () => {
    expect(MOIS_FR).toHaveLength(12);
    expect(MOIS_FR[0]).toBe('janvier');
    expect(MOIS_FR[11]).toBe('décembre');
  });
});
