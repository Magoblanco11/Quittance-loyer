import { z } from 'zod';

/**
 * Schéma de validation Zod pour les champs obligatoires du formulaire VLC 1970
 * Basé sur l'Article 324 O, Annexe III du CGI
 */

// Étape 1: Adresse
export const addressSchema = z.object({
  address: z.string().min(1, "L'adresse est obligatoire"),
  postalCode: z.string().length(5, "Le code postal doit contenir 5 chiffres"),
  city: z.string().min(1, "La ville est obligatoire"),
  propertyType: z.enum(['maison', 'appartement'], {
    required_error: "Le type de bien est obligatoire",
  }),
});

// Étape 2: Surfaces
export const surfacesSchema = z.object({
  surface_principale: z.string()
    .min(1, "La surface principale est obligatoire")
    .refine((val) => parseFloat(val) > 0, "La surface principale doit être supérieure à 0"),
});

// Étape 3: Confort - tous les champs doivent être renseignés (0 est valide)
export const confortSchema = z.object({
  baignoires: z.string().min(1, "Indiquez le nombre de baignoires (0 si aucune)"),
  douches: z.string().min(1, "Indiquez le nombre de douches (0 si aucune)"),
  lavabos: z.string().min(1, "Indiquez le nombre de lavabos (0 si aucun)"),
  wc: z.string().min(1, "Indiquez le nombre de WC (0 si aucun)"),
  pieces_chauffees: z.string().min(1, "Indiquez le nombre de pièces chauffées (0 si aucune)"),
});

// Étape 4: Caractéristiques
export const caracteristiquesSchema = z.object({
  etat_entretien: z.enum(['excellent', 'bon', 'assez_bon', 'passable', 'mediocre'], {
    required_error: "L'état d'entretien est obligatoire",
  }),
  situation_generale: z.enum(['tres_bonne', 'bonne', 'normale', 'mediocre', 'mauvaise'], {
    required_error: "La situation générale est obligatoire",
  }),
  situation_particuliere: z.enum(['tres_favorable', 'favorable', 'normale', 'defavorable', 'tres_defavorable'], {
    required_error: "La situation particulière est obligatoire",
  }),
});

// Schéma complet pour validation avant calcul
export const vlcCompleteSchema = z.object({
  // Adresse
  address: z.string().min(1),
  postalCode: z.string().length(5),
  city: z.string().min(1),
  propertyType: z.enum(['maison', 'appartement']),
  
  // Surfaces
  surface_principale: z.string().refine((val) => parseFloat(val) > 0),
  
  // Confort
  baignoires: z.string().min(1),
  douches: z.string().min(1),
  lavabos: z.string().min(1),
  wc: z.string().min(1),
  pieces_chauffees: z.string().min(1),
  
  // Caractéristiques
  etat_entretien: z.string().min(1),
  situation_generale: z.string().min(1),
  situation_particuliere: z.string().min(1),
});

// Types dérivés des schémas
export type AddressData = z.infer<typeof addressSchema>;
export type SurfacesData = z.infer<typeof surfacesSchema>;
export type ConfortData = z.infer<typeof confortSchema>;
export type CaracteristiquesData = z.infer<typeof caracteristiquesSchema>;
export type VLCCompleteData = z.infer<typeof vlcCompleteSchema>;

// Fonctions de validation par étape
export const validateStep = (step: number, data: Record<string, unknown>) => {
  switch (step) {
    case 1:
      return addressSchema.safeParse(data);
    case 2:
      return surfacesSchema.safeParse(data);
    case 3:
      return confortSchema.safeParse(data);
    case 4:
      return caracteristiquesSchema.safeParse(data);
    default:
      return { success: true, data };
  }
};

// Fonction pour obtenir les erreurs formatées
export const getValidationErrors = (result: z.SafeParseReturnType<unknown, unknown>): string[] => {
  if (result.success) return [];
  return result.error.errors.map(err => err.message);
};

// Champs obligatoires par étape (pour affichage UI)
export const REQUIRED_FIELDS_BY_STEP = {
  1: ['address', 'postalCode', 'city', 'propertyType'],
  2: ['surface_principale'],
  3: ['baignoires', 'douches', 'lavabos', 'wc', 'pieces_chauffees'],
  4: ['etat_entretien', 'situation_generale', 'situation_particuliere'],
} as const;

// Labels des champs pour messages d'erreur
export const FIELD_LABELS: Record<string, string> = {
  address: 'Adresse',
  postalCode: 'Code postal',
  city: 'Ville',
  propertyType: 'Type de bien',
  surface_principale: 'Surface principale',
  baignoires: 'Baignoires',
  douches: 'Douches',
  lavabos: 'Lavabos',
  wc: 'WC',
  pieces_chauffees: 'Pièces chauffées',
  etat_entretien: "État d'entretien",
  situation_generale: 'Situation générale',
  situation_particuliere: 'Situation particulière',
};
