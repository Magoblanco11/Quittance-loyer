import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileDown, Info, Mail, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import {
  MOIS_FR,
  generateQuittanceLoyerPdf,
  getTotalQuittance,
  formatMontant,
  type QuittanceLoyerData,
} from '@/lib/quittanceLoyerPdf';

const STORAGE_KEY = 'quittance_loyer_form';

interface FormState {
  bailleurNom: string;
  bailleurAdresse: string;
  locataireNom: string;
  locataireEmail: string;
  logementAdresse: string;
  loyerHorsCharges: string;
  charges: string;
  lieuEtablissement: string;
}

const EMPTY_FORM: FormState = {
  bailleurNom: '',
  bailleurAdresse: '',
  locataireNom: '',
  locataireEmail: '',
  logementAdresse: '',
  loyerHorsCharges: '',
  charges: '',
  lieuEtablissement: '',
};

function loadSavedForm(): FormState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_FORM;
    return { ...EMPTY_FORM, ...JSON.parse(raw) };
  } catch {
    return EMPTY_FORM;
  }
}

const todayIso = () => new Date().toISOString().slice(0, 10);

const QuittanceLoyer = () => {
  const now = new Date();
  const [form, setForm] = useState<FormState>(loadSavedForm);
  const [mois, setMois] = useState(String(now.getMonth() + 1));
  const [annee, setAnnee] = useState(String(now.getFullYear()));
  const [datePaiement, setDatePaiement] = useState(todayIso());
  const [paiementPartiel, setPaiementPartiel] = useState(false);
  const [montantPartiel, setMontantPartiel] = useState('');
  const [generated, setGenerated] = useState(false);

  const setField = (field: keyof FormState) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setGenerated(false);
  };

  const loyer = parseFloat(form.loyerHorsCharges.replace(',', '.'));
  const charges = parseFloat(form.charges.replace(',', '.'));
  const total = !isNaN(loyer) && !isNaN(charges)
    ? getTotalQuittance({ loyerHorsCharges: loyer, charges })
    : null;

  const anneesDisponibles = Array.from({ length: 4 }, (_, i) => now.getFullYear() - 2 + i);

  const handleGenerate = () => {
    const requis: [string, string][] = [
      [form.bailleurNom, 'Nom du bailleur'],
      [form.bailleurAdresse, 'Adresse du bailleur'],
      [form.locataireNom, 'Nom du locataire'],
      [form.logementAdresse, 'Adresse du logement'],
      [form.lieuEtablissement, "Lieu d'établissement"],
    ];
    const manquant = requis.find(([value]) => !value.trim());
    if (manquant) {
      toast.error(`Champ obligatoire manquant : ${manquant[1]}`);
      return;
    }
    if (isNaN(loyer) || loyer < 0 || isNaN(charges) || charges < 0) {
      toast.error('Loyer et charges doivent être des montants valides (0 ou plus).');
      return;
    }
    if (!datePaiement) {
      toast.error('Indiquez la date du paiement.');
      return;
    }
    const partiel = parseFloat(montantPartiel.replace(',', '.'));
    if (paiementPartiel && (isNaN(partiel) || partiel <= 0 || partiel >= (total ?? 0))) {
      toast.error('Le montant partiel doit être supérieur à 0 et inférieur au total dû.');
      return;
    }

    const data: QuittanceLoyerData = {
      bailleurNom: form.bailleurNom.trim(),
      bailleurAdresse: form.bailleurAdresse.trim(),
      locataireNom: form.locataireNom.trim(),
      logementAdresse: form.logementAdresse.trim(),
      mois: parseInt(mois, 10),
      annee: parseInt(annee, 10),
      loyerHorsCharges: loyer,
      charges,
      datePaiement,
      lieuEtablissement: form.lieuEtablissement.trim(),
      paiementPartiel,
      montantPartiel: paiementPartiel ? partiel : undefined,
    };

    generateQuittanceLoyerPdf(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    setGenerated(true);
    toast.success('Quittance générée — le PDF a été téléchargé.');
  };

  const moisLabel = `${MOIS_FR[parseInt(mois, 10) - 1]} ${annee}`;
  const mailtoHref = () => {
    const subject = encodeURIComponent(`Quittance de loyer — ${moisLabel}`);
    const body = encodeURIComponent(
      `Bonjour ${form.locataireNom},\n\n` +
      `Veuillez trouver ci-joint votre quittance de loyer pour la période de ${moisLabel} ` +
      `(loyer : ${formatMontant(loyer)}, charges : ${formatMontant(charges)}, total : ${formatMontant(total ?? 0)}).\n\n` +
      `Cordialement,\n${form.bailleurNom}`
    );
    return `mailto:${form.locataireEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-2">
          <Receipt className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold">Quittance de loyer</span>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-10 max-w-3xl">
        <div className="text-center mb-8">
          <Receipt className="h-10 w-10 mx-auto text-primary mb-3" />
          <h1 className="text-3xl font-bold mb-2">Quittance de loyer</h1>
          <p className="text-muted-foreground">
            Générez en quelques secondes une quittance PDF conforme, avec toutes les mentions
            légales obligatoires (art. 21, loi n° 89-462 du 6 juillet 1989).
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Bailleur</CardTitle>
            <CardDescription>Vos informations sont enregistrées sur cet appareil pour les prochaines quittances.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="bailleur-nom">Nom et prénom (ou raison sociale) *</Label>
              <Input id="bailleur-nom" value={form.bailleurNom} onChange={(e) => setField('bailleurNom')(e.target.value)} placeholder="Ex. Marie Dupont" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bailleur-adresse">Adresse du bailleur *</Label>
              <Textarea id="bailleur-adresse" rows={2} value={form.bailleurAdresse} onChange={(e) => setField('bailleurAdresse')(e.target.value)} placeholder="12 rue des Lilas, 75011 Paris" />
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Locataire et logement</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="locataire-nom">Nom du locataire *</Label>
              <Input id="locataire-nom" value={form.locataireNom} onChange={(e) => setField('locataireNom')(e.target.value)} placeholder="Ex. Paul Martin" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="locataire-email">Email du locataire (pour l'envoi)</Label>
              <Input id="locataire-email" type="email" value={form.locataireEmail} onChange={(e) => setField('locataireEmail')(e.target.value)} placeholder="paul.martin@email.fr" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="logement-adresse">Adresse du logement loué *</Label>
              <Textarea id="logement-adresse" rows={2} value={form.logementAdresse} onChange={(e) => setField('logementAdresse')(e.target.value)} placeholder="5 avenue de la République, 69003 Lyon" />
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Période et montants</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Mois *</Label>
                <Select value={mois} onValueChange={(v) => { setMois(v); setGenerated(false); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MOIS_FR.map((m, i) => (
                      <SelectItem key={m} value={String(i + 1)}>{m.charAt(0).toUpperCase() + m.slice(1)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Année *</Label>
                <Select value={annee} onValueChange={(v) => { setAnnee(v); setGenerated(false); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {anneesDisponibles.map((a) => (
                      <SelectItem key={a} value={String(a)}>{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="loyer">Loyer hors charges (€) *</Label>
                <Input id="loyer" inputMode="decimal" value={form.loyerHorsCharges} onChange={(e) => setField('loyerHorsCharges')(e.target.value)} placeholder="850" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="charges">Provisions pour charges (€) *</Label>
                <Input id="charges" inputMode="decimal" value={form.charges} onChange={(e) => setField('charges')(e.target.value)} placeholder="75" />
              </div>
            </div>
            {total !== null && (
              <p className="text-sm text-muted-foreground">
                Total quittancé : <span className="font-semibold text-foreground">{formatMontant(total)}</span>
              </p>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date-paiement">Date du paiement *</Label>
                <Input id="date-paiement" type="date" value={datePaiement} onChange={(e) => { setDatePaiement(e.target.value); setGenerated(false); }} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lieu">Fait à (lieu) *</Label>
                <Input id="lieu" value={form.lieuEtablissement} onChange={(e) => setField('lieuEtablissement')(e.target.value)} placeholder="Paris" />
              </div>
            </div>
            <div className="flex items-start gap-2 pt-1">
              <Checkbox
                id="partiel"
                checked={paiementPartiel}
                onCheckedChange={(checked) => { setPaiementPartiel(checked === true); setGenerated(false); }}
              />
              <div className="grid gap-1">
                <Label htmlFor="partiel" className="font-normal cursor-pointer">
                  Paiement partiel (génère un reçu au lieu d'une quittance)
                </Label>
                <p className="text-xs text-muted-foreground">
                  La loi n'autorise la quittance que si le loyer et les charges ont été payés en totalité.
                </p>
              </div>
            </div>
            {paiementPartiel && (
              <div className="grid gap-2 max-w-xs">
                <Label htmlFor="montant-partiel">Montant reçu (€) *</Label>
                <Input id="montant-partiel" inputMode="decimal" value={montantPartiel} onChange={(e) => { setMontantPartiel(e.target.value); setGenerated(false); }} placeholder="500" />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button size="lg" className="flex-1" onClick={handleGenerate}>
            <FileDown className="h-4 w-4 mr-2" />
            Générer la quittance (PDF)
          </Button>
          {generated && form.locataireEmail && (
            <Button size="lg" variant="outline" className="flex-1" asChild>
              <a href={mailtoHref()}>
                <Mail className="h-4 w-4 mr-2" />
                Envoyer par email
              </a>
            </Button>
          )}
        </div>
        {generated && form.locataireEmail && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Le bouton ouvre votre messagerie avec un email pré-rempli : joignez-y le PDF téléchargé avant l'envoi.
          </p>
        )}

        <Alert className="mt-8">
          <Info className="h-4 w-4" />
          <AlertDescription>
            La quittance doit être transmise gratuitement au locataire qui en fait la demande
            (art. 21, loi du 6 juillet 1989). Avec son accord exprès, elle peut être envoyée par
            email. Aucune donnée saisie ici n'est transmise à nos serveurs : le PDF est généré
            directement dans votre navigateur.
          </AlertDescription>
        </Alert>
      </main>
      <footer className="border-t bg-card mt-10">
        <div className="container mx-auto px-4 py-6 text-center text-xs text-muted-foreground">
          Générateur gratuit de quittances de loyer — conforme à l'art. 21 de la loi n° 89-462 du
          6 juillet 1989. Le PDF est généré dans votre navigateur, aucune donnée n'est transmise.
        </div>
      </footer>
    </div>
  );
};

export default QuittanceLoyer;
