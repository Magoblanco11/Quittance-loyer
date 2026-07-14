/**
 * Service pour récupérer les taux de fiscalité locale (communaux et intercommunaux)
 * Source: https://data.economie.gouv.fr/explore/dataset/fiscalite-locale-des-particuliers/api/
 */

import { normalizeCodeInseeForFiscalite } from './inseeService';

export interface FiscaliteTauxData {
  codeInsee: string;
  commune: string;
  exercice: number;
  tauxGlobalBati: number;
  tauxCommunal: number;       // Taux communal seul (TFB)
  tauxIntercommunal: number;  // Taux intercommunal (EPCI)
  // Taxes annexes
  tauxTEOM: number;           // Taxe d'Enlèvement des Ordures Ménagères (taux_plein_teom)
  tauxGEMAPI: number;         // Gestion Milieux Aquatiques et Prévention Inondations (e52ggemapi)
  tauxTSE: number;            // Taxe Spéciale d'Équipement (e52)
  tauxTASARIF: number;        // TASARIF (e52a - Île-de-France)
  source: 'API_GOUV_FISCALITE';
}

export class FiscaliteTauxService {
  private static readonly API_BASE = 'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/fiscalite-locale-des-particuliers';

  /**
   * Récupère les taux de fiscalité locale pour une commune donnée
   * @param codeInsee Code INSEE de la commune (5 chiffres)
   * @param exercice Année fiscale (par défaut 2024)
   * @returns Données de fiscalité ou null si non trouvé
   */
  static async getTauxByCodeInsee(
    codeInsee: string,
    exercice: number = 2024
  ): Promise<FiscaliteTauxData | null> {
    try {
      // Normaliser les codes arrondissement (Paris, Lyon, Marseille)
      const normalizedCode = normalizeCodeInseeForFiscalite(codeInsee);
      console.log('🏛️ Recherche taux de fiscalité pour code INSEE:', codeInsee, normalizedCode !== codeInsee ? `(normalisé: ${normalizedCode})` : '', 'exercice:', exercice);

      // Construction de la requête avec filtre sur le code commune et l'exercice
      const url = `${this.API_BASE}/records?where=insee_com="${normalizedCode}" AND exercice=${exercice}&limit=1`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        console.error('❌ Erreur API fiscalité locale:', response.status);
        return null;
      }

      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const record = data.results[0];
        
        // Extraction des taux depuis l'API
        // Le taux global est la somme des taux communal et intercommunal
        // API utilise: e12vote (taux commune TFB), e32vote (taux EPCI TFB), taux_global_tfb
        const tauxCommunal = this.extractTaux(record, 'e12vote', 'taux_com_tfb', 'taux_communal_tfb', 'Taux_Com_TFB');
        const tauxIntercommunal = this.extractTaux(record, 'e32vote', 'taux_epci_tfb', 'taux_intercommunal_tfb', 'Taux_EPCI_TFB', 'taux_syndicat_tfb');
        const tauxGlobal = this.extractTaux(record, 'taux_global_tfb', 'Taux_Global_TFB') || (tauxCommunal + tauxIntercommunal);
        
        // Taxes annexes (TEOM, GEMAPI, TSE, TASARIF)
        const tauxTEOM = this.extractTaux(record, 'taux_plein_teom', 'Taux_Plein_TEOM', 'taux_teom');
        const tauxGEMAPI = this.extractTaux(record, 'e52ggemapi', 'E52GGEMAPI', 'taux_gemapi', 'b52ggemapi');
        const tauxTSE = this.extractTaux(record, 'e52', 'E52', 'taux_tse');
        const tauxTASARIF = this.extractTaux(record, 'e52a', 'E52A', 'taux_tasarif');
        
        const fiscaliteData: FiscaliteTauxData = {
          codeInsee: record.insee_com || codeInsee,
          commune: record.libcom || record.commune || '',
          exercice: record.exercice || exercice,
          tauxGlobalBati: tauxGlobal,
          tauxCommunal,
          tauxIntercommunal,
          tauxTEOM,
          tauxGEMAPI,
          tauxTSE,
          tauxTASARIF,
          source: 'API_GOUV_FISCALITE'
        };

        console.log('✅ Taux de fiscalité trouvés:', fiscaliteData);
        console.log('📋 Taxes annexes - TEOM:', tauxTEOM, '% | GEMAPI:', tauxGEMAPI, '% | TSE:', tauxTSE, '%');
        return fiscaliteData;
      }

      console.log('⚠️ Aucun taux trouvé pour ce code INSEE');
      return null;

    } catch (error) {
      console.error('❌ Erreur lors de la récupération des taux de fiscalité:', error);
      return null;
    }
  }

  /**
   * Extrait un taux depuis l'enregistrement API en essayant plusieurs noms de champs
   * @param record Enregistrement de l'API
   * @param fieldNames Noms de champs possibles
   * @returns Taux en pourcentage ou 0
   */
  private static extractTaux(record: any, ...fieldNames: string[]): number {
    for (const field of fieldNames) {
      if (record[field] !== undefined && record[field] !== null) {
        const value = parseFloat(record[field]);
        if (!isNaN(value)) {
          return value;
        }
      }
    }
    return 0;
  }

  /**
   * Recherche les communes par nom pour afficher les taux
   * @param query Nom de commune ou code postal
   * @param exercice Année fiscale
   * @param limit Nombre max de résultats
   * @returns Liste des communes avec leurs taux
   */
  static async searchCommunes(
    query: string,
    exercice: number = 2024,
    limit: number = 10
  ): Promise<FiscaliteTauxData[]> {
    try {
      if (query.length < 2) return [];

      // Recherche par nom de commune
      const url = `${this.API_BASE}/records?where=libcom LIKE "${query}%" AND exercice=${exercice}&limit=${limit}`;
      
      const response = await fetch(url);
      
      if (!response.ok) return [];

      const data = await response.json();
      
      return data.results?.map((record: any) => {
        const tauxCommunal = this.extractTaux(record, 'e12vote', 'taux_com_tfb', 'taux_communal_tfb', 'Taux_Com_TFB');
        const tauxIntercommunal = this.extractTaux(record, 'e32vote', 'taux_epci_tfb', 'taux_intercommunal_tfb', 'Taux_EPCI_TFB', 'taux_syndicat_tfb');
        const tauxGlobal = this.extractTaux(record, 'taux_global_tfb', 'Taux_Global_TFB') || (tauxCommunal + tauxIntercommunal);
        const tauxTEOM = this.extractTaux(record, 'taux_plein_teom', 'Taux_Plein_TEOM', 'taux_teom');
        const tauxGEMAPI = this.extractTaux(record, 'e52ggemapi', 'E52GGEMAPI', 'taux_gemapi', 'b52ggemapi');
        const tauxTSE = this.extractTaux(record, 'e52', 'E52', 'taux_tse');
        const tauxTASARIF = this.extractTaux(record, 'e52a', 'E52A', 'taux_tasarif');
        
        return {
          codeInsee: record.insee_com,
          commune: record.libcom || record.commune,
          exercice: record.exercice || exercice,
          tauxGlobalBati: tauxGlobal,
          tauxCommunal,
          tauxIntercommunal,
          tauxTEOM,
          tauxGEMAPI,
          tauxTSE,
          tauxTASARIF,
          source: 'API_GOUV_FISCALITE' as const
        };
      }) || [];

    } catch (error) {
      console.error('❌ Erreur recherche communes fiscalité:', error);
      return [];
    }
  }
}
