/**
 * Service pour récupérer les taux de fiscalité locale (communaux et intercommunaux)
 * Source: https://data.economie.gouv.fr/explore/dataset/fiscalite-locale-des-particuliers/api/
 */

export interface FiscaliteTauxData {
  codeInsee: string;
  commune: string;
  exercice: number;
  tauxGlobalBati: number;
  tauxCommunal: number;       // Taux communal seul (TFB)
  tauxIntercommunal: number;  // Taux intercommunal (EPCI)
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
      console.log('🏛️ Recherche taux de fiscalité pour code INSEE:', codeInsee, 'exercice:', exercice);

      // Construction de la requête avec filtre sur le code commune et l'exercice
      // Format de la clause WHERE selon l'API data.economie.gouv.fr
      const whereClause = `insee_com="${codeInsee}" AND exercice=${exercice}`;
      const url = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause)}&limit=1`;
      
      console.log('🔗 URL API fiscalité:', url);
      console.log('🔍 Clause WHERE:', whereClause);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        console.error('❌ Erreur API fiscalité locale:', response.status);
        return null;
      }

      const data = await response.json();
      
      console.log('📊 Réponse API fiscalité brute:', JSON.stringify(data).substring(0, 500));
      
      // L'API peut retourner les données dans 'results' ou 'records'
      const results = data.results || data.records || [];
      
      if (results.length > 0) {
        // Extraire les données selon le format de l'API
        const extractRecordData = (item: any): any => {
          if (item.record?.fields) return item.record.fields;
          if (item.record) return item.record;
          return item;
        };
        
        const record = extractRecordData(results[0]);
        
        console.log('📋 Enregistrement fiscalité extrait:', {
          hasInseeCom: !!record.insee_com,
          hasLibcom: !!record.libcom,
          hasE12vote: !!record.e12vote,
          hasE32vote: !!record.e32vote,
          hasTauxGlobalTfb: !!record.taux_global_tfb,
          keys: Object.keys(record)
        });
        
        // Extraction des taux depuis l'API
        // Le taux global est la somme des taux communal et intercommunal
        // API utilise: e12vote (taux commune TFB), e32vote (taux EPCI TFB), taux_global_tfb
        // Essayer plusieurs variantes de noms de champs
        const tauxCommunal = this.extractTaux(
          record, 
          'e12vote', 
          'E12vote',
          'taux_com_tfb', 
          'Taux_Com_TFB',
          'taux_communal_tfb',
          'Taux_communal_TFB',
          'taux_communal',
          'Taux communal'
        );
        const tauxIntercommunal = this.extractTaux(
          record, 
          'e32vote',
          'E32vote',
          'taux_epci_tfb', 
          'Taux_EPCI_TFB',
          'taux_intercommunal_tfb',
          'Taux_intercommunal_TFB',
          'taux_syndicat_tfb',
          'Taux_syndicat_TFB',
          'taux_intercommunal',
          'Taux intercommunal'
        );
        const tauxGlobal = this.extractTaux(
          record, 
          'taux_global_tfb', 
          'Taux_Global_TFB',
          'taux_global',
          'Taux global'
        ) || (tauxCommunal + tauxIntercommunal);
        
        // Validation des données
        if (tauxGlobal <= 0 && tauxCommunal <= 0 && tauxIntercommunal <= 0) {
          console.warn('⚠️ Aucun taux valide trouvé dans l\'enregistrement');
        }
        
        const codeInseeExtracted = record.insee_com || 
                                  record.Insee_com || 
                                  record['Code INSEE'] || 
                                  record.code_insee ||
                                  codeInsee;
        const communeExtracted = record.libcom || 
                                record.Libcom || 
                                record.commune || 
                                record.Commune ||
                                record['Nom de la commune'] ||
                                '';
        const exerciceExtracted = record.exercice || 
                                 record.Exercice || 
                                 record['Année'] ||
                                 exercice;
        
        const fiscaliteData: FiscaliteTauxData = {
          codeInsee: codeInseeExtracted,
          commune: communeExtracted,
          exercice: typeof exerciceExtracted === 'number' ? exerciceExtracted : parseInt(String(exerciceExtracted), 10) || exercice,
          tauxGlobalBati: tauxGlobal,
          tauxCommunal,
          tauxIntercommunal,
          source: 'API_GOUV_FISCALITE'
        };

        console.log('✅ Taux de fiscalité trouvés:', fiscaliteData);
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
      const whereClause = `libcom LIKE "${query}%" AND exercice=${exercice}`;
      const url = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause)}&limit=${limit}`;
      
      console.log('🔗 URL API fiscalité recherche:', url);
      
      const response = await fetch(url);
      
      if (!response.ok) return [];

      const data = await response.json();
      
      const results = data.results || data.records || [];
      const extractRecordData = (item: any): any => {
        if (item.record?.fields) return item.record.fields;
        if (item.record) return item.record;
        return item;
      };
      
      return results
        .map((item: any) => {
          const record = extractRecordData(item);
          const tauxCommunal = this.extractTaux(
            record, 
            'e12vote', 
            'E12vote',
            'taux_com_tfb', 
            'Taux_Com_TFB',
            'taux_communal_tfb',
            'taux_communal'
          );
          const tauxIntercommunal = this.extractTaux(
            record, 
            'e32vote',
            'E32vote',
            'taux_epci_tfb', 
            'Taux_EPCI_TFB',
            'taux_intercommunal_tfb',
            'taux_syndicat_tfb',
            'taux_intercommunal'
          );
          const tauxGlobal = this.extractTaux(
            record, 
            'taux_global_tfb', 
            'Taux_Global_TFB',
            'taux_global'
          ) || (tauxCommunal + tauxIntercommunal);
          
          const codeInsee = record.insee_com || record.Insee_com || record['Code INSEE'] || '';
          const commune = record.libcom || record.Libcom || record.commune || record.Commune || '';
          
          if (!codeInsee || !commune) return null;
          
          return {
            codeInsee,
            commune,
            exercice: record.exercice || record.Exercice || exercice,
            tauxGlobalBati: tauxGlobal,
            tauxCommunal,
            tauxIntercommunal,
            source: 'API_GOUV_FISCALITE' as const
          };
        })
        .filter((item): item is FiscaliteTauxData => item !== null);

    } catch (error) {
      console.error('❌ Erreur recherche communes fiscalité:', error);
      return [];
    }
  }
}
