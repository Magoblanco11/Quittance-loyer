import { z } from 'zod';

const currentYear = new Date().getFullYear();

const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;

// Fonction de détection des patterns répétitifs (ex: 1111111111111)
function isRepeatedDigits(value: string): boolean {
  return /^(\d)\1{12}$/.test(value);
}

// Fonction de détection des séquences simples (ex: 1234567890123)
function isSequentialDigits(value: string): boolean {
  const ascending = '01234567890123456789012345678901234567890';
  const descending = '98765432109876543210987654321098765432109';
  return ascending.includes(value) || descending.includes(value);
}

// Fonction de vérification de diversité des chiffres (au moins 3 chiffres différents)
function hasMinimumDigitDiversity(value: string, minDifferent: number = 3): boolean {
  const uniqueDigits = new Set(value.split('')).size;
  return uniqueDigits >= minDifferent;
}

export const ownerDetailsSchema = z.object({
  civilite: z.enum(['M', 'Mme'], { 
    required_error: "La civilité est obligatoire" 
  }),
  nom: z.string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom ne peut pas dépasser 50 caractères")
    .regex(nameRegex, "Le nom ne doit contenir que des lettres, espaces, tirets ou apostrophes"),
  prenom: z.string()
    .min(2, "Le prénom doit contenir au moins 2 caractères")
    .max(50, "Le prénom ne peut pas dépasser 50 caractères")
    .regex(nameRegex, "Le prénom ne doit contenir que des lettres, espaces, tirets ou apostrophes"),
  numero_fiscal: z.string()
    .min(1, "Le numéro fiscal est obligatoire")
    .length(13, "Le numéro fiscal doit contenir exactement 13 chiffres")
    .regex(/^\d{13}$/, "Le numéro fiscal ne doit contenir que des chiffres")
    .refine(
      (val) => !isRepeatedDigits(val),
      "Le numéro fiscal ne peut pas être composé du même chiffre répété"
    )
    .refine(
      (val) => !isSequentialDigits(val),
      "Le numéro fiscal ne peut pas être une séquence simple de chiffres"
    )
    .refine(
      (val) => hasMinimumDigitDiversity(val, 3),
      "Le numéro fiscal semble invalide. Veuillez vérifier votre avis d'imposition"
    )
    .refine(
      (val) => !val.startsWith('00'),
      "Le numéro fiscal ne peut pas commencer par 00"
    ),
  date_naissance: z.string()
    .min(1, "La date de naissance est obligatoire")
    .refine((date) => {
      const birthDate = new Date(date);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const dayDiff = today.getDate() - birthDate.getDate();
      const actualAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;
      return actualAge >= 18;
    }, "Vous devez être majeur (18 ans minimum)"),
  annee_acquisition: z.number({
    required_error: "L'année d'acquisition est obligatoire",
    invalid_type_error: "Veuillez entrer une année valide"
  })
    .int("L'année doit être un nombre entier")
    .min(1900, "L'année d'acquisition ne peut pas être antérieure à 1900")
    .max(currentYear, `L'année d'acquisition ne peut pas être supérieure à ${currentYear}`),
  statut_propriete: z.enum(['unique', 'indivision', 'sci', 'usufruit'], {
    required_error: "Le statut de propriété est obligatoire"
  }),
  // Point 9: Téléphone optionnel
  telephone: z.string()
    .optional()
    .refine((val) => {
      if (!val || val.trim() === '') return true;
      return /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/.test(val);
    }, "Numéro de téléphone français invalide"),
  adresse_fiscale: z.string().optional(),
  numero_avis_taxe: z.string().optional().nullable(),
});

export type OwnerDetailsFormData = z.infer<typeof ownerDetailsSchema>;

export const statutProprietaireOptions = [
  { value: 'unique', label: 'Propriétaire unique' },
  { value: 'indivision', label: 'Indivision' },
  { value: 'sci', label: 'SCI (Société Civile Immobilière)' },
  { value: 'usufruit', label: 'Usufruitier' },
];
