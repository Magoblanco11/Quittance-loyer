import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

import {
  Mail,
  Paperclip,
  Send,
  Calendar,
  AlertCircle,
  User,
  Building,
  FileText,
  Loader2,
  Download,
  Eye,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Attachment {
  filename: string;
  path: string;
}

interface CentreImpots {
  nom: string;
  adresse: string;
  departement: string;
}

interface EmailPreviewData {
  from: string;
  to: string;
  subject: string;
  htmlBody: string;
  yearsRequested: number[];
  anneeAcquisition: number | null;
  yearsOwned: number;
  attachments: Attachment[];
  centreImpots: CentreImpots | null;
  error?: string;
}

export interface EmailOverrides {
  to?: string;
  htmlBody?: string;
  additionalNote?: string;
}

interface EmailPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  previewData: EmailPreviewData | null;
  onConfirmSend: (overrides: EmailOverrides) => Promise<void>;
  isSending: boolean;
}

export const EmailPreviewModal: React.FC<EmailPreviewModalProps> = ({
  isOpen,
  onClose,
  previewData,
  onConfirmSend,
  isSending
}) => {
  const [activeTab, setActiveTab] = useState('email');
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});

  const [toOverride, setToOverride] = useState('');
  const [additionalNote, setAdditionalNote] = useState('');
  const [htmlBodyOverride, setHtmlBodyOverride] = useState('');
  const [isEditingBody, setIsEditingBody] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setActiveTab('email');
      setSignedUrls({});
      setBlobUrls(prev => {
        Object.values(prev).forEach(url => URL.revokeObjectURL(url));
        return {};
      });
      setToOverride('');
      setAdditionalNote('');
      setHtmlBodyOverride('');
      setIsEditingBody(false);
    } else if (previewData) {
      setToOverride(previewData.to);
    }
  }, [isOpen]);

  // Pre-sign attachment URLs when modal opens; for PDFs, fetch as blob for Edge compatibility
  useEffect(() => {
    if (isOpen && previewData?.attachments.length) {
      previewData.attachments.forEach(async (att) => {
        try {
          const { data } = await supabase.storage
            .from('property-documents')
            .createSignedUrl(att.path, 3600);
          if (data?.signedUrl) {
            setSignedUrls(prev => ({ ...prev, [att.path]: data.signedUrl }));
            // Fetch PDF as blob so Edge can display it in an iframe (avoids SmartScreen block)
            if (att.filename.toLowerCase().endsWith('.pdf')) {
              const response = await fetch(data.signedUrl);
              const blob = await response.blob();
              const blobUrl = URL.createObjectURL(blob);
              setBlobUrls(prev => ({ ...prev, [att.path]: blobUrl }));
            }
          }
        } catch (error) {
          console.error('Error signing URL:', error);
        }
      });
    }
  }, [isOpen, previewData?.attachments]);

  if (!previewData) return null;

  const hasError = !!previewData.error;

  const handleSend = () => {
    const overrides: EmailOverrides = {};
    if (toOverride && toOverride !== previewData.to) overrides.to = toOverride;
    if (isEditingBody && htmlBodyOverride && htmlBodyOverride !== previewData.htmlBody) {
      overrides.htmlBody = htmlBodyOverride;
    } else if (!isEditingBody && additionalNote.trim()) {
      overrides.additionalNote = additionalNote.trim();
    }
    onConfirmSend(overrides);
  };

  const handleToggleBodyEdit = () => {
    if (!isEditingBody && !htmlBodyOverride) {
      setHtmlBodyOverride(previewData.htmlBody);
    }
    setIsEditingBody(prev => !prev);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Aperçu de l'email avant envoi
          </DialogTitle>
          <DialogDescription className="sr-only">
            Revoyez le contenu de l'email et les pièces jointes avant d'envoyer la réclamation
          </DialogDescription>
        </DialogHeader>

        {/* Alerte si erreur */}
        {hasError && (
          <div className="mx-6 p-3 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-destructive">Attention</p>
              <p className="text-xs text-destructive/80">{previewData.error}</p>
            </div>
          </div>
        )}

        {/* 2-column layout */}
        <div className="flex-1 flex min-h-0 px-6 gap-4">
          {/* LEFT: metadata */}
          <ScrollArea className="w-1/3 shrink-0">
            <div className="space-y-3 pr-2 pb-2">
              {/* Email metadata */}
              <div className="bg-muted/50 rounded-lg p-3 space-y-1.5 text-sm">
                <div className="flex gap-2 items-center">
                  <span className="text-muted-foreground w-10 shrink-0">De :</span>
                  <span className="font-medium truncate">{previewData.from}</span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="text-muted-foreground w-10 shrink-0">À :</span>
                  <Input
                    value={toOverride}
                    onChange={e => setToOverride(e.target.value)}
                    className={`h-7 text-sm ${hasError && toOverride === previewData.to ? 'border-destructive text-destructive' : ''}`}
                    placeholder="email@dgfip.finances.gouv.fr"
                  />
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-muted-foreground w-10 shrink-0 pt-0.5">Objet :</span>
                  <span className="font-semibold text-xs leading-snug">{previewData.subject}</span>
                </div>
              </div>

              {/* Années */}
              <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <Calendar className="h-3.5 w-3.5 text-green-600" />
                  <span className="text-xs font-medium text-green-800 dark:text-green-200">
                    Années réclamées
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {previewData.yearsRequested.map((year) => (
                    <Badge key={year} className="bg-green-600 text-xs px-1.5 py-0">
                      {year}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-green-700 dark:text-green-300">
                  {previewData.anneeAcquisition ? (
                    <>
                      <User className="h-3 w-3 inline mr-1" />
                      Depuis <strong>{previewData.anneeAcquisition}</strong> → {previewData.yearsOwned} an{previewData.yearsOwned > 1 ? 's' : ''}
                    </>
                  ) : (
                    <em>Acquisition non renseignée → 2 années par défaut</em>
                  )}
                </p>
              </div>

              {/* Centre des impôts */}
              {previewData.centreImpots && (
                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Building className="h-3.5 w-3.5 text-blue-600" />
                    <span className="text-xs font-medium text-blue-800 dark:text-blue-200">
                      Centre des impôts
                    </span>
                  </div>
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    {previewData.centreImpots.nom}
                  </p>
                  {previewData.centreImpots.adresse && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                      {previewData.centreImpots.adresse}
                    </p>
                  )}
                </div>
              )}

              {/* Pièces jointes list */}
              {previewData.attachments.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Paperclip className="h-3.5 w-3.5 text-amber-600" />
                    <span className="text-xs font-medium text-amber-800 dark:text-amber-200">
                      Pièces jointes ({previewData.attachments.length})
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {previewData.attachments.map((attachment, index) => (
                      <button
                        key={index}
                        className="w-full flex items-center gap-2 p-1.5 rounded border bg-white dark:bg-background hover:bg-muted/50 transition-colors text-left"
                        onClick={() => setActiveTab(`pj-${index}`)}
                      >
                        <FileText className="h-3.5 w-3.5 text-red-500 shrink-0" />
                        <span className="text-xs font-medium truncate flex-1">{attachment.filename}</span>
                        <Eye className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* RIGHT: preview tabs */}
          <div className="flex-1 min-w-0 flex flex-col">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col flex-1 min-h-0">
              <TabsList className="w-full justify-start shrink-0">
                <TabsTrigger value="email" className="gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </TabsTrigger>
                {previewData.attachments.map((att, i) => (
                  <TabsTrigger key={i} value={`pj-${i}`} className="gap-1.5">
                    <FileText className="h-3.5 w-3.5" />
                    <span className="max-w-[120px] truncate">{att.filename}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="email" className="flex-1 min-h-0 mt-2 flex flex-col gap-2">
                {/* Body preview or edit */}
                <div className="flex-1 min-h-0 border rounded-lg overflow-hidden bg-white">
                  {isEditingBody ? (
                    <Textarea
                      value={htmlBodyOverride}
                      onChange={e => setHtmlBodyOverride(e.target.value)}
                      className="w-full h-full resize-none font-mono text-xs border-0 rounded-none"
                      placeholder="Corps HTML de l'email..."
                    />
                  ) : previewData.htmlBody ? (
                    <iframe
                      srcDoc={previewData.htmlBody}
                      title="Aperçu email"
                      className="w-full h-full border-0"
                      sandbox="allow-same-origin"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <AlertCircle className="h-8 w-8 mr-2 text-destructive" />
                      <span>Le contenu de l'email est vide</span>
                    </div>
                  )}
                </div>

                {/* Note additionnelle (masquée si mode édition corps complet actif) */}
                {!isEditingBody && (
                  <div className="shrink-0 space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">
                      Note additionnelle <span className="font-normal">(ajoutée avant la signature)</span>
                    </label>
                    <Textarea
                      rows={2}
                      value={additionalNote}
                      onChange={e => setAdditionalNote(e.target.value)}
                      placeholder="Texte libre inséré en fin de corps..."
                      className="text-sm resize-none"
                    />
                  </div>
                )}

                {/* Toggle édition corps complet */}
                <button
                  type="button"
                  onClick={handleToggleBodyEdit}
                  className="shrink-0 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors self-start"
                >
                  {isEditingBody ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  {isEditingBody ? 'Masquer l\'éditeur HTML' : 'Modifier le corps entier (HTML)'}
                </button>
              </TabsContent>

              {previewData.attachments.map((att, i) => (
                <TabsContent key={i} value={`pj-${i}`} className="flex-1 min-h-0 mt-2">
                  <div className="h-full border rounded-lg overflow-hidden bg-white flex flex-col">
                    {att.filename.toLowerCase().endsWith('.pdf') ? (
                      blobUrls[att.path] ? (
                        <>
                          <iframe
                            src={blobUrls[att.path]}
                            className="flex-1 w-full border-0"
                            title={att.filename}
                          />
                          <div className="flex justify-center p-2 border-t shrink-0">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const a = document.createElement('a');
                                a.href = blobUrls[att.path];
                                a.download = att.filename;
                                a.click();
                              }}
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Télécharger
                            </Button>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                          <Loader2 className="h-6 w-6 animate-spin mr-2" />
                          Chargement du PDF...
                        </div>
                      )
                    ) : signedUrls[att.path] ? (
                      <img
                        src={signedUrls[att.path]}
                        alt={att.filename}
                        className="max-w-full max-h-full object-contain m-auto"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        <Loader2 className="h-6 w-6 animate-spin mr-2" />
                        Chargement...
                      </div>
                    )}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </div>

        <DialogFooter className="px-6 pb-6 pt-3 border-t">
          <Button variant="outline" onClick={onClose} disabled={isSending}>
            Annuler
          </Button>
          <Button
            onClick={handleSend}
            disabled={isSending || (hasError && toOverride === previewData.to)}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Envoi en cours...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Confirmer et envoyer
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
