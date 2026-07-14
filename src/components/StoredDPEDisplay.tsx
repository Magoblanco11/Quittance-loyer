import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileSpreadsheet, Download, ExternalLink, CheckCircle } from 'lucide-react';
import { StoredDPEData } from '@/lib/dpeStorageService';

interface StoredDPEDisplayProps {
  storedDPE: StoredDPEData;
  onDownload?: () => void;
  onViewOriginal?: () => void;
}

export const StoredDPEDisplay: React.FC<StoredDPEDisplayProps> = ({
  storedDPE,
  onDownload,
  onViewOriginal
}) => {
  const getClasseColor = (classe: string) => {
    const colors = {
      'A': 'bg-green-500',
      'B': 'bg-green-400', 
      'C': 'bg-yellow-400',
      'D': 'bg-yellow-500',
      'E': 'bg-orange-400',
      'F': 'bg-orange-500',
      'G': 'bg-red-500'
    };
    return colors[classe as keyof typeof colors] || 'bg-gray-400';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="border-green-200 bg-green-50/50 dark:bg-green-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-green-800 dark:text-green-200">
          <FileSpreadsheet className="h-5 w-5" />
          DPE XLSX Stocké Localement
          <Badge className="bg-green-600 text-white">
            <CheckCircle className="h-3 w-3 mr-1" />
            Données précises
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              {storedDPE.address}, {storedDPE.postalCode}
            </p>
            <p className="text-xs text-muted-foreground">
              Téléchargé le {formatDate(storedDPE.downloadedAt)}
            </p>
          </div>
          <Badge className={`${getClasseColor(storedDPE.parsedData.classeEnergetique)} text-white`}>
            Classe {storedDPE.parsedData.classeEnergetique}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm font-medium">Surface</p>
            <p className="text-lg font-bold text-green-700">{storedDPE.parsedData.surfaceReference} m²</p>
          </div>
          <div>
            <p className="text-sm font-medium">Consommation</p>
            <p className="text-lg font-bold">{storedDPE.parsedData.consommationEnergetique} kWh/m²/an</p>
          </div>
          <div>
            <p className="text-sm font-medium">GES</p>
            <p className="text-lg font-bold">{storedDPE.parsedData.emissionGES} kg CO₂/m²/an</p>
          </div>
        </div>

        {storedDPE.parsedData.defauts && storedDPE.parsedData.defauts.length > 0 && (
          <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
            <h5 className="font-medium text-orange-800 dark:text-orange-200 mb-2">
              🔧 Défauts détectés
            </h5>
            <ul className="text-sm text-orange-700 dark:text-orange-300 space-y-1">
              {storedDPE.parsedData.defauts.map((defaut, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-orange-500">•</span>
                  {defaut}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-2">
          {onDownload && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onDownload}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              Télécharger XLSX
            </Button>
          )}
          
          {onViewOriginal && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onViewOriginal}
              className="flex-1"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Source ADEME
            </Button>
          )}
        </div>
        
        <div className="text-xs text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/30 p-2 rounded">
          ✅ <strong>Avantages :</strong> Données extraites automatiquement du fichier Excel officiel ADEME. 
          Précision maximale, aucun risque d'erreur OCR, traçabilité juridique complète.
        </div>
      </CardContent>
    </Card>
  );
};