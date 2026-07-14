import ExcelJS from 'exceljs';

export interface DPEXlsxData {
  surfaceReference: number;
  classeEnergetique: string;
  consommationEnergetique: number;
  emissionGES: number;
  defauts?: string[];
  anneeDPE: number;
  lienOfficiel?: string;
  sourceFormat: 'XLSX' | 'XLS';
  fiabilite: 'HAUTE' | 'MOYENNE' | 'FAIBLE';
}

export class DPEXlsxParser {
  /**
   * Parse un fichier XLSX/XLS de DPE
   */
  static async parseFile(file: File | Blob): Promise<DPEXlsxData | null> {
    try {
      console.log('📊 Parsing fichier XLSX DPE...');
      
      const arrayBuffer = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      
      // Chercher la feuille avec les données DPE
      const dpeSheet = this.findDPESheet(workbook);
      if (!dpeSheet) {
        console.warn('Aucune feuille DPE trouvée');
        return null;
      }
      
      // Extraire les données structurées
      const data = this.extractDPEData(dpeSheet);
      
      if (!data) {
        console.warn('Impossible d\'extraire les données DPE');
        return null;
      }
      
      const fileType = (file as File).type;
      return {
        ...data,
        sourceFormat: fileType?.includes('excel') ? 'XLSX' : 'XLS',
        fiabilite: 'HAUTE'
      };
      
    } catch (error) {
      console.error('Erreur parsing XLSX DPE:', error);
      return null;
    }
  }
  
  /**
   * Trouve la feuille contenant les données DPE
   */
  private static findDPESheet(workbook: ExcelJS.Workbook): ExcelJS.Worksheet | null {
    const possibleNames = [
      'DPE', 'Diagnostic', 'Consommation', 'Energie', 
      'Feuil1', 'Sheet1', 'Data'
    ];
    
    for (const name of possibleNames) {
      const sheet = workbook.getWorksheet(name);
      if (sheet) return sheet;
    }
    
    // Prendre la première feuille si aucune correspondance
    return workbook.worksheets.length > 0 ? workbook.worksheets[0] : null;
  }
  
  /**
   * Extrait les données DPE de la feuille
   */
  private static extractDPEData(sheet: ExcelJS.Worksheet): Omit<DPEXlsxData, 'sourceFormat' | 'fiabilite'> | null {
    try {
      const extractedData: Record<string, any> = {};
      
      sheet.eachRow((row, rowNumber) => {
        row.eachCell((cell, colNumber) => {
          const cellValue = cell.value;
          if (typeof cellValue !== 'string') return;
          
          const cellLower = cellValue.toLowerCase();
          
          // Surface de référence
          if (cellLower.includes('surface') && (cellLower.includes('référence') || cellLower.includes('habitable'))) {
            const nextCell = row.getCell(colNumber + 1).value ?? sheet.getRow(rowNumber + 1).getCell(colNumber).value;
            const surface = this.extractNumber(nextCell);
            if (surface) extractedData.surfaceReference = surface;
          }
          
          // Classe énergétique
          if (cellLower.includes('classe') && cellLower.includes('énerg')) {
            const nextCell = row.getCell(colNumber + 1).value ?? sheet.getRow(rowNumber + 1).getCell(colNumber).value;
            const classe = this.extractEnergyClass(nextCell);
            if (classe) extractedData.classeEnergetique = classe;
          }
          
          // Consommation énergétique
          if (cellLower.includes('consommation') && cellLower.includes('kwh')) {
            const nextCell = row.getCell(colNumber + 1).value ?? sheet.getRow(rowNumber + 1).getCell(colNumber).value;
            const conso = this.extractNumber(nextCell);
            if (conso) extractedData.consommationEnergetique = conso;
          }
          
          // Émissions GES
          if (cellLower.includes('ges') || (cellLower.includes('emission') && cellLower.includes('co2'))) {
            const nextCell = row.getCell(colNumber + 1).value ?? sheet.getRow(rowNumber + 1).getCell(colNumber).value;
            const ges = this.extractNumber(nextCell);
            if (ges) extractedData.emissionGES = ges;
          }
          
          // Année du DPE
          if (cellLower.includes('année') || cellLower.includes('date')) {
            const nextCell = row.getCell(colNumber + 1).value ?? sheet.getRow(rowNumber + 1).getCell(colNumber).value;
            const annee = this.extractYear(nextCell);
            if (annee) extractedData.anneeDPE = annee;
          }
        });
      });
      
      // Vérifier que nous avons les données essentielles
      if (!extractedData.surfaceReference || !extractedData.classeEnergetique) {
        console.warn('Données DPE essentielles manquantes dans le XLSX');
        return null;
      }
      
      return {
        surfaceReference: extractedData.surfaceReference,
        classeEnergetique: extractedData.classeEnergetique,
        consommationEnergetique: extractedData.consommationEnergetique || 0,
        emissionGES: extractedData.emissionGES || 0,
        anneeDPE: extractedData.anneeDPE || new Date().getFullYear(),
        defauts: extractedData.defauts || []
      };
      
    } catch (error) {
      console.error('Erreur extraction données XLSX:', error);
      return null;
    }
  }
  
  private static extractNumber(value: any): number | null {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const match = value.match(/(\d+(?:[.,]\d+)?)/);
      return match ? parseFloat(match[1].replace(',', '.')) : null;
    }
    return null;
  }
  
  private static extractEnergyClass(value: any): string | null {
    if (typeof value === 'string') {
      const match = value.match(/[A-G]/i);
      return match ? match[0].toUpperCase() : null;
    }
    return null;
  }
  
  private static extractYear(value: any): number | null {
    if (typeof value === 'number' && value > 2000 && value < 2030) return value;
    if (typeof value === 'string') {
      const match = value.match(/(20\d{2})/);
      return match ? parseInt(match[1]) : null;
    }
    return null;
  }
}
