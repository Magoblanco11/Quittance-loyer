import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AlertCircle, Send, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const MISSING_DOC_OPTIONS = [
  { id: 'dpe', label: 'DPE (Diagnostic de Performance Énergétique)' },
  { id: 'tax_notice', label: 'Avis de Taxe Foncière' },
  { id: 'photos', label: 'Photos du bien (min. 4)' },
  { id: 'identity', label: "Pièce d'identité" },
  { id: 'title_deed', label: 'Acte de propriété' },
  { id: 'renovation_invoices', label: 'Factures travaux (exonération rénovation)' },
  { id: 'rge_certificates', label: 'Attestations RGE' },
  { id: 'other', label: 'Autre (préciser ci-dessous)' }
];

interface RejectPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, missingDocs: string[]) => Promise<void>;
  packageAddress?: string;
  ownerName?: string;
}

export const RejectPackageModal: React.FC<RejectPackageModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  packageAddress,
  ownerName
}) => {
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [additionalComment, setAdditionalComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleDoc = (docId: string) => {
    setSelectedDocs(prev => 
      prev.includes(docId) 
        ? prev.filter(d => d !== docId)
        : [...prev, docId]
    );
  };

  const handleConfirm = async () => {
    if (selectedDocs.length === 0 && !additionalComment.trim()) {
      setError('Veuillez sélectionner au moins une pièce manquante ou ajouter un commentaire.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    
    try {
      // Construire le motif de rejet
      const selectedLabels = selectedDocs.map(id => 
        MISSING_DOC_OPTIONS.find(opt => opt.id === id)?.label || id
      );
      
      let reason = '';
      if (selectedLabels.length > 0) {
        reason = `Pièces manquantes: ${selectedLabels.join(', ')}`;
      }
      if (additionalComment.trim()) {
        reason += reason ? `\n\nCommentaire: ${additionalComment}` : additionalComment;
      }

      await onConfirm(reason, selectedDocs);
      
      // Reset form
      setSelectedDocs([]);
      setAdditionalComment('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedDocs([]);
    setAdditionalComment('');
    setError(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Rejeter le dossier
          </DialogTitle>
          <DialogDescription>
            {packageAddress && <span className="font-medium">{packageAddress}</span>}
            {ownerName && <span className="text-muted-foreground"> - {ownerName}</span>}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <Label className="text-sm font-medium">Pièces manquantes ou incomplètes</Label>
            <p className="text-xs text-muted-foreground mb-3">
              Sélectionnez les documents à demander à l'utilisateur
            </p>
            
            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
              {MISSING_DOC_OPTIONS.map((option) => (
                <label 
                  key={option.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                >
                  <Checkbox 
                    checked={selectedDocs.includes(option.id)}
                    onCheckedChange={() => toggleDoc(option.id)}
                  />
                  <span className="text-sm">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="comment" className="text-sm font-medium">
              Commentaire additionnel (optionnel)
            </Label>
            <Textarea
              id="comment"
              placeholder="Précisez les attentes ou ajoutez des instructions pour l'utilisateur..."
              value={additionalComment}
              onChange={(e) => setAdditionalComment(e.target.value)}
              className="mt-2"
              rows={3}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleConfirm}
            disabled={isSubmitting || (selectedDocs.length === 0 && !additionalComment.trim())}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Envoi...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Rejeter et notifier
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
