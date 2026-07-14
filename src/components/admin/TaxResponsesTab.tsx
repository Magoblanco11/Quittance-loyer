import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  Loader2,
  Mail,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileQuestion,
  Eye,
  RefreshCw,
} from 'lucide-react';

interface TaxResponse {
  id: string;
  reclamation_id: string | null;
  dossier_id: string | null;
  from_email: string;
  subject: string | null;
  body_text: string | null;
  classification: string | null;
  confidence_score: number | null;
  extracted_amount: number | null;
  ai_summary: string | null;
  action_taken: string | null;
  requires_manual_review: boolean;
  received_at: string;
  processed_at: string | null;
}

const classificationConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  acceptation_totale: { label: 'Acceptation totale', color: 'bg-green-500', icon: <CheckCircle2 className="h-4 w-4" /> },
  acceptation_partielle: { label: 'Acceptation partielle', color: 'bg-amber-500', icon: <CheckCircle2 className="h-4 w-4" /> },
  rejet: { label: 'Rejet', color: 'bg-red-500', icon: <XCircle className="h-4 w-4" /> },
  demande_pieces: { label: 'Demande de pièces', color: 'bg-purple-500', icon: <FileQuestion className="h-4 w-4" /> },
  autre: { label: 'Autre', color: 'bg-muted', icon: <AlertTriangle className="h-4 w-4" /> },
};

export const TaxResponsesTab: React.FC = () => {
  const [responses, setResponses] = useState<TaxResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, accepted: 0, rejected: 0, pending: 0 });

  useEffect(() => {
    loadResponses();
  }, []);

  const loadResponses = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tax_responses')
        .select('id, reclamation_id, dossier_id, from_email, subject, body_text, classification, confidence_score, extracted_amount, ai_summary, action_taken, requires_manual_review, received_at, processed_at')
        .order('received_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      const items = (data || []) as TaxResponse[];
      setResponses(items);

      setStats({
        total: items.length,
        accepted: items.filter(r => r.classification?.startsWith('acceptation')).length,
        rejected: items.filter(r => r.classification === 'rejet').length,
        pending: items.filter(r => r.requires_manual_review).length,
      });
    } catch (error) {
      console.error('Error loading tax responses:', error);
      toast.error('Erreur chargement des réponses');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateClassification = async (id: string, newClassification: string) => {
    try {
      const { error } = await supabase
        .from('tax_responses')
        .update({
          classification: newClassification,
          requires_manual_review: false,
          processed_at: new Date().toISOString(),
          action_taken: `manual_reclassified_to_${newClassification}`,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success('Classification mise à jour');
      await loadResponses();
    } catch (error: any) {
      toast.error(`Erreur: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (responses.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Aucune réponse des impôts reçue</p>
          <p className="text-sm mt-2">Les réponses apparaîtront ici automatiquement via le webhook Resend.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-3 pb-3">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-3 pb-3">
            <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
            <p className="text-xs text-muted-foreground">Acceptées</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-3 pb-3">
            <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
            <p className="text-xs text-muted-foreground">Rejetées</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-3 pb-3">
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
            <p className="text-xs text-muted-foreground">À revoir</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={loadResponses}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Response list */}
      <div className="space-y-3">
        {responses.map((resp) => {
          const config = classificationConfig[resp.classification || 'autre'] || classificationConfig.autre;
          const isExpanded = selectedId === resp.id;

          return (
            <Card key={resp.id} className={resp.requires_manual_review ? 'border-amber-400' : ''}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={config.color}>
                        {config.icon}
                        <span className="ml-1">{config.label}</span>
                      </Badge>
                      {resp.requires_manual_review && (
                        <Badge variant="outline" className="border-amber-400 text-amber-600">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Revue requise
                        </Badge>
                      )}
                      {resp.confidence_score !== null && (
                        <span className="text-xs text-muted-foreground">
                          Confiance: {Math.round(resp.confidence_score * 100)}%
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium truncate">{resp.subject || '(pas de sujet)'}</p>
                    <p className="text-xs text-muted-foreground">
                      De: {resp.from_email} · {new Date(resp.received_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>

                    {resp.extracted_amount && (
                      <p className="text-sm font-bold text-green-600 mt-1">
                        Montant: {resp.extracted_amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                      </p>
                    )}

                    {resp.ai_summary && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{resp.ai_summary}</p>
                    )}

                    {isExpanded && (
                      <div className="mt-4 space-y-3">
                        <div className="p-3 bg-muted/50 rounded text-sm whitespace-pre-wrap max-h-60 overflow-auto">
                          {resp.body_text || '(corps vide)'}
                        </div>

                        {resp.requires_manual_review && (
                          <div className="flex gap-2 flex-wrap">
                            <p className="text-sm font-medium w-full">Reclasser comme :</p>
                            {Object.entries(classificationConfig).map(([key, val]) => (
                              <Button
                                key={key}
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateClassification(resp.id, key)}
                              >
                                {val.icon}
                                <span className="ml-1">{val.label}</span>
                              </Button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedId(isExpanded ? null : resp.id)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
