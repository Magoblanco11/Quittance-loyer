import { AuditService } from './auditService';
import { supabase } from '@/integrations/supabase/client';
import { DPEStorageService } from './dpeStorageService';

export interface GeorenowDPEData {
  surface: number;
  classeEnergetique: string;
  annee: number;
  lienPDF?: string;
  lienXLSX?: string;
  consommationEnergie?: number;
  emissionGES?: number;
  typeLogement?: string;
  source: 'GEORENOV';
  adresse: string;
  codePostal: string;
  ville: string;
  sourceFormat?: 'XLSX' | 'PDF' | 'OCR';
  fiabilite?: 'HAUTE' | 'MOYENNE' | 'FAIBLE';
  defauts?: string[];
}

export class GeorenowService {
  /**
   * Search DPE via Géorenov API (via edge function)
   */
  static async searchDPE(
    address: string,
    postalCode: string,
    city: string,
    codeInsee?: string
  ): Promise<GeorenowDPEData | null> {
    try {
      console.log('🔍 Recherche DPE Géorenov pour:', { address, postalCode, city });

      // Call edge function for Géorenov search
      const { data, error } = await supabase.functions.invoke('search-dpe', {
        body: {
          address: address.trim(),
          postalCode: postalCode.trim(),
          city: city.trim(),
          codeInsee: codeInsee
        }
      });

      if (error) {
        console.error('Erreur Géorenov:', error);
        await AuditService.logAction('dpe_search_error', {
          address,
          postalCode,
          city,
          error: error.message,
          source: 'GEORENOV'
        });
        return null;
      }

      if (data?.success && data?.dpe) {
        console.log('✅ DPE trouvé via Géorenov');
        
        let finalDPEData: GeorenowDPEData = {
          surface: data.dpe.surface || 0,
          classeEnergetique: data.dpe.classeEnergetique || 'NC',
          annee: data.dpe.annee || new Date().getFullYear(),
          lienPDF: data.dpe.lienPDF,
          lienXLSX: data.dpe.lienXLSX,
          consommationEnergie: data.dpe.consommationEnergie,
          emissionGES: data.dpe.emissionGES,
          typeLogement: data.dpe.typeLogement,
          source: 'GEORENOV',
          adresse: address,
          codePostal: postalCode,
          ville: city,
          sourceFormat: data.dpe.sourceFormat || 'PDF',
          fiabilite: data.dpe.fiabilite || 'MOYENNE',
          defauts: data.dpe.defauts || []
        };
        
        // Si un fichier XLSX est disponible, le télécharger et stocker
        if (data.dpe.lienXLSX && data.dpe.sourceFormat === 'XLSX') {
          console.log('📥 Téléchargement automatique du fichier XLSX...');
          
          const storedDPE = await DPEStorageService.downloadAndStoreDPE(
            data.dpe.lienXLSX,
            address,
            postalCode,
            city
          );
          
          if (storedDPE) {
            console.log('✅ Fichier XLSX téléchargé et parsé avec succès');
            // Utiliser les données parsées du XLSX pour plus de précision
            finalDPEData = {
              ...finalDPEData,
              surface: storedDPE.parsedData.surfaceReference,
              classeEnergetique: storedDPE.parsedData.classeEnergetique,
              consommationEnergie: storedDPE.parsedData.consommationEnergetique,
              emissionGES: storedDPE.parsedData.emissionGES,
              annee: storedDPE.parsedData.anneeDPE,
              defauts: storedDPE.parsedData.defauts || [],
              fiabilite: 'HAUTE' // Les données XLSX parsées sont hautement fiables
            };
          } else {
            console.warn('⚠️ Échec du téléchargement XLSX, utilisation des données de base');
          }
        }

        // Log successful DPE discovery with storage info
        await AuditService.logAction('dpe_auto_found', {
          address: `${address}, ${postalCode} ${city}`,
          dpe_data: finalDPEData,
          source: 'GEORENOV',
          has_xlsx: !!data.dpe.lienXLSX,
          stored_locally: data.dpe.sourceFormat === 'XLSX'
        });

        console.log('✅ DPE finalisé:', finalDPEData);
        return finalDPEData;
      }

      console.log('❌ Aucun DPE trouvé via Géorenov');
      return null;

    } catch (error) {
      console.error('Erreur service Géorenov:', error);
      await AuditService.logAction('dpe_search_error', {
        address,
        postalCode,
        city,
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'GEORENOV'
      });
      return null;
    }
  }

  /**
   * Format DPE data for display
   */
  static formatDPEForDisplay(dpe: GeorenowDPEData) {
    return {
      surface: `${dpe.surface} m²`,
      classe: dpe.classeEnergetique,
      annee: dpe.annee.toString(),
      hasLink: !!dpe.lienPDF,
      lienPDF: dpe.lienPDF
    };
  }
}