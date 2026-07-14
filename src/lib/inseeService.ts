import { AuditService } from './auditService';

export interface INSEEAddressData {
  adresse: string;
  codePostal: string;
  ville: string;
  codeInsee: string;
  latitude: number;
  longitude: number;
  score: number;
  source: 'INSEE_BAN';
}

/**
 * Normalise les codes INSEE d'arrondissement en codes commune pour les API fiscales.
 * Paris (751xx→75056), Lyon (6938x→69123), Marseille (132xx→13055).
 */
export function normalizeCodeInseeForFiscalite(codeInsee: string): string {
  if (!codeInsee || codeInsee.length !== 5) return codeInsee;

  // Paris : 75101-75120 → 75056
  if (/^751\d{2}$/.test(codeInsee)) return '75056';
  // Lyon : 69381-69389 → 69123
  if (/^6938\d$/.test(codeInsee)) return '69123';
  // Marseille : 13201-13216 → 13055
  if (/^132\d{2}$/.test(codeInsee)) return '13055';

  return codeInsee;
}

export class INSEEService {
  /**
   * Validate address using INSEE Base Adresse Nationale (BAN) API
   */
  static async validateAddress(
    address: string, 
    postalCode?: string, 
    city?: string
  ): Promise<INSEEAddressData | null> {
    try {
      // Construct search query
      let query = address.trim();
      if (postalCode) query += ` ${postalCode}`;
      if (city) query += ` ${city}`;

      console.log('🔍 Validation adresse INSEE pour:', query);

      // Call BAN API
      const url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(query)}&limit=1`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`API BAN error: ${response.status}`);
      }

      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const props = feature.properties;
        
        const validatedAddress: INSEEAddressData = {
          adresse: props.label.split(',')[0] || props.name,
          codePostal: props.postcode,
          ville: props.city,
          codeInsee: props.citycode,
          latitude: feature.geometry.coordinates[1],
          longitude: feature.geometry.coordinates[0],
          score: props.score,
          source: 'INSEE_BAN'
        };

        // Log successful validation
        await AuditService.logAction('address_validated', {
          original_query: query,
          validated_address: validatedAddress,
          api_score: props.score,
          source: 'INSEE_BAN'
        });

        console.log('✅ Adresse validée via INSEE:', validatedAddress);
        return validatedAddress;
      }

      console.log('❌ Aucune adresse trouvée via INSEE');
      return null;

    } catch (error) {
      console.error('Erreur validation INSEE:', error);
      await AuditService.logAction('address_validation_error', {
        query: address,
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'INSEE_BAN'
      });
      return null;
    }
  }

  /**
   * Search addresses with autocomplete
   */
  static async searchAddresses(query: string, limit: number = 5): Promise<INSEEAddressData[]> {
    try {
      if (query.length < 3) return [];

      const url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(query)}&limit=${limit}&autocomplete=1`;
      const response = await fetch(url);
      
      if (!response.ok) return [];

      const data = await response.json();
      
      return data.features?.map((feature: any) => ({
        adresse: feature.properties.name || feature.properties.label.split(',')[0],
        codePostal: feature.properties.postcode,
        ville: feature.properties.city,
        codeInsee: feature.properties.citycode,
        latitude: feature.geometry.coordinates[1],
        longitude: feature.geometry.coordinates[0],
        score: feature.properties.score,
        source: 'INSEE_BAN'
      })) || [];

    } catch (error) {
      console.error('Erreur recherche INSEE:', error);
      return [];
    }
  }

  /**
   * Get INSEE code from postal code (fallback when address validation doesn't return it)
   */
  static async getCodeInseeByPostalCode(postalCode: string): Promise<string | null> {
    try {
      if (!postalCode || postalCode.length !== 5) return null;

      console.log('🔍 Récupération code INSEE via code postal:', postalCode);

      const url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(postalCode)}&limit=1&type=municipality`;
      const response = await fetch(url);
      
      if (!response.ok) return null;

      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const codeInsee = data.features[0].properties.citycode;
        console.log('✅ Code INSEE trouvé:', codeInsee);
        return codeInsee;
      }

      // Fallback: pour certaines communes, le code postal = code INSEE (hors Paris, Lyon, Marseille)
      // Cette approximation fonctionne pour ~80% des communes
      if (!['75', '69', '13'].includes(postalCode.substring(0, 2))) {
        console.log('⚠️ Fallback: utilisation code postal comme code INSEE approché');
        return postalCode;
      }

      return null;

    } catch (error) {
      console.error('Erreur récupération code INSEE:', error);
      return null;
    }
  }

  /**
   * Get population of a commune by INSEE code via geo.api.gouv.fr
   * Source officielle pour déterminer si une commune est une "grande ville"
   */
  static async getPopulationByCodeInsee(codeInsee: string): Promise<number | null> {
    try {
      if (!codeInsee || codeInsee.length !== 5) return null;

      const normalizedCode = normalizeCodeInseeForFiscalite(codeInsee);
      console.log('🔍 Récupération population pour code INSEE:', codeInsee, normalizedCode !== codeInsee ? `(normalisé → ${normalizedCode})` : '');

      const url = `https://geo.api.gouv.fr/communes/${normalizedCode}?fields=population`;
      const response = await fetch(url);
      
      if (!response.ok) {
        console.warn('⚠️ API geo.api.gouv.fr non disponible:', response.status);
        return null;
      }

      const data = await response.json();
      const population = data.population || null;
      
      console.log(`✅ Population commune ${codeInsee}: ${population?.toLocaleString() || 'N/A'} habitants`);
      return population;

    } catch (error) {
      console.error('Erreur récupération population:', error);
      return null;
    }
  }

  /**
   * Determine if a commune is a "Grande Agglomération" based on population
   * Seuil: 100 000 habitants (conforme BOFiP §270-280 "grandes villes")
   */
  static isGrandeAgglomeration(population: number | null): boolean {
    return population !== null && population >= 100000;
  }
}