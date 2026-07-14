/**
 * Service pour récupérer les tarifs locatifs communaux depuis l'API du gouvernement français
 * 
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║                         SOURCE OFFICIELLE DES DONNÉES                         ║
 * ╠═══════════════════════════════════════════════════════════════════════════════╣
 * ║ Producteur : Direction Générale des Finances Publiques (DGFIP)                ║
 * ║ Portail    : https://data.economie.gouv.fr                                    ║
 * ║ Dataset    : descriptif-tarifs-des-locaux-d-habitation_2024                   ║
 * ║ Licence    : Licence Ouverte v2.0 (Etalab)                                    ║
 * ║ Base légale: Article 1496 du Code Général des Impôts                          ║
 * ║ Référence  : Tarifs au 1er janvier 1970 (métropole)                           ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 * 
 * Structure des données:
 * - nom_de_la_commune: Nom de la commune
 * - departement: Code département (2 chiffres)
 * - code_commune: Code commune (3 chiffres, sans le département)
 * - nature_locaux: Nature des locaux (D = dépendances, H = habitation, etc.)
 * - serie_tarif_bati: Série du tarif
 * - categorie: Catégorie du local (1 à 8, ou A, B, C...)
 * - vl_au_m2: Valeur locative au m²
 */

import { normalizeCodeInseeForFiscalite } from './inseeService';
import type { CategorieDependance } from './vlcHabitationCalculations';

export interface CommunalTarifData {
  codeCommune: string;
  nomCommune: string;
  departement: string;
  tarif_m2: number;
  categorie?: string;
  nature_locaux?: string;
  allCategories?: CategoryTarif[];
  source: DataSource;
  reliability: 'official' | 'estimated' | 'fallback';
  lastUpdated: string;
  datasetYear: number;
}

export interface CategoryTarif {
  categorie: string;
  vl_au_m2: number;
  nature_locaux: string;
}

/**
 * Tarifs officiels des dépendances (nature_locaux="D") d'une commune,
 * agrégés par catégorie A/B/C/D (moyenne des séries multiples).
 */
export interface TarifsDependances {
  parCategorie: Partial<Record<CategorieDependance, number>>; // €/m² par catégorie A-D
  moyenne?: number;             // moyenne de tous les enregistrements D valides de la commune
  reliability: 'official' | 'estimated' | 'none';
}

export interface DataSource {
  name: string;
  producer: string;
  url: string;
  dataset: string;
  license: string;
  legalBasis: string;
  referenceDate: string;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

const OFFICIAL_SOURCE: DataSource = {
  name: 'API Tarifs Locatifs DGFIP',
  producer: 'Direction Générale des Finances Publiques (DGFIP)',
  url: 'https://data.economie.gouv.fr',
  dataset: 'descriptif-tarifs-des-locaux-d-habitation_2024',
  license: 'Licence Ouverte v2.0 (Etalab)',
  legalBasis: 'Article 1496 du Code Général des Impôts',
  referenceDate: '1er janvier 1970 (métropole)'
};

export class CommunalTarifService {
  private static readonly DATASET_YEAR = 2024;
  private static readonly API_BASE = `https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/descriptif-tarifs-des-locaux-d-habitation_${this.DATASET_YEAR}`;
  private static readonly CACHE_KEY_PREFIX = 'communal_tarif_';
  private static readonly CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 heures
  private static readonly MAX_RETRIES = 3;
  private static readonly RETRY_DELAY_MS = 1000;

  /**
   * Récupère les informations de la source officielle
   */
  static getSourceInfo(): DataSource {
    return { ...OFFICIAL_SOURCE };
  }

  /**
   * Récupère l'année du dataset actuellement utilisé
   */
  static getDatasetYear(): number {
    return this.DATASET_YEAR;
  }

  /**
   * Gestion du cache localStorage
   */
  private static getCacheKey(key: string): string {
    return `${this.CACHE_KEY_PREFIX}${key}`;
  }

  private static getFromCache<T>(key: string): T | null {
    try {
      const cached = localStorage.getItem(this.getCacheKey(key));
      if (!cached) return null;

      const entry: CacheEntry<T> = JSON.parse(cached);
      const now = Date.now();
      
      if (now > entry.expiry) {
        localStorage.removeItem(this.getCacheKey(key));
        return null;
      }

      console.log(`📦 Cache hit pour ${key}`);
      return entry.data;
    } catch (error) {
      console.warn('⚠️ Erreur lecture cache:', error);
      return null;
    }
  }

