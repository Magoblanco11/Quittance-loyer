import { useState } from 'react';
import { createWorker } from 'tesseract.js';
import { TaxDocumentProcessor, ExtractedTaxData } from '@/lib/documentProcessor';
import { ExtractedDataReview } from '@/components/ExtractedDataReview';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FileText, Eye, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface OCRProcessorProps {
  files: File[];
  onDataExtracted: (data: ExtractedTaxData[]) => void;
  onProgress?: (progress: number) => void;
}

interface OCRResult {
  file: File;
  extractedData: ExtractedTaxData | null;
  confidence: number;
  error?: string;
}

export function OCRProcessor({ files, onDataExtracted, onProgress }: OCRProcessorProps) {
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<OCRResult[]>([]);
  const [currentFile, setCurrentFile] = useState<string>('');
  const [extractedDataForReview, setExtractedDataForReview] = useState<ExtractedTaxData | null>(null);
  const [showReview, setShowReview] = useState(false);

  const processFiles = async () => {
    if (files.length === 0) return;

    setProcessing(true);
    setProgress(0);
    setResults([]);
    
    const worker = await createWorker('fra');
    const processedResults: OCRResult[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setCurrentFile(file.name);
        
        const fileProgress = (i / files.length) * 100;
        setProgress(fileProgress);
        onProgress?.(fileProgress);

        try {
          let extractedData: ExtractedTaxData | null = null;
          
          if (file.type === 'application/pdf') {
            // For PDF files, use the document processor
            extractedData = await TaxDocumentProcessor.extractTaxData(file);
          } else if (file.type.startsWith('image/')) {
            // For images, use Tesseract OCR
            const { data: { text, confidence } } = await worker.recognize(file);
            extractedData = await extractDataFromText(text, file.name);
            
            if (extractedData) {
              extractedData.confidence = confidence / 100;
            }
          }

          processedResults.push({
            file,
            extractedData,
            confidence: extractedData?.confidence || 0,
            error: extractedData ? undefined : 'Aucune donnée extraite'
          });

        } catch (error) {
          console.error(`Error processing ${file.name}:`, error);
          processedResults.push({
            file,
            extractedData: null,
            confidence: 0,
            error: error instanceof Error ? error.message : 'Erreur de traitement'
          });
        }
      }

      await worker.terminate();
      
      setResults(processedResults);
      setProgress(100);
      onProgress?.(100);

      // Extract successful results
      const successfulExtractions = processedResults
        .filter(result => result.extractedData)
        .map(result => result.extractedData!);

      if (successfulExtractions.length > 0) {
        // Show review for the first extracted document
        setExtractedDataForReview(successfulExtractions[0]);
        setShowReview(true);
        toast.success(`${successfulExtractions.length} document(s) traité(s) avec succès`);
      } else {
        toast.error('Aucun document n\'a pu être traité automatiquement');
      }

    } catch (error) {
      console.error('OCR processing error:', error);
      toast.error('Erreur lors du traitement OCR');
    } finally {
      setProcessing(false);
      setCurrentFile('');
    }
  };

  const extractDataFromText = async (text: string, filename: string): Promise<ExtractedTaxData | null> => {
    // Use regex patterns to extract tax data from OCR text
    const patterns = {
      cadastralReference: /(?:invariant|référence)[\s:]*([A-Z0-9\s]+)/i,
      propertyAddress: /(?:adresse|situation)[\s:]*([^\n]+)/i,
      ownerName: /(?:propriétaire|nom)[\s:]*([^\n]+)/i,
      livingArea: /(?:surface|habitable)[\s:]*(\d+)[\s]*m/i,
      taxAmount: /(?:taxe|montant)[\s:]*(\d+[,.]?\d*)[\s]*€?/i,
      vlc: /(?:valeur.*locative|VLC)[\s:]*(\d+[,.]?\d*)/i
    };

    const extractedData: Partial<ExtractedTaxData> = {};
    let extractionCount = 0;

    // Extract using patterns
    Object.entries(patterns).forEach(([key, pattern]) => {
      const match = text.match(pattern);
      if (match) {
        switch (key) {
          case 'cadastralReference':
            extractedData.cadastralReference = match[1].trim();
            extractionCount++;
            break;
          case 'propertyAddress':
            extractedData.propertyAddress = match[1].trim();
            extractionCount++;
            break;
          case 'ownerName':
            extractedData.ownerName = match[1].trim();
            extractionCount++;
            break;
          case 'livingArea':
            extractedData.livingArea = parseInt(match[1]);
            extractionCount++;
            break;
          case 'taxAmount':
            extractedData.taxAmount = parseFloat(match[1].replace(',', '.'));
            extractionCount++;
            break;
          case 'vlc':
            extractedData.cadastralValue = parseFloat(match[1].replace(',', '.'));
            extractionCount++;
            break;
        }
      }
    });

    // Only return data if we extracted meaningful information
    if (extractionCount < 2) {
      return null;
    }

    // Create complete ExtractedTaxData object
    const completeData: ExtractedTaxData = {
      cadastralReference: extractedData.cadastralReference || '',
      propertyAddress: extractedData.propertyAddress || '',
      ownerName: extractedData.ownerName || '',
      propertyType: 'MAISON', // Default
      livingArea: extractedData.livingArea || 0,
      numberOfRooms: 0,
      comfortElements: {
        waterSupply: true,
        electricity: true,
        gas: false,
        sewerage: true,
        bathrooms: 1,
        toilets: 1
      },
      cadastralValue: extractedData.cadastralValue || 0,
      taxAmount: extractedData.taxAmount || 0,
      taxYear: new Date().getFullYear(),
      vlcBreakdown: {
        baseValue: 0,
        coefficients: {},
        finalValue: extractedData.cadastralValue || 0
      },
      documentType: filename.toLowerCase().includes('h1') ? 'declaration_h1' : 
                   filename.toLowerCase().includes('fiche') ? 'fiche_evaluation' : 'avis_taxe_fonciere',
      confidence: 0.8 // Will be overridden by Tesseract confidence
    };

    return completeData;
  };

  const handleConfirmExtractedData = (confirmedData: ExtractedTaxData) => {
    setShowReview(false);
    onDataExtracted([confirmedData]);
    toast.success('Données confirmées et prêtes pour l\'analyse');
  };

  const handleCancelReview = () => {
    setShowReview(false);
    setExtractedDataForReview(null);
    setResults([]);
  };

  if (showReview && extractedDataForReview) {
    return (
      <ExtractedDataReview
        extractedData={extractedDataForReview}
        onConfirm={handleConfirmExtractedData}
        onCancel={handleCancelReview}
      />
    );
  }

  return (
    <div className="space-y-4">
      {files.length > 0 && !processing && results.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Extraction automatique des données
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {files.length} document(s) prêt(s) pour l'analyse OCR automatique.
              </p>
              <Button onClick={processFiles} className="w-full">
                <Eye className="h-4 w-4 mr-2" />
                Analyser les documents
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {processing && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Traitement en cours...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-muted-foreground">
                {currentFile && `Traitement de : ${currentFile}`}
              </p>
              <p className="text-xs text-muted-foreground">
                Extraction des données fiscales par reconnaissance optique de caractères (OCR)
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Résultats de l'extraction
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {results.map((result, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      <span className="text-sm font-medium">{result.file.name}</span>
                    </div>
                    {result.extractedData ? (
                      <div className="text-xs text-muted-foreground mt-1">
                        Données extraites : {result.extractedData.propertyAddress || 'Adresse non trouvée'} • 
                        Confiance : {Math.round(result.confidence * 100)}%
                      </div>
                    ) : (
                      <div className="text-xs text-red-600 mt-1">
                        {result.error}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {result.extractedData ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}