import { supabase } from "@/integrations/supabase/client";

export interface DPEData {
  adresse: string;
  codePostal: string;
  ville: string;
  etiquetteEnergie: string;
  etiquetteGES: string;
  consommationEnergie: number;
  surfaceHabitable: number;
  typeLogement: string;
  anneeConstruction?: number;
  systemesChauffage?: string[];
  isolationMurs?: string;
  isolationToiture?: string;
  typeVitrage?: string;
  // Nouvelles données BDNB
  empriseAuSol?: number;
  emissionGES?: number;
  typeDPE?: string;
  dpeRepresentatifBatiment?: boolean;
  nombreNiveaux?: number;
  combustibleChauffage?: string;
  source?: string;
  fiabilite?: string;
}

export class DPEService {
  /**
   * Recherche DPE via la BDNB (Base de Données Nationale des Bâtiments)
   */
  static async searchDPEByAddress(address: string, postalCode: string, city: string): Promise<DPEData | null> {
    try {
      console.log('Recherche DPE BDNB pour:', { address, postalCode, city });
      
      // Appeler l'edge function pour rechercher dans la BDNB
      const { data, error } = await supabase.functions.invoke('fetch-bdnb-data', {
        body: {
          address: address.trim(),
          postalCode: postalCode.trim(),
          city: city.trim()
        }
      });

      if (error) {
        console.error('Erreur lors de la recherche BDNB:', error);
        return null;
      }

      if (data && data.success && data.dpe) {
        console.log('DPE BDNB trouvé:', data.dpe);
        return data.dpe;
      }

      return null;
    } catch (error) {
      console.error('Erreur service DPE BDNB:', error);
      return null;
    }
  }

  /**
   * Recherche alternative via Papers Immo
   */
  static async searchDPEViaPapersImmo(address: string, postalCode: string): Promise<DPEData | null> {
    try {
      console.log('Recherche DPE Papers Immo pour:', { address, postalCode });
      
      const { data, error } = await supabase.functions.invoke('search-dpe-papers', {
        body: {
          address: address.trim(),
          postalCode: postalCode.trim()
        }
      });

      if (error) {
        console.error('Erreur Papers Immo:', error);
        return null;
      }

      return data?.dpe || null;
    } catch (error) {
      console.error('Erreur service Papers Immo:', error);
      return null;
    }
  }

  /**
   * Recherche DPE avec fallback sur plusieurs sources
   */
  static async findDPE(address: string, postalCode: string, city: string): Promise<DPEData | null> {
    // Essayer d'abord la BDNB (source officielle)
    let dpeData = await this.searchDPEByAddress(address, postalCode, city);
    
    if (!dpeData) {
      console.log('DPE non trouvé via BDNB, essai Papers Immo...');
      // Fallback sur Papers Immo
      dpeData = await this.searchDPEViaPapersImmo(address, postalCode);
    }

    return dpeData;
  }

  /**
   * Convertit les données DPE en format utilisable par le formulaire
   */
  static mapDPEToFormData(dpe: DPEData) {
    return {
      energyRating: dpe.etiquetteEnergie,
      gesRating: dpe.etiquetteGES,
      energyConsumption: dpe.consommationEnergie,
      livingArea: dpe.surfaceHabitable,
      propertyType: this.mapPropertyType(dpe.typeLogement),
      constructionYear: dpe.anneeConstruction,
      heatingSystem: dpe.systemesChauffage?.[0] || 'individual',
      insulation: {
        walls: dpe.isolationMurs || 'average',
        roof: dpe.isolationToiture || 'average',
        windows: dpe.typeVitrage || 'double'
      }
    };
  }

  private static mapPropertyType(typeLogement: string): 'house' | 'apartment' | 'commercial' {
    const type = typeLogement?.toLowerCase() || '';
    if (type.includes('maison') || type.includes('villa')) return 'house';
    if (type.includes('appartement') || type.includes('flat')) return 'apartment';
    return 'house'; // défaut
  }

  /**
   * Estime les coefficients de confort basés sur le DPE
   */
  static estimateComfortFromDPE(dpe: DPEData) {
    const energyRating = dpe.etiquetteEnergie?.toUpperCase();
    let comfortScore = 0.5; // score par défaut

    // Calcul basé sur l'étiquette énergétique
    switch (energyRating) {
      case 'A':
        comfortScore = 1.0;
        break;
      case 'B':
        comfortScore = 0.9;
        break;
      case 'C':
        comfortScore = 0.8;
        break;
      case 'D':
        comfortScore = 0.7;
        break;
      case 'E':
        comfortScore = 0.6;
        break;
      case 'F':
        comfortScore = 0.4;
        break;
      case 'G':
        comfortScore = 0.3;
        break;
      default:
        comfortScore = 0.5;
    }

    return {
      comfortScore,
      hasModernHeating: energyRating && ['A', 'B', 'C'].includes(energyRating),
      hasGoodInsulation: energyRating && ['A', 'B', 'C', 'D'].includes(energyRating),
      energyEfficiency: comfortScore
    };
  }
}