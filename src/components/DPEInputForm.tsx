import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface DPEData {
  numero_dpe: string;
  etiquette_dpe: string;
  date_reception_dpe: string;
  annee_construction: string;
  type_batiment: string;
  surface_habitable_logement: number | string;
  numero_voie_ban: string;
  nom_rue_ban: string;
  nom_commune_ban: string;
  cout_total_5_usages: number | string;
}

interface DPEInputFormProps {
  onDPEDataReceived?: (data: DPEData) => void;
}

export const DPEInputForm = ({ onDPEDataReceived }: DPEInputFormProps) => {
  const [dpeNumber, setDpeNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dpeData, setDpeData] = useState<DPEData | null>(null);

  const searchDPE = async () => {
    if (!dpeNumber.trim()) {
      setError('Veuillez saisir un numéro de DPE');
      return;
    }

    setLoading(true);
    setError(null);
    setDpeData(null);

    try {
      // Recherche par numéro de DPE dans l'API ADEME
      const response = await fetch(
        `https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines?q=${encodeURIComponent(dpeNumber)}&q_fields=numero_dpe&size=1&format=json`
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const dpe = data.results[0];
        
        // Extraire les champs demandés
        const extractedData: DPEData = {
          numero_dpe: dpe.numero_dpe || 'Non disponible',
          etiquette_dpe: dpe.etiquette_dpe || 'Non disponible',
          date_reception_dpe: dpe.date_reception_dpe || 'Non disponible',
          annee_construction: dpe.annee_construction || 'Non disponible',
          type_batiment: dpe.type_batiment || 'Non disponible',
          surface_habitable_logement: dpe.surface_habitable_logement || 'Non disponible',
          numero_voie_ban: dpe.numero_voie_ban || 'Non disponible',
          nom_rue_ban: dpe.nom_rue_ban || 'Non disponible',
          nom_commune_ban: dpe.nom_commune_ban || 'Non disponible',
          cout_total_5_usages: dpe.cout_total_5_usages || 'Non disponible'
        };

        setDpeData(extractedData);
        
        // Transmettre les données au composant parent
        if (onDPEDataReceived) {
          onDPEDataReceived(extractedData);
        }
      } else {
        setError('Aucun DPE trouvé avec ce numéro. Vérifiez le numéro saisi.');
      }
    } catch (err) {
      console.error('Erreur lors de la recherche DPE:', err);
      setError('Erreur lors de la recherche. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      searchDPE();
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString || dateString === 'Non disponible') return dateString;
    try {
      return new Date(dateString).toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  };

  const formatSurface = (surface: number | string) => {
    if (!surface || surface === 'Non disponible') return surface;
    return `${surface} m²`;
  };

  const getClasseColor = (classe: string) => {
    switch (classe) {
      case 'A': return 'bg-green-600';
      case 'B': return 'bg-green-500';
      case 'C': return 'bg-yellow-500';
      case 'D': return 'bg-orange-500';
      case 'E': return 'bg-red-500';
      case 'F': return 'bg-red-600';
      case 'G': return 'bg-red-700';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Recherche DPE
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Numéro de DPE (ex: 2312345678901234567890)"
              value={dpeNumber}
              onChange={(e) => setDpeNumber(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
              disabled={loading}
            />
            <Button 
              onClick={searchDPE} 
              disabled={loading || !dpeNumber.trim()}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {dpeData && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-300">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">DPE trouvé avec succès !</span>
              </div>

              <Card className="bg-accent/5 border-accent/20">
                <CardHeader>
                  <CardTitle className="text-lg">
                    Informations DPE
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-muted-foreground">Numéro DPE:</span>
                        <span className="text-foreground">{dpeData.numero_dpe}</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-muted-foreground">Étiquette DPE:</span>
                        <span className={`font-bold px-2 py-1 rounded text-white text-sm ${getClasseColor(dpeData.etiquette_dpe)}`}>
                          {dpeData.etiquette_dpe}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="font-medium text-muted-foreground">Date de réception:</span>
                        <span className="text-foreground">{formatDate(dpeData.date_reception_dpe)}</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="font-medium text-muted-foreground">Année construction:</span>
                        <span className="text-foreground">{dpeData.annee_construction}</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="font-medium text-muted-foreground">Type de bâtiment:</span>
                        <span className="text-foreground">{dpeData.type_batiment}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-muted-foreground">Adresse:</span>
                        <span className="text-foreground text-right">
                          {dpeData.numero_voie_ban} {dpeData.nom_rue_ban}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="font-medium text-muted-foreground">Commune:</span>
                        <span className="text-foreground">{dpeData.nom_commune_ban}</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="font-medium text-muted-foreground">Surface habitable:</span>
                        <span className="text-foreground">{formatSurface(dpeData.surface_habitable_logement)}</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="font-medium text-muted-foreground">Coût total 5 usages:</span>
                        <span className="text-foreground">
                          {dpeData.cout_total_5_usages !== 'Non disponible' ? `${dpeData.cout_total_5_usages} €` : dpeData.cout_total_5_usages}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
