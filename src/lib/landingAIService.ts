import { supabase } from "@/integrations/supabase/client";

/**
 * Interface pour la réponse brute de l'API Landing AI
 * Basée sur la structure attendue de l'API Landing AI
 */
interface LandingAIAPIResponse {
  markdown?: string;
  data?: {
    markdown?: string;
    [key: string]: unknown;
  };
  chunks?: Array<{
    text?: string;
    content?: string;
    [key: string]: unknown;
  }>;
  [key: string]: unknown; // Permet d'autres champs non documentés
}

export interface LandingAIExtractedData {
  rawMarkdown: string;
  tables: Array<{
    title?: string;
    headers: string[];
    rows: string[][];
  }>;
  sections: Array<{
    title: string;
    content: string;
  }>;
  extractedValues: {
    coefficients: Array<{
      name: string;
      value: string;
      description?: string;
    }>;
    formulas: Array<{
      name: string;
      formula: string;
      description?: string;
    }>;
    rules: Array<{
      category: string;
      rule: string;
      source?: string;
    }>;
  };
}

export class LandingAIService {
  /**
   * Parse a document using Landing AI API
   * @param file - Le fichier à parser (PDF, image, etc.)
   * @returns Les données extraites structurées
   * @throws {Error} Si l'analyse échoue (timeout, quota, erreur API, etc.)
   */
  static async parseDocument(file: File): Promise<LandingAIExtractedData> {
    // Validation du fichier
    if (!file || file.size === 0) {
      throw new Error('Le fichier est vide ou invalide');
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data, error } = await supabase.functions.invoke('landing-ai-parse', {
        body: formData,
      });

      if (error) {
        console.error('Landing AI parse error:', error);
        
        // Distinguer les types d'erreurs
        if (error.message?.includes('timeout') || error.message?.includes('Timeout')) {
          throw new Error('Timeout lors de l\'analyse du document. Le document est peut-être trop volumineux ou l\'API est surchargée.');
        } else if (error.message?.includes('quota') || error.message?.includes('429')) {
          throw new Error('Quota API Landing AI dépassé. Réessayez plus tard.');
        } else if (error.message?.includes('401') || error.message?.includes('403')) {
          throw new Error('Erreur d\'authentification avec l\'API Landing AI. Contactez l\'administrateur.');
        } else if (error.message?.includes('400')) {
          throw new Error('Format de fichier invalide ou fichier trop volumineux.');
        } else {
          throw new Error(`Erreur Landing AI: ${error.message || 'Erreur inconnue'}`);
        }
      }

      if (!data) {
        throw new Error('Aucune donnée reçue de l\'API Landing AI');
      }

      console.log('Landing AI raw response received');

      // Process and structure the response
      return this.processLandingAIResponse(data);
    } catch (error) {
      // Re-throw les erreurs déjà formatées
      if (error instanceof Error) {
        throw error;
      }
      // Erreur inconnue
      throw new Error(`Erreur inconnue lors de l'analyse: ${String(error)}`);
    }
  }

  /**
   * Parse document from URL
   * @param url - L'URL du document à parser
   * @returns Les données extraites structurées
   * @throws {Error} Si le téléchargement ou l'analyse échoue
   */
  static async parseDocumentFromUrl(url: string): Promise<LandingAIExtractedData> {
    if (!url || typeof url !== 'string' || url.trim().length === 0) {
      throw new Error('URL invalide');
    }

    try {
      // Fetch the document avec timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 secondes timeout

      const response = await fetch(url, { 
        signal: controller.signal,
        headers: {
          'Accept': 'application/pdf,image/*',
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Document non trouvé à l'URL: ${url}`);
        } else if (response.status === 403) {
          throw new Error(`Accès refusé au document: ${url}`);
        } else {
          throw new Error(`Impossible de télécharger le document (${response.status}): ${response.statusText}`);
        }
      }

      const blob = await response.blob();
      
      if (blob.size === 0) {
        throw new Error('Le document téléchargé est vide');
      }

      const filename = url.split('/').pop() || 'document.pdf';
      const file = new File([blob], filename, { type: blob.type || 'application/pdf' });

      return this.parseDocument(file);
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Timeout lors du téléchargement du document');
        }
        throw error;
      }
      throw new Error(`Erreur lors du téléchargement: ${String(error)}`);
    }
  }

  /**
   * Process Landing AI response into structured data
   * @param response - La réponse brute de l'API Landing AI
   * @returns Les données extraites structurées
   * @throws {Error} Si le format de réponse est invalide
   */
  private static processLandingAIResponse(response: unknown): LandingAIExtractedData {
    // Validation de base
    if (!response || typeof response !== 'object') {
      throw new Error('Réponse Landing AI invalide: format inattendu (attendu: objet)');
    }

    const apiResponse = response as LandingAIAPIResponse;
    const result: LandingAIExtractedData = {
      rawMarkdown: '',
      tables: [],
      sections: [],
      extractedValues: {
        coefficients: [],
        formulas: [],
        rules: [],
      },
    };

    // Extraction du markdown avec validation stricte
    if (apiResponse.markdown && typeof apiResponse.markdown === 'string') {
      result.rawMarkdown = apiResponse.markdown;
    } else if (apiResponse.data?.markdown && typeof apiResponse.data.markdown === 'string') {
      result.rawMarkdown = apiResponse.data.markdown;
    } else if (typeof response === 'string') {
      // Cas où la réponse est directement une string (peu probable mais géré)
      result.rawMarkdown = response;
    } else if (Array.isArray(apiResponse.chunks)) {
      // Extraction depuis les chunks
      result.rawMarkdown = apiResponse.chunks
        .map((c) => {
          if (typeof c === 'object' && c !== null) {
            return (typeof c.text === 'string' ? c.text : '') || 
                   (typeof c.content === 'string' ? c.content : '') || 
                   '';
          }
          return '';
        })
        .filter(Boolean)
        .join('\n\n');
    } else {
      // Aucun markdown trouvé - essayer de convertir l'objet en string pour debug
      console.warn('Format de réponse Landing AI non standard:', {
        hasMarkdown: !!apiResponse.markdown,
        hasDataMarkdown: !!apiResponse.data?.markdown,
        hasChunks: Array.isArray(apiResponse.chunks),
        responseKeys: Object.keys(apiResponse),
      });
      
      // Dernière tentative: essayer de sérialiser l'objet
      try {
        result.rawMarkdown = JSON.stringify(apiResponse, null, 2);
        console.warn('Utilisation de la réponse JSON brute comme markdown');
      } catch {
        throw new Error('Format de réponse Landing AI non reconnu: aucun markdown trouvé et impossible de sérialiser');
      }
    }

    // Validation que nous avons du contenu
    if (!result.rawMarkdown || result.rawMarkdown.trim().length === 0) {
      throw new Error('Réponse Landing AI vide: aucun contenu extrait');
    }

    // Parse sections from markdown
    result.sections = this.extractSections(result.rawMarkdown);

    // Parse tables from markdown
    result.tables = this.extractTables(result.rawMarkdown);

    // Extract fiscal-specific values
    result.extractedValues = this.extractFiscalValues(result.rawMarkdown);

    return result;
  }

  /**
   * Extract sections from markdown
   */
  private static extractSections(markdown: string): Array<{ title: string; content: string }> {
    const sections: Array<{ title: string; content: string }> = [];
    const lines = markdown.split('\n');
    let currentSection: { title: string; content: string } | null = null;

    for (const line of lines) {
      // Match headers (# ## ### etc)
      const headerMatch = line.match(/^(#{1,4})\s+(.+)/);
      if (headerMatch) {
        if (currentSection && currentSection.content.trim()) {
          sections.push(currentSection);
        }
        currentSection = {
          title: headerMatch[2].trim(),
          content: '',
        };
      } else if (currentSection) {
        currentSection.content += line + '\n';
      }
    }

    if (currentSection && currentSection.content.trim()) {
      sections.push(currentSection);
    }

    return sections;
  }

  /**
   * Extract tables from markdown
   */
  private static extractTables(markdown: string): Array<{ title?: string; headers: string[]; rows: string[][] }> {
    const tables: Array<{ title?: string; headers: string[]; rows: string[][] }> = [];
    const lines = markdown.split('\n');
    let currentTable: { title?: string; headers: string[]; rows: string[][] } | null = null;
    let lastHeader = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Track headers for table titles
      if (line.match(/^#{1,4}\s+/)) {
        lastHeader = line.replace(/^#{1,4}\s+/, '').trim();
      }

      // Detect table row (starts and ends with |)
      if (line.startsWith('|') && line.endsWith('|')) {
        const cells = line.split('|').slice(1, -1).map(c => c.trim());

        // Check if this is a separator row
        if (cells.every(c => c.match(/^[-:]+$/))) {
          continue;
        }

        if (!currentTable) {
          // First row is headers
          currentTable = {
            title: lastHeader,
            headers: cells,
            rows: [],
          };
        } else {
          currentTable.rows.push(cells);
        }
      } else if (currentTable && line !== '') {
        // Non-table content, save current table
        if (currentTable.rows.length > 0) {
          tables.push(currentTable);
        }
        currentTable = null;
      }
    }

    // Don't forget last table
    if (currentTable && currentTable.rows.length > 0) {
      tables.push(currentTable);
    }

    return tables;
  }

  /**
   * Extract fiscal-specific values (coefficients, formulas, rules)
   */
  private static extractFiscalValues(markdown: string): LandingAIExtractedData['extractedValues'] {
    const result: LandingAIExtractedData['extractedValues'] = {
      coefficients: [],
      formulas: [],
      rules: [],
    };

    // Extract coefficients (patterns like "coefficient X = Y" or "X : Y%")
    const coefficientPatterns = [
      /coefficient\s+(?:de\s+)?([^=:]+)[=:]\s*([\d,\.]+%?)/gi,
      /([a-zéèàêâîô\s]+)\s*[:=]\s*([\d,\.]+%?)\s*(?:\(|$)/gim,
      /taux\s+(?:de\s+)?([^=:]+)[=:]\s*([\d,\.]+%?)/gi,
    ];

    for (const pattern of coefficientPatterns) {
      let match;
      while ((match = pattern.exec(markdown)) !== null) {
        const name = match[1].trim();
        const value = match[2].trim();
        if (name.length < 50 && !result.coefficients.find(c => c.name === name)) {
          result.coefficients.push({ name, value });
        }
      }
    }

    // Extract formulas (patterns like "VLC = ..." or equations)
    const formulaPatterns = [
      /([A-Z]{2,})\s*=\s*([^.]+(?:\+|\-|\*|\/|×)[^.]+)/g,
      /(?:formule|calcul)\s*[:=]\s*([^.]+)/gi,
    ];

    for (const pattern of formulaPatterns) {
      let match;
      while ((match = pattern.exec(markdown)) !== null) {
        const name = match[1]?.trim() || 'Formule';
        const formula = (match[2] || match[1]).trim();
        if (!result.formulas.find(f => f.formula === formula)) {
          result.formulas.push({ name, formula });
        }
      }
    }

    // Extract rules (bullet points, numbered lists)
    const rulePatterns = [
      /^\s*[-•]\s*(.+)$/gm,
      /^\s*\d+[.)]\s*(.+)$/gm,
    ];

    let currentCategory = 'Général';
    const lines = markdown.split('\n');
    
    for (const line of lines) {
      // Update category from headers
      const headerMatch = line.match(/^#{1,4}\s+(.+)/);
      if (headerMatch) {
        currentCategory = headerMatch[1].trim().substring(0, 50);
      }

      // Check for rules
      for (const pattern of rulePatterns) {
        pattern.lastIndex = 0;
        const match = pattern.exec(line);
        if (match && match[1].length > 10 && match[1].length < 500) {
          result.rules.push({
            category: currentCategory,
            rule: match[1].trim(),
          });
        }
      }
    }

    // Limit to most relevant rules
    result.rules = result.rules.slice(0, 100);

    return result;
  }

  /**
   * Valide une formule contre le document parsé
   * @param data Données extraites du document
   * @param formulaName Nom de la formule à valider
   * @param codeFormula Formule implémentée dans le code
   * @param propertyType Type de local (H, K, P, S) pour recherche spécifique
   * @returns Résultat de validation
   */
  static validateFormulaAgainstDocument(
    data: LandingAIExtractedData,
    formulaName: string,
    codeFormula: string,
    propertyType?: 'H' | 'K' | 'P' | 'S'
  ): {
    isValid: boolean;
    confidence: number;
    documentFormula?: string;
    differences: string[];
    source?: string;
  } {
    // Rechercher la formule dans le document
    const searchQuery = propertyType 
      ? `${formulaName} ${propertyType === 'H' ? 'habitation' : propertyType === 'K' ? 'commercial' : propertyType === 'P' ? 'professionnel' : 'stockage'}`
      : formulaName;
    
    const searchResults = this.searchExtractedData(data, searchQuery);
    
    // Chercher dans les formules extraites
    const matchingFormula = data.extractedValues.formulas.find(f => 
      f.name.toLowerCase().includes(formulaName.toLowerCase()) ||
      f.formula.toLowerCase().includes(codeFormula.substring(0, 20).toLowerCase())
    );

    let documentFormula: string | undefined;
    let confidence = 0;
    let source: string | undefined;

    if (matchingFormula) {
      documentFormula = matchingFormula.formula;
      confidence = 0.8;
      source = matchingFormula.description;
    } else if (searchResults.relevantSections.length > 0) {
      const section = searchResults.relevantSections[0];
      const formulaMatch = section.content.match(/(?:formule|calcul)[\s:=]+([^.\n]+)/i);
      if (formulaMatch) {
        documentFormula = formulaMatch[1].trim();
        confidence = 0.7;
        source = section.title;
      }
    }

    // Normaliser pour comparaison
    const normalize = (f: string) => f.toLowerCase().replace(/\s+/g, ' ').replace(/[×*]/g, '*').trim();
    const normalizedCode = normalize(codeFormula);
    const normalizedDoc = documentFormula ? normalize(documentFormula) : '';

    const isValid = normalizedDoc !== '' && (
      normalizedCode === normalizedDoc ||
      normalizedCode.includes(normalizedDoc.substring(0, 30)) ||
      normalizedDoc.includes(normalizedCode.substring(0, 30))
    );

    const differences: string[] = [];
    if (!isValid && normalizedDoc !== '') {
      differences.push(`Code: ${codeFormula}`);
      differences.push(`Document: ${documentFormula}`);
    } else if (normalizedDoc === '') {
      differences.push('Formule non trouvée dans le document');
      confidence = 0.3;
    }

    return {
      isValid,
      confidence,
      documentFormula,
      differences,
      source
    };
  }

  /**
   * Extrait les formules spécifiques pour un type de local
   */
  static extractFormulasByPropertyType(
    data: LandingAIExtractedData,
    propertyType: 'H' | 'K' | 'P' | 'S'
  ): Array<{ name: string; formula: string; source?: string }> {
    const typeKeywords = {
      'H': ['habitation', 'logement', 'maison', 'appartement', 'résidentiel'],
      'K': ['commercial', 'commerce', 'boutique', 'magasin'],
      'P': ['professionnel', 'bureau', 'cabinet', 'activité'],
      'S': ['stockage', 'entrepôt', 'dépôt', 'garage']
    };

    const keywords = typeKeywords[propertyType];
    const formulas: Array<{ name: string; formula: string; source?: string }> = [];

    // Rechercher dans les sections
    for (const section of data.sections) {
      const sectionLower = section.title.toLowerCase() + ' ' + section.content.toLowerCase();
      if (keywords.some(kw => sectionLower.includes(kw))) {
        const formulaMatches = section.content.match(/(?:formule|calcul|VLC|RVL|VLB)[\s:=]+([^.\n]+)/gi);
        if (formulaMatches) {
          formulaMatches.forEach(match => {
            const formula = match.replace(/(?:formule|calcul|VLC|RVL|VLB)[\s:=]+/i, '').trim();
            if (formula.length > 5) {
              formulas.push({
                name: `Formule ${propertyType} - ${section.title}`,
                formula,
                source: section.title
              });
            }
          });
        }
      }
    }

    // Rechercher dans les formules extraites
    for (const formula of data.extractedValues.formulas) {
      const formulaLower = (formula.name + ' ' + formula.formula).toLowerCase();
      if (keywords.some(kw => formulaLower.includes(kw))) {
        formulas.push({
          name: formula.name,
          formula: formula.formula,
          source: 'Extracted formulas'
        });
      }
    }

    return formulas;
  }

  /**
   * Search within extracted data
   */
  static searchExtractedData(data: LandingAIExtractedData, query: string): {
    relevantSections: Array<{ title: string; content: string; score: number }>;
    relevantRules: Array<{ category: string; rule: string; score: number }>;
  } {
    const queryLower = query.toLowerCase();
    const queryTerms = queryLower.split(/\s+/).filter(t => t.length > 2);

    const scoreText = (text: string): number => {
      const textLower = text.toLowerCase();
      let score = 0;
      for (const term of queryTerms) {
        if (textLower.includes(term)) score++;
      }
      return score;
    };

    const relevantSections = data.sections
      .map(s => ({
        ...s,
        score: scoreText(s.title) * 2 + scoreText(s.content),
      }))
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const relevantRules = data.extractedValues.rules
      .map(r => ({
        ...r,
        score: scoreText(r.category) + scoreText(r.rule),
      }))
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    return { relevantSections, relevantRules };
  }
}