  private static setCache<T>(key: string, data: T): void {
    try {
      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        expiry: Date.now() + this.CACHE_DURATION_MS
      };
      localStorage.setItem(this.getCacheKey(key), JSON.stringify(entry));
      console.log(`💾 Cache mis à jour pour ${key}`);
    } catch (error) {
      console.warn('⚠️ Erreur écriture cache:', error);
    }
  }

  /**
   * Fetch avec retry automatique
   */
  private static async fetchWithRetry(url: string, retries: number = this.MAX_RETRIES): Promise<Response> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`🔄 Tentative ${attempt}/${retries} - ${url}`);
        const response = await fetch(url);
        
        if (response.ok) {
          return response;
        }

        if (response.status === 429) {
          // Rate limiting - attendre plus longtemps
          await new Promise(resolve => setTimeout(resolve, this.RETRY_DELAY_MS * attempt * 2));
          continue;
        }

        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      } catch (error) {
        lastError = error as Error;
        console.warn(`⚠️ Tentative ${attempt} échouée:`, error);
        
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, this.RETRY_DELAY_MS * attempt));
        }
      }
    }

    throw lastError || new Error('Échec après plusieurs tentatives');
  }

  /**
   * Extrait le département et le code commune depuis un code INSEE
   * Code INSEE = département (2 chiffres) + commune (3 chiffres)
   * Exemple: 41097 -> département=41, commune=97
   */
  private static parseCodeInsee(codeInsee: string): { departement: string; codeCommune: number; codeCommuneStr: string } | null {
    if (!codeInsee || codeInsee.length < 4) return null;

    // Gérer les cas particuliers (Corse: 2A, 2B)
    if (codeInsee.startsWith('2A') || codeInsee.startsWith('2B')) {
      const communeStr = codeInsee.substring(2);
      return {
        departement: codeInsee.substring(0, 2),
        codeCommune: parseInt(communeStr, 10),
        codeCommuneStr: communeStr.padStart(3, '0'),
      };
    }

    // Cas standard: les 2 premiers chiffres sont le département
    const departement = codeInsee.substring(0, 2);
    const communeStr = codeInsee.substring(2);
    const codeCommune = parseInt(communeStr, 10);

    if (isNaN(codeCommune)) return null;

    // codeCommuneStr: chaîne à 3 chiffres avec zéro(s) de tête (ex: Paris → "056")
    // Le dataset DGFIP stocke code_commune comme chaîne, pas entier
    return { departement, codeCommune, codeCommuneStr: communeStr.padStart(3, '0') };
  }

  /**
   * Récupère les tarifs locatifs par m² pour une commune donnée
   * @param codeInsee Code INSEE de la commune (5 chiffres)
   * @param propertyCategory Catégorie du bien (1-8 ou A-H) optionnel
   * @param natureLocaux Code nature des locaux: "M" (maison), "A" (appartement), ou undefined pour tous
   * @param communeName Nom de la commune (fallback si les codes ne retournent rien)
   * @returns Données de tarif ou null si non trouvé
   */
  static async getTarifByCodeInsee(
    codeInsee: string,
    propertyCategory?: string,
    natureLocaux?: string,
    communeName?: string
  ): Promise<CommunalTarifData | null> {
    // Vérifier le cache en premier
    const cacheKey = `tarif_${codeInsee}_${propertyCategory || 'all'}_${natureLocaux || 'all'}`;
    const cached = this.getFromCache<CommunalTarifData>(cacheKey);
    if (cached) return cached;

    try {
      // Le dataset DGFIP stocke les données à l'échelle des ARRONDISSEMENTS :
      // - Paris 1er  : departement="75", code_commune="101" (pas "056")
      // - Lyon 3e    : departement="69", code_commune="383" (pas "123")
      // - Marseille 5e: departement="13", code_commune="205" (pas "055")
      // → On essaie d'abord le code ORIGINAL (arrondissement), puis le code normalisé en fallback.
      const normalizedCode = normalizeCodeInseeForFiscalite(codeInsee);
      console.log('🏘️ Recherche tarif communal pour code INSEE:', codeInsee, normalizedCode !== codeInsee ? `(normalisé: ${normalizedCode})` : '');

      const parsedOriginal = this.parseCodeInsee(codeInsee);
      if (!parsedOriginal) {
        console.error('❌ Code INSEE invalide:', codeInsee);
        return null;
      }

      const { departement, codeCommuneStr } = parsedOriginal;
      console.log(`📍 Département: ${departement}, Code commune (original): ${codeCommuneStr}`);

      const buildWhereClause = (dept: string, commStr: string) => {
        if (natureLocaux) {
          return `departement="${dept}" AND code_commune="${commStr}" AND nature_locaux="${natureLocaux}"`;
        }
        return `departement="${dept}" AND code_commune="${commStr}" AND (nature_locaux="M" OR nature_locaux="A")`;
      };

      // Pass 1 : code original (arrondissement) — c'est ce que le dataset utilise
      const whereClause = buildWhereClause(departement, codeCommuneStr);
      const url = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause)}&limit=50`;
      console.log('🔗 URL API (pass 1):', url);

      const response = await this.fetchWithRetry(url);
      const data = await response.json();
      console.log('📊 Réponse API:', JSON.stringify(data).substring(0, 300));

      let results = data.results || data.records || [];

      // Pass 2 : code normalisé (commune-mère) — fallback si le dataset migre ou pour communes normales
      if (results.length === 0 && normalizedCode !== codeInsee) {
        console.log('🔄 Pass 2 : tentative avec le code normalisé', normalizedCode);
        const parsedNorm = this.parseCodeInsee(normalizedCode);
        if (parsedNorm) {
          const whereClause2 = buildWhereClause(parsedNorm.departement, parsedNorm.codeCommuneStr);
          const url2 = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause2)}&limit=50`;
          console.log('🔗 URL API (pass 2):', url2);
          const response2 = await this.fetchWithRetry(url2);
          const data2 = await response2.json();
          results = data2.results || data2.records || [];
          if (results.length > 0) console.log(`✅ Pass 2 a trouvé ${results.length} résultats`);
        }
      }

      // Pass 3 : sans filtre nature_locaux (certaines communes utilisent "H" au lieu de "M"/"A")
      if (results.length === 0 && !natureLocaux) {
        console.log('🔄 Pass 3 : tentative sans filtre nature_locaux');
        const whereClause3 = `departement="${departement}" AND code_commune="${codeCommuneStr}"`;
        const url3 = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause3)}&limit=50`;
        console.log('🔗 URL API (pass 3):', url3);
        const response3 = await this.fetchWithRetry(url3);
        const data3 = await response3.json();
        results = data3.results || data3.records || [];
        if (results.length > 0) console.log(`✅ Pass 3 a trouvé ${results.length} résultats`);
      }

      // Pass 4 : recherche par nom de commune avec LIKE
      // "Paris" → LIKE "PARIS%" → matche "PARIS 01"..."PARIS 20", "LYON 01"..."LYON 09", etc.
      if (results.length === 0 && communeName) {
        const upperName = communeName.toUpperCase().trim();
        console.log('🔄 Pass 4 : tentative par nom de commune LIKE', upperName);
        const natureFilter = natureLocaux
          ? `nature_locaux="${natureLocaux}"`
          : `(nature_locaux="M" OR nature_locaux="A")`;
        const whereClause4 = `nom_de_la_commune LIKE "${upperName}%" AND ${natureFilter}`;
        const url4 = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause4)}&limit=50`;
        console.log('🔗 URL API (pass 4):', url4);
        const response4 = await this.fetchWithRetry(url4);
        const data4 = await response4.json();
        results = data4.results || data4.records || [];
        if (results.length > 0) console.log(`✅ Pass 4 a trouvé ${results.length} résultats via nom LIKE "${upperName}%"`);
      }
      
      if (results.length > 0) {
        // Extraire les données : l'API peut retourner { record: { fields: {...} } } ou directement les champs
        const extractRecordData = (item: any): any => {
          // Format 1: { record: { fields: { categorie: ..., vl_au_m2: ... } } }
          if (item.record?.fields) {
            return item.record.fields;
          }
          // Format 2: { record: { categorie: ..., vl_au_m2: ... } }
          if (item.record) {
            return item.record;
          }
          // Format 3: { categorie: ..., vl_au_m2: ... } (direct)
          return item;
        };
        
        const records = results.map(extractRecordData);
        const firstRecord = records[0];
        
        // Validation des données extraites
        if (!firstRecord) {
          console.error('❌ Impossible d\'extraire les données du premier enregistrement');
          return null;
        }
        
        console.log('📋 Premier enregistrement extrait:', {
          hasCategorie: !!firstRecord.categorie,
          hasVlAuM2: !!firstRecord.vl_au_m2,
          hasNomCommune: !!firstRecord.nom_de_la_commune,
          hasDepartement: !!firstRecord.departement,
          hasCodeCommune: !!firstRecord.code_commune,
          keys: Object.keys(firstRecord)
        });
        
        // Collecter tous les tarifs par catégorie avec validation
        const allCategories: CategoryTarif[] = records
          .map((r: any) => {
            const categorie = r.categorie || r.Categorie || r.catégorie;
            const vlAuM2 = r.vl_au_m2 || r.VL_au_m2 || r['vl_au_m²'] || r['Valeur locative au m²'];
            const natureLocaux = r.nature_locaux || r.Nature_locaux || r['nature des locaux'];
            
            if (!categorie || !vlAuM2) {
              console.warn('⚠️ Enregistrement incomplet:', { categorie, vlAuM2, natureLocaux, keys: Object.keys(r) });
              return null;
            }
            
            return {
              categorie: String(categorie),
              vl_au_m2: typeof vlAuM2 === 'number' ? vlAuM2 : parseFloat(String(vlAuM2).replace(',', '.')),
              nature_locaux: natureLocaux || 'H'
            };
          })
          .filter((cat): cat is CategoryTarif => cat !== null);

        // Trouver le tarif pour la catégorie demandée ou utiliser la moyenne
        let tarifM2: number;
        let reliability: 'official' | 'estimated' = 'official';
        
        if (propertyCategory && allCategories.length > 0) {
          // 1. Match exact
          let matchingCategory = allCategories.find((cat) => 
            cat.categorie === propertyCategory || 
            cat.categorie === propertyCategory.toUpperCase() ||
            String(cat.categorie) === String(propertyCategory)
          );
          // 2. Match avec suffixe "M" ou "A" (ex: "6" → "6M", "6A")
          if (!matchingCategory) {
            matchingCategory = allCategories.find((cat) =>
              cat.categorie === propertyCategory + "M" ||
              cat.categorie === propertyCategory + "A"
            );
            if (matchingCategory) {
              console.log(`✅ Tarif trouvé via variante suffixée ${matchingCategory.categorie} pour catégorie ${propertyCategory}: ${matchingCategory.vl_au_m2} €/m²`);
            }
          }
          // 3. Match inverse : strip suffix (ex: "6M" → "6")
          if (!matchingCategory && /[A-Za-z]$/.test(propertyCategory)) {
            const numericPart = propertyCategory.replace(/[A-Za-z]+$/, '');
            matchingCategory = allCategories.find((cat) => cat.categorie === numericPart);
            if (matchingCategory) {
              console.log(`✅ Tarif trouvé via partie numérique ${numericPart} pour catégorie ${propertyCategory}: ${matchingCategory.vl_au_m2} €/m²`);
            }
          }
          if (matchingCategory) {
            tarifM2 = matchingCategory.vl_au_m2;
            console.log(`✅ Tarif trouvé pour catégorie ${propertyCategory}: ${tarifM2} €/m²`);
          } else {
            // Catégorie exacte absente → chercher la catégorie numérique la plus proche
            const requestedNum = parseInt(propertyCategory, 10);
            let closestCategory: CategoryTarif | undefined;
            if (!isNaN(requestedNum)) {
              const sorted = allCategories
                .filter(c => !isNaN(parseInt(c.categorie, 10)))
                .sort((a, b) =>
                  Math.abs(parseInt(a.categorie, 10) - requestedNum) -
                  Math.abs(parseInt(b.categorie, 10) - requestedNum)
                );
              closestCategory = sorted[0];
            }
            if (closestCategory) {
              tarifM2 = closestCategory.vl_au_m2;
              reliability = 'estimated';
              console.warn(`⚠️ Catégorie ${propertyCategory} absente de la commune, catégorie la plus proche utilisée (${closestCategory.categorie}): ${tarifM2} €/m²`);
            } else {
              tarifM2 = this.calculateAverageTarifFromCategories(allCategories);
              reliability = 'estimated';
              console.warn(`⚠️ Catégorie ${propertyCategory} non trouvée, moyenne locale utilisée: ${tarifM2} €/m²`);
            }
          }
        } else {
          // Calculer la moyenne des tarifs habitation
          tarifM2 = this.calculateAverageTarifFromCategories(allCategories);
          reliability = 'estimated';
          console.log(`📊 Tarif moyen calculé: ${tarifM2} €/m²`);
        }
        
        // Validation du tarif
        if (!tarifM2 || isNaN(tarifM2) || tarifM2 <= 0) {
          console.error('❌ Tarif invalide calculé:', tarifM2);
          return null;
        }
        
        // Extraire les informations de la commune avec plusieurs formats possibles
        const nomCommune = firstRecord.nom_de_la_commune || 
                          firstRecord.Nom_de_la_commune || 
                          firstRecord['Nom de la commune'] || 
                          firstRecord.commune || 
                          '';
        const departement = firstRecord.departement || 
                           firstRecord.Departement || 
                           firstRecord.département || 
                           '';
        
        if (!nomCommune || !departement) {
          console.warn('⚠️ Données de commune incomplètes:', { nomCommune, departement, keys: Object.keys(firstRecord) });
        }
        
        const tarifData: CommunalTarifData = {
          codeCommune: codeInsee,
          nomCommune,
          departement,
          tarif_m2: tarifM2,
          categorie: propertyCategory || 'MOYENNE',
          nature_locaux: natureLocaux || 'M/A',
          allCategories: allCategories.length > 0 ? allCategories : undefined,
          source: OFFICIAL_SOURCE,
          reliability,
          lastUpdated: new Date().toISOString(),
          datasetYear: this.DATASET_YEAR
        };

        // Mettre en cache
        this.setCache(cacheKey, tarifData);

        console.log('✅ Tarif communal trouvé:', tarifData);
        return tarifData;
      }

      console.log('⚠️ Aucun tarif trouvé pour ce code INSEE');
      return null;

    } catch (error) {
      console.error('❌ Erreur lors de la récupération du tarif communal:', error);
      return null;
    }
  }

  /**
   * Calcule le tarif moyen à partir des catégories extraites
   */
  private static calculateAverageTarifFromCategories(categories: CategoryTarif[]): number {
    if (!categories || categories.length === 0) return 0;
    
    const validTarifs = categories
      .filter((cat) => cat.vl_au_m2 && !isNaN(cat.vl_au_m2) && cat.vl_au_m2 > 0)
      .map((cat) => cat.vl_au_m2);
    
    if (validTarifs.length === 0) return 0;
    
    const average = validTarifs.reduce((sum: number, t: number) => sum + t, 0) / validTarifs.length;
    return Math.round(average * 100) / 100; // Arrondir à 2 décimales
  }

  /**
   * Calcule le tarif moyen à partir des enregistrements bruts (méthode legacy)
   * @deprecated Utiliser calculateAverageTarifFromCategories à la place
   */
  private static calculateAverageTarif(records: any[]): number {
    if (!records || records.length === 0) return 0;
    
    const validTarifs = records
      .map((r: any) => {
        const vlAuM2 = r.vl_au_m2 || r.VL_au_m2 || r['vl_au_m²'] || r['Valeur locative au m²'];
        if (vlAuM2 && !isNaN(vlAuM2)) {
          return typeof vlAuM2 === 'number' ? vlAuM2 : parseFloat(String(vlAuM2).replace(',', '.'));
        }
        return null;
      })
      .filter((t): t is number => t !== null && t > 0);
    
    if (validTarifs.length === 0) return 0;
    
    const average = validTarifs.reduce((sum: number, t: number) => sum + t, 0) / validTarifs.length;
    return Math.round(average * 100) / 100;
  }

  /**
   * Récupère tous les tarifs par catégorie pour une commune (habitations + dépendances)
   * @param codeInsee Code INSEE de la commune
   * @param natureLocaux Filtrer par nature: "M" (maison), "A" (appartement), "D" (dépendance), ou undefined pour tous
   * @returns Liste des tarifs par catégorie avec nature des locaux
   */
  static async getAllCategoryTarifs(codeInsee: string, natureLocaux?: string): Promise<CategoryTarif[]> {
    // Vérifier le cache
    const cacheKey = `categories_${codeInsee}_${natureLocaux || 'all'}`;
    const cached = this.getFromCache<CategoryTarif[]>(cacheKey);
    if (cached) return cached;

    try {
      const normalizedCode = normalizeCodeInseeForFiscalite(codeInsee);
      const parsed = this.parseCodeInsee(normalizedCode);
      if (!parsed) return [];

      const { departement, codeCommuneStr } = parsed;
      // Récupérer selon le filtre ou tous les types
      // IMPORTANT: code_commune est une chaîne à 3 chiffres dans l'API DGFIP
      let whereClause: string;
      if (natureLocaux) {
        whereClause = `departement="${departement}" AND code_commune="${codeCommuneStr}" AND nature_locaux="${natureLocaux}"`;
      } else {
        whereClause = `departement="${departement}" AND code_commune="${codeCommuneStr}"`;
      }
      const url = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause)}&limit=50`;
      
      const response = await this.fetchWithRetry(url);
      const data = await response.json();
      
      // Extraire les données selon le format de l'API
      const results = data.results || data.records || [];
      const extractRecordData = (item: any): any => {
        if (item.record?.fields) return item.record.fields;
        if (item.record) return item.record;
        return item;
      };
      
      const categories = results
        .map((r: any) => {
          const record = extractRecordData(r);
          const categorie = record.categorie || record.Categorie || record.catégorie;
          const vlAuM2 = record.vl_au_m2 || record.VL_au_m2 || record['vl_au_m²'];
          const natureLocaux = record.nature_locaux || record.Nature_locaux || record['nature des locaux'];
          
          if (!categorie || !vlAuM2) return null;
          
          return {
            categorie: String(categorie),
            vl_au_m2: typeof vlAuM2 === 'number' ? vlAuM2 : parseFloat(String(vlAuM2).replace(',', '.')),
            nature_locaux: natureLocaux || 'H'
          };
        })
        .filter((cat): cat is CategoryTarif => cat !== null);

      // Mettre en cache
      if (categories.length > 0) {
        this.setCache(cacheKey, categories);
      }

      return categories;

    } catch (error) {
      console.error('❌ Erreur récupération catégories:', error);
      return [];
    }
  }

  /**
   * Normalise la chaîne `categorie` d'un enregistrement dépendance (nature_locaux="D")
   * vers la nomenclature A/B/C/D. Volontairement conservateur : match exact, puis
   * préfixe strict (« B (BOX) » → B ; « D2 » rejeté pour ne pas confondre avec
   * d'éventuelles sous-classes de qualité). Retourne null si non reconnu — l'enregistrement
   * alimente alors uniquement la moyenne.
   */
  static normalizeCategorieDependance(raw: string): CategorieDependance | null {
    if (!raw) return null;
    const s = String(raw).trim().toUpperCase();
    if (s === 'A' || s === 'B' || s === 'C' || s === 'D') return s;
    const prefix = s.match(/^([A-D])(?![A-Z0-9])/);
    if (prefix) return prefix[1] as CategorieDependance;
    return null;
  }

  /**
   * Agrège des enregistrements bruts nature_locaux="D" en tarifs par catégorie A/B/C/D.
   * Les séries multiples d'une même catégorie sont moyennées (même logique que
   * l'affichage TarifCommunalInfo). Pure — testable sans réseau.
   */
  static buildTarifsDependances(categories: CategoryTarif[]): TarifsDependances {
    const valides = (categories || []).filter(
      (c) => c && Number.isFinite(c.vl_au_m2) && c.vl_au_m2 > 0
    );

    const grouped: Partial<Record<CategorieDependance, number[]>> = {};
    for (const cat of valides) {
      const key = this.normalizeCategorieDependance(cat.categorie);
      if (key) {
        (grouped[key] = grouped[key] || []).push(cat.vl_au_m2);
      }
    }

    const parCategorie: Partial<Record<CategorieDependance, number>> = {};
    for (const [key, tarifs] of Object.entries(grouped) as [CategorieDependance, number[]][]) {
      parCategorie[key] = Math.round((tarifs.reduce((a, b) => a + b, 0) / tarifs.length) * 100) / 100;
    }

    const moyenne = valides.length > 0
      ? Math.round((valides.reduce((sum, c) => sum + c.vl_au_m2, 0) / valides.length) * 100) / 100
      : undefined;

    const reliability: TarifsDependances['reliability'] =
      Object.keys(parCategorie).length > 0 ? 'official' : moyenne !== undefined ? 'estimated' : 'none';

    return { parCategorie, moyenne, reliability };
  }

  /**
   * Récupère les tarifs dépendances (nature_locaux="D") d'une commune, agrégés
   * par catégorie A/B/C/D. Hérite du cache localStorage (24h) et du retry de
   * getAllCategoryTarifs.
   */
  static async getTarifsDependancesParCategorie(codeInsee: string): Promise<TarifsDependances> {
    const categories = await this.getAllCategoryTarifs(codeInsee, 'D');
    return this.buildTarifsDependances(categories);
  }

  /**
   * Résout le €/m² à appliquer pour une catégorie de dépendance donnée.
   * Chaîne de repli : tarif exact de la catégorie → moyenne des dépendances de la
   * commune → null (l'appelant retombe alors sur le tarif habitation).
   */
  static resolveTarifDependance(
    tarifs: TarifsDependances | null,
    categorie: CategorieDependance
  ): { tarif: number; source: 'categorie' | 'moyenne' } | null {
    if (!tarifs) return null;
    const exact = tarifs.parCategorie[categorie];
    if (exact !== undefined && exact > 0) return { tarif: exact, source: 'categorie' };
    if (tarifs.moyenne !== undefined && tarifs.moyenne > 0) return { tarif: tarifs.moyenne, source: 'moyenne' };
    return null;
  }

  /**
   * Recherche les tarifs pour plusieurs communes (autocomplete)
   * @param query Nom de commune ou code postal
   * @param limit Nombre max de résultats
   * @returns Liste des communes avec leurs tarifs
   */
  static async searchCommunes(
    query: string,
    limit: number = 10
  ): Promise<CommunalTarifData[]> {
    try {
      if (query.length < 2) return [];

      // Recherche par nom de commune
      // Note: L'API data.economie.gouv.fr peut utiliser différentes syntaxes pour LIKE
      // Format 1: LIKE "pattern%" (standard SQL)
      // Format 2: starts_with(nom_champ, "pattern")
      // Essayer d'abord avec LIKE, puis avec starts_with si nécessaire
      const whereClause = `nom_de_la_commune LIKE "${query.toUpperCase()}%"`;
      const url = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause)}&limit=${limit}&group_by=departement,code_commune,nom_de_la_commune`;
      
      const response = await this.fetchWithRetry(url);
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
          const departement = record.departement || record.Departement || '';
          const codeCommune = record.code_commune || record.Code_commune || 0;
          const nomCommune = record.nom_de_la_commune || record.Nom_de_la_commune || record['Nom de la commune'] || '';
          const vlAuM2 = record.vl_au_m2 || record.VL_au_m2 || record['vl_au_m²'] || 0;
          const categorie = record.categorie || record.Categorie || '';
          
          if (!departement || !codeCommune || !nomCommune) return null;
          
          return {
            codeCommune: `${departement}${String(codeCommune).padStart(3, '0')}`,
            nomCommune,
            departement,
            tarif_m2: typeof vlAuM2 === 'number' ? vlAuM2 : parseFloat(String(vlAuM2).replace(',', '.')) || 0,
            categorie,
            source: OFFICIAL_SOURCE,
            reliability: 'official' as const,
            lastUpdated: new Date().toISOString(),
            datasetYear: this.DATASET_YEAR
          };
        })
        .filter((item: CommunalTarifData | null): item is CommunalTarifData => 
          item !== null && item.tarif_m2 > 0
        );

    } catch (error) {
      console.error('❌ Erreur recherche communes:', error);
      return [];
    }
  }

  /**
   * Vide le cache localStorage pour les tarifs communaux
   */
  static clearCache(): void {
    try {
      const keys = Object.keys(localStorage);
      let clearedCount = 0;
      
      keys.forEach(key => {
        if (key.startsWith(this.CACHE_KEY_PREFIX)) {
          localStorage.removeItem(key);
          clearedCount++;
        }
      });
      
      console.log(`🗑️ Cache vidé: ${clearedCount} entrées supprimées`);
    } catch (error) {
      console.warn('⚠️ Erreur lors du vidage du cache:', error);
    }
  }

  /**
   * Teste la connexion à l'API et valide le format des données
   * @param codeInsee Code INSEE de test (ex: 75056 pour Paris)
   * @returns Rapport de test avec les données récupérées
   */
  static async testAPI(codeInsee: string = '75056'): Promise<{
    success: boolean;
    url: string;
    responseStatus: number;
    dataStructure: any;
    extractedData: any;
    errors: string[];
    warnings: string[];
  }> {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    try {
      const parsed = this.parseCodeInsee(codeInsee);
      if (!parsed) {
        errors.push(`Code INSEE invalide: ${codeInsee}`);
        return {
          success: false,
          url: '',
          responseStatus: 0,
          dataStructure: null,
          extractedData: null,
          errors,
          warnings
        };
      }

      const { departement, codeCommune } = parsed;
      const whereClause = `departement="${departement}" AND code_commune=${codeCommune} AND nature_locaux="H"`;
      const url = `${this.API_BASE}/records?where=${encodeURIComponent(whereClause)}&limit=5`;
      
      console.log('🧪 TEST API - URL:', url);
      
      const response = await fetch(url);
      const responseStatus = response.status;
      
      if (!response.ok) {
        errors.push(`HTTP ${responseStatus}: ${response.statusText}`);
        return {
          success: false,
          url,
          responseStatus,
          dataStructure: null,
          extractedData: null,
          errors,
          warnings
        };
      }

      const data = await response.json();
      
      // Analyser la structure
      const hasResults = !!data.results;
      const hasRecords = !!data.records;
      const totalCount = data.total_count || data.totalCount || 0;
      
      if (!hasResults && !hasRecords) {
        warnings.push('La réponse ne contient ni "results" ni "records"');
      }
      
      const results = data.results || data.records || [];
      
      if (results.length === 0) {
        warnings.push('Aucun résultat retourné par l\'API');
      }
      
      // Extraire un exemple de données
      let extractedData: any = null;
      if (results.length > 0) {
        const firstItem = results[0];
        const extractRecordData = (item: any): any => {
          if (item.record?.fields) return item.record.fields;
          if (item.record) return item.record;
          return item;
        };
        
        extractedData = extractRecordData(firstItem);
        
        // Vérifier les champs attendus
        const requiredFields = ['categorie', 'vl_au_m2', 'nom_de_la_commune', 'departement', 'code_commune'];
        const missingFields = requiredFields.filter(field => !extractedData[field]);
        
        if (missingFields.length > 0) {
          warnings.push(`Champs manquants: ${missingFields.join(', ')}`);
          warnings.push(`Champs disponibles: ${Object.keys(extractedData).join(', ')}`);
        }
      }
      
      return {
        success: errors.length === 0,
        url,
        responseStatus,
        dataStructure: {
          hasResults,
          hasRecords,
          totalCount,
          resultsCount: results.length,
          keys: Object.keys(data)
        },
        extractedData,
        errors,
        warnings
      };
      
    } catch (error) {
      errors.push(`Erreur lors du test: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
      return {
        success: false,
        url: '',
        responseStatus: 0,
        dataStructure: null,
        extractedData: null,
        errors,
        warnings
      };
    }
  }

  /**
   * Retourne les statistiques du cache
   */
  static getCacheStats(): { entries: number; oldestEntry: Date | null; newestEntry: Date | null } {
    try {
      const keys = Object.keys(localStorage).filter(k => k.startsWith(this.CACHE_KEY_PREFIX));
      let oldest: number | null = null;
      let newest: number | null = null;

      keys.forEach(key => {
        try {
          const entry = JSON.parse(localStorage.getItem(key) || '{}');
          if (entry.timestamp) {
            if (!oldest || entry.timestamp < oldest) oldest = entry.timestamp;
            if (!newest || entry.timestamp > newest) newest = entry.timestamp;
          }
        } catch {}
      });

      return {
        entries: keys.length,
        oldestEntry: oldest ? new Date(oldest) : null,
        newestEntry: newest ? new Date(newest) : null
      };
    } catch {
      return { entries: 0, oldestEntry: null, newestEntry: null };
    }
  }
}
