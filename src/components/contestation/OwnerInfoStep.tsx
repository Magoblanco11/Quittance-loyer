import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, User, Info, AlertCircle, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ownerDetailsSchema, OwnerDetailsFormData, statutProprietaireOptions } from "@/lib/ownerValidationSchema";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface OwnerInfoStepProps {
  onNext: () => void;
  onPrevious: () => void;
  dossierId: string;
}

export function OwnerInfoStep({ onNext, onPrevious, dossierId }: OwnerInfoStepProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [existingOwnerDetails, setExistingOwnerDetails] = useState<any>(null);

  const currentYear = new Date().getFullYear();

  const form = useForm<OwnerDetailsFormData>({
    resolver: zodResolver(ownerDetailsSchema),
    defaultValues: {
      civilite: undefined,
      nom: '',
      prenom: '',
      numero_fiscal: '',
      date_naissance: '',
      annee_acquisition: undefined,
      statut_propriete: undefined,
      telephone: '',
      adresse_fiscale: '',
      numero_avis_taxe: '',
    }
  });

  useEffect(() => {
    loadExistingData();
  }, [dossierId]);

  const loadExistingData = async () => {
    try {
      const { data, error } = await supabase
        .from('owner_details')
        .select('id, dossier_id, civilite, nom, prenom, numero_fiscal, date_naissance, annee_acquisition, statut_propriete, telephone, adresse_fiscale, numero_avis_taxe')
        .eq('dossier_id', dossierId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setExistingOwnerDetails(data);
        form.reset({
          civilite: data.civilite as 'M' | 'Mme',
          nom: data.nom || '',
          prenom: data.prenom || '',
          numero_fiscal: data.numero_fiscal,
          date_naissance: data.date_naissance,
          annee_acquisition: data.annee_acquisition || undefined,
          statut_propriete: data.statut_propriete as 'unique' | 'indivision' | 'sci' | 'usufruit',
          telephone: data.telephone || '',
          adresse_fiscale: data.adresse_fiscale || '',
          numero_avis_taxe: data.numero_avis_taxe || '',
        });
      }
    } catch (error) {
      console.error('Error loading owner details:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: OwnerDetailsFormData) => {
    setSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("Vous devez être connecté pour continuer");
      }

      const ownerData = {
        user_id: user.id,
        dossier_id: dossierId,
        civilite: data.civilite,
        nom: data.nom,
        prenom: data.prenom,
        numero_fiscal: data.numero_fiscal,
        date_naissance: data.date_naissance,
        annee_acquisition: data.annee_acquisition,
        statut_propriete: data.statut_propriete,
        telephone: data.telephone,
        adresse_fiscale: data.adresse_fiscale || null,
        numero_avis_taxe: data.numero_avis_taxe || null,
      };

      if (existingOwnerDetails) {
        const { error } = await supabase
          .from('owner_details')
          .update(ownerData)
          .eq('id', existingOwnerDetails.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('owner_details')
          .insert(ownerData);

        if (error) throw error;
      }

      // Update dossier status to track progress
      await supabase
        .from('dossiers_taxe_fonciere')
        .update({ status: 'owner_info_completed' })
        .eq('id', dossierId);

      toast({
        title: "Informations enregistrées",
        description: "Vos informations ont été sauvegardées"
      });

      onNext();
    } catch (error: any) {
      console.error('Error saving owner details:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible d'enregistrer vos informations"
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-6 h-6" />
          Informations du propriétaire
        </CardTitle>
        <CardDescription>
          Ces informations sont nécessaires pour déposer la réclamation en votre nom
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Civilité */}
            <FormField
              control={form.control}
              name="civilite"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Civilité</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez votre civilité" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="M">Monsieur</SelectItem>
                      <SelectItem value="Mme">Madame</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Nom */}
            <FormField
              control={form.control}
              name="nom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Votre nom de famille" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Prénom */}
            <FormField
              control={form.control}
              name="prenom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prénom</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Votre prénom" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date de naissance */}
            <FormField
              control={form.control}
              name="date_naissance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date de naissance</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Année d'acquisition */}
            <FormField
              control={form.control}
              name="annee_acquisition"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Année d'acquisition du bien</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p className="font-semibold mb-1">Année d'acquisition</p>
                          <p className="text-sm">L'année où vous êtes devenu propriétaire du bien (achat, héritage, donation). Cette information permet de calculer les années de réclamation possibles.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder={`Ex: ${currentYear - 5}`}
                      min={1900}
                      max={currentYear}
                      {...field}
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormDescription>
                    Depuis quand êtes-vous propriétaire de ce bien ?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Numéro fiscal - Section mise en valeur */}
            <FormField
              control={form.control}
              name="numero_fiscal"
              render={({ field }) => (
                <FormItem className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-2">
                    <FormLabel className="text-base font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-primary" />
                      Numéro fiscal (obligatoire)
                    </FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p className="font-semibold mb-1">Numéro fiscal (SPI)</p>
                          <p className="text-sm">
                            Ce numéro à 13 chiffres figure en haut à gauche de votre avis 
                            d'imposition (taxe foncière ou impôt sur le revenu). 
                            Il est indispensable pour que l'administration puisse 
                            traiter votre réclamation.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <FormControl>
                    <Input 
                      placeholder="Exemple : 0123456789012" 
                      maxLength={13}
                      className="font-mono text-lg tracking-wider"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription className="flex items-start gap-2 text-sm">
                    <FileText className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Où le trouver ?</strong> En haut à gauche de votre avis 
                      d'imposition (taxe foncière ou revenu), sous la mention 
                      "Numéro fiscal" ou "SPI".
                    </span>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Numéro de l'avis de taxe foncière */}
            <FormField
              control={form.control}
              name="numero_avis_taxe"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>
                      N° de l'avis de taxe foncière
                      <span className="text-muted-foreground font-normal text-xs ml-2">(optionnel)</span>
                    </FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p className="font-semibold mb-1">Numéro de l'avis</p>
                          <p className="text-sm">
                            Référence de votre avis d'imposition de taxe foncière,
                            distincte du numéro fiscal. Elle figure en haut de votre
                            avis, souvent sous la mention "N° de l'avis" ou "Référence".
                            Permet au SIP d'identifier directement votre dossier.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <FormControl>
                    <Input
                      placeholder="Ex : 1234 5678 90123"
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormDescription>
                    Accélère le traitement par le SIP. Consultez votre dernier avis de taxe foncière.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Téléphone */}
            <FormField
              control={form.control}
              name="telephone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Téléphone</FormLabel>
                  <FormControl>
                    <Input 
                      type="tel" 
                      placeholder="06 12 34 56 78"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Pour vous contacter en cas de besoin
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Statut de propriété */}
            <FormField
              control={form.control}
              name="statut_propriete"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Statut de propriété</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p className="font-semibold mb-1">Statut de propriété</p>
                          <p className="text-sm">Indiquez comment vous êtes propriétaire du bien : seul, en indivision (plusieurs propriétaires), via une SCI, ou en tant qu'usufruitier (droit d'usage sans être plein propriétaire).</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez votre statut" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {statutProprietaireOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Adresse fiscale */}
            <FormField
              control={form.control}
              name="adresse_fiscale"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Adresse fiscale (optionnel)</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p className="font-semibold mb-1">Adresse fiscale</p>
                          <p className="text-sm">Si votre adresse fiscale est différente de l'adresse du bien concerné, indiquez-la ici. C'est l'adresse où vous recevez vos avis d'imposition.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <FormControl>
                    <Textarea 
                      placeholder="Si différente de l'adresse du bien"
                      rows={2}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Navigation buttons */}
            <div className="flex gap-4 pt-4">
              <Button type="button" variant="outline" onClick={onPrevious} className="flex-1">
                Précédent
              </Button>
              <Button type="submit" className="flex-1" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  "Continuer"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
