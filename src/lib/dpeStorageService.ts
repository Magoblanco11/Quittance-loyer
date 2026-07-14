import { supabase } from "@/integrations/supabase/client";
import { DPEXlsxParser, DPEXlsxData } from './dpeXlsxParser';

export interface StoredDPEData {
  id: string;
  filePath: string;
  fileName: string;
  originalUrl: string;
  parsedData: DPEXlsxData;
  downloadedAt: string;
  address: string;
  postalCode: string;
  city: string;
}

export class DPEStorageService {
  /**
   * Télécharge et stocke un fichier XLSX DPE depuis une URL
   */
  static async downloadAndStoreDPE(
    xlsxUrl: string,
    address: string,
    postalCode: string,
    city: string,
    propertyId?: string
  ): Promise<StoredDPEData | null> {
    try {
      console.log('📥 Téléchargement DPE XLSX depuis:', xlsxUrl);
      
      // Télécharger le fichier
      const response = await fetch(xlsxUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const fileBlob = await response.blob();
      const fileSize = fileBlob.size;
      
      // Créer un nom de fichier unique
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const cleanAddress = address.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
      const fileName = `dpe-${cleanAddress}-${postalCode}-${timestamp}.xlsx`;
      const filePath = `xlsx-dpe/${fileName}`;
      
      console.log('💾 Stockage dans Supabase Storage:', filePath);
      
      // Upload vers Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('dpe-documents')
        .upload(filePath, fileBlob, {
          contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          cacheControl: '31536000',
          upsert: false
        });
      
      if (uploadError) {
        console.error('❌ Erreur upload:', uploadError);
        return null;
      }
      
      console.log('📊 Parsing du fichier XLSX...');
      
      // Parser le fichier XLSX
      const file = new File([fileBlob], fileName, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
      const parsedData = await DPEXlsxParser.parseFile(file);
      
      if (!parsedData) {
        console.error('❌ Échec du parsing XLSX');
        return null;
      }
      
      console.log('✅ Données XLSX parsées:', parsedData);
      
      // Sauvegarder les métadonnées en base
      const extractionData = {
        source_url: xlsxUrl,
        address: address,
        postal_code: postalCode,
        city: city,
        download_timestamp: new Date().toISOString(),
        parsed_data: {
          surfaceReference: parsedData.surfaceReference,
          classeEnergetique: parsedData.classeEnergetique,
          consommationEnergetique: parsedData.consommationEnergetique,
          emissionGES: parsedData.emissionGES,
          anneeDPE: parsedData.anneeDPE,
          defauts: parsedData.defauts || [],
          sourceFormat: parsedData.sourceFormat,
          fiabilite: parsedData.fiabilite
        }
      };

      const { data: docData, error: dbError } = await supabase
        .from('property_documents')
        .insert({
          file_name: fileName,
          file_path: uploadData.path,
          document_type: 'dpe_xlsx',
          mime_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          file_size: fileSize,
          property_id: propertyId || 'temp',
          processed: true,
          extraction_data: extractionData as any
        })
        .select()
        .single();
      
      if (dbError) {
        console.error('❌ Erreur sauvegarde métadonnées:', dbError);
        return null;
      }
      
      return {
        id: docData.id,
        filePath: uploadData.path,
        fileName: fileName,
        originalUrl: xlsxUrl,
        parsedData: parsedData,
        downloadedAt: new Date().toISOString(),
        address: address,
        postalCode: postalCode,
        city: city
      };
      
    } catch (error) {
      console.error('❌ Erreur téléchargement/stockage DPE:', error);
      return null;
    }
  }
  
  /**
   * Récupère un DPE XLSX stocké par adresse
   */
  static async getStoredDPE(
    address: string,
    postalCode: string,
    city: string
  ): Promise<StoredDPEData | null> {
    try {
      const { data, error } = await supabase
        .from('property_documents')
        .select('id, file_path, file_name, upload_date, extraction_data')
        .eq('document_type', 'dpe_xlsx')
        .like('extraction_data->address', `%${address}%`)
        .like('extraction_data->postal_code', `%${postalCode}%`)
        .order('upload_date', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) {
        console.error('❌ Erreur recherche DPE stocké:', error);
        return null;
      }
      
      if (!data) {
        return null;
      }
      
      return {
        id: data.id,
        filePath: data.file_path,
        fileName: data.file_name,
        originalUrl: (data.extraction_data as any)?.source_url || '',
        parsedData: (data.extraction_data as any)?.parsed_data || {},
        downloadedAt: data.upload_date,
        address: (data.extraction_data as any)?.address || address,
        postalCode: (data.extraction_data as any)?.postal_code || postalCode,
        city: (data.extraction_data as any)?.city || city
      };
      
    } catch (error) {
      console.error('❌ Erreur récupération DPE stocké:', error);
      return null;
    }
  }
  
  /**
   * Télécharge un fichier DPE stocké
   */
  static async downloadStoredDPE(filePath: string): Promise<Blob | null> {
    try {
      const { data, error } = await supabase.storage
        .from('dpe-documents')
        .download(filePath);
      
      if (error) {
        console.error('❌ Erreur téléchargement fichier:', error);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('❌ Erreur téléchargement:', error);
      return null;
    }
  }
  
  /**
   * Associe un DPE stocké à un dossier
   */
  static async linkDPEToProperty(documentId: string, propertyId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('property_documents')
        .update({ property_id: propertyId })
        .eq('id', documentId);
      
      if (error) {
        console.error('❌ Erreur liaison DPE-dossier:', error);
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('❌ Erreur liaison:', error);
      return false;
    }
  }
}