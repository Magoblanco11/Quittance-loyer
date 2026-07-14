import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, ExternalLink, CheckCircle, X, Upload } from 'lucide-react';
import { GeorenowDPEData } from '@/lib/georenovService';
import { AuditService } from '@/lib/auditService';
import { toast } from 'sonner';

interface DPEConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  dpeData: GeorenowDPEData;
  onConfirm: (dpe: GeorenowDPEData) => void;
  onReject: () => void;
}

export const DPEConfirmationModal: React.FC<DPEConfirmationModalProps> = ({
  isOpen,
  onClose,
  dpeData,
  onConfirm,
  onReject
}) => {
  const [confirming, setConfirming] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      // Log confirmation action
      await AuditService.logAction('dpe_confirmed', {
        address: `${dpeData.adresse}, ${dpeData.codePostal} ${dpeData.ville}`,
        dpe_source: 'GEORENOV',
        dpe_data: {
          surface: dpeData.surface,
          classe: dpeData.classeEnergetique,
          annee: dpeData.annee,
          lien_pdf: dpeData.lienPDF,
          lien_xlsx: dpeData.lienXLSX,
          source_format: dpeData.sourceFormat,
          fiabilite: dpeData.fiabilite
        }
      });

      onConfirm(dpeData);
      
      // Show confirmation message with timestamp
      const timestamp = AuditService.formatTimestamp(new Date().toISOString());
      toast.success(`✔ Votre choix a été enregistré le ${timestamp}. Ces informations serviront de preuve en cas de contestation auprès des impôts.`, {
        duration: 8000
      });
      
      onClose();
    } catch (error) {
      console.error('Error confirming DPE:', error);
      toast.error('Erreur lors de la confirmation');
    } finally {
      setConfirming(false);
    }
  };

  const handleReject = async () => {
    setRejecting(true);
    try {
      // Log rejection action
      await AuditService.logAction('dpe_refused', {
        address: `${dpeData.adresse}, ${dpeData.codePostal} ${dpeData.ville}`,
        dpe_source: 'GEORENOV',
        rejected_dpe: {
          surface: dpeData.surface,
          classe: dpeData.classeEnergetique,
          annee: dpeData.annee,
          source_format: dpeData.sourceFormat,
          fiabilite: dpeData.fiabilite
        },
        reason: 'User indicated this is not the correct DPE'
      });

      onReject();
      
      // Show rejection confirmation
      const timestamp = AuditService.formatTimestamp(new Date().toISOString());
      toast.info(`✔ Votre refus a été enregistré le ${timestamp}. Vous pouvez maintenant uploader votre DPE manuellement.`, {
        duration: 6000
      });
      
      onClose();
    } catch (error) {
      console.error('Error rejecting DPE:', error);
      toast.error('Erreur lors du refus');
    } finally {
      setRejecting(false);
    }
  };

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            DPE trouvé via Géorenov
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">📄 DPE trouvé automatiquement</h3>
                  <p className="text-sm text-muted-foreground">
                    {dpeData.adresse}, {dpeData.codePostal} {dpeData.ville}
                  </p>
                  {/* Indicateur de source et fiabilité */}
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className={`text-xs ${
                      dpeData.sourceFormat === 'XLSX' ? 'bg-green-50 text-green-700 border-green-200' :
                      dpeData.sourceFormat === 'PDF' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      'bg-orange-50 text-orange-700 border-orange-200'
                    }`}>
                      {dpeData.sourceFormat === 'XLSX' ? '📊 XLSX' : 
                       dpeData.sourceFormat === 'PDF' ? '📄 PDF' : '🔍 OCR'}
                    </Badge>
                    <Badge variant="outline" className={`text-xs ${
                      dpeData.fiabilite === 'HAUTE' ? 'bg-green-50 text-green-700 border-green-200' :
                      dpeData.fiabilite === 'MOYENNE' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                      'bg-red-50 text-red-700 border-red-200'
                    }`}>
                      Fiabilité {dpeData.fiabilite?.toLowerCase()}
                    </Badge>
                  </div>
                </div>
                <Badge className={`${getClasseColor(dpeData.classeEnergetique)} text-white`}>
                  Classe {dpeData.classeEnergetique}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm font-medium">Surface</p>
                  <p className="text-2xl font-bold text-primary">{dpeData.surface} m²</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Année DPE</p>
                  <p className="text-2xl font-bold">{dpeData.annee}</p>
                </div>
              </div>

              {/* Liens vers les documents */}
              <div className="space-y-2">
                {dpeData.lienXLSX && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <ExternalLink className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Fichier XLSX (données structurées)</span>
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="h-auto p-0 text-green-600"
                      onClick={() => window.open(dpeData.lienXLSX, '_blank')}
                    >
                      📊 Télécharger XLSX
                    </Button>
                  </div>
                )}
                
                {dpeData.lienPDF && (
                  <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <ExternalLink className="h-4 w-4 text-blue-600" />
                    <span className="text-sm">DPE officiel PDF</span>
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="h-auto p-0 text-blue-600"
                      onClick={() => window.open(dpeData.lienPDF, '_blank')}
                    >
                      🔗 Ouvrir le DPE officiel
                    </Button>
                  </div>
                )}
              </div>
              
              {/* Afficher les défauts détectés si disponibles */}
              {dpeData.defauts && dpeData.defauts.length > 0 && (
                <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg mt-3">
                  <h5 className="font-medium text-orange-800 dark:text-orange-200 mb-2">
                    🔧 Défauts détectés
                  </h5>
                  <ul className="text-sm text-orange-700 dark:text-orange-300 space-y-1">
                    {dpeData.defauts.map((defaut, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-orange-500">•</span>
                        {defaut}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
              Est-ce bien le DPE de votre bien ?
            </h4>
            <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
              Vérifiez que les informations correspondent à votre propriété avant de confirmer.
            </p>
          </div>

          <div className="flex gap-3">
            <Button 
              onClick={handleConfirm}
              disabled={confirming || rejecting}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {confirming ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Confirmation...
                </div>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  ✅ Oui, c'est le bon
                </>
              )}
            </Button>
            
            <Button 
              onClick={handleReject}
              variant="outline"
              disabled={confirming || rejecting}
              className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
            >
              {rejecting ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                  Refus...
                </div>
              ) : (
                <>
                  <X className="h-4 w-4 mr-2" />
                  ❌ Non, ce n'est pas le bon
                </>
              )}
            </Button>
          </div>

          <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded">
            <p>
              <strong>🔒 Traçabilité juridique :</strong> Votre choix sera horodaté et conservé 
              comme preuve probatoire en cas de contestation fiscale. Ces données respectent 
              les exigences de l'administration fiscale française.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};