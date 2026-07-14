import { z } from 'zod';

/**
 * Schéma de validation email centralisé avec Zod
 * Validation stricte du format email avec messages d'erreur en français
 */

// Regex stricte pour validation email
// Vérifie: local@domain.tld avec TLD de min 2 caractères
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

// Liste des TLDs communs pour validation (non exhaustive mais couvre 99% des cas)
const COMMON_TLDS = [
  'com', 'fr', 'net', 'org', 'eu', 'io', 'co', 'info', 'biz', 'edu', 'gov',
  'be', 'ch', 'de', 'es', 'it', 'nl', 'uk', 'ca', 'us', 'au', 'jp', 'ru',
  'online', 'site', 'app', 'dev', 'tech', 'shop', 'store', 'xyz', 'me'
];

/**
 * Schéma Zod pour validation d'email
 * Inclut:
 * - Vérification de présence
 * - Format email valide
 * - Limite de longueur (254 caractères max selon RFC 5321)
 * - Vérification du TLD
 */
export const emailSchema = z
  .string({
    required_error: "L'adresse email est obligatoire",
    invalid_type_error: "L'adresse email doit être une chaîne de caractères",
  })
  .trim()
  .min(1, "L'adresse email est obligatoire")
  .max(254, "L'adresse email ne doit pas dépasser 254 caractères")
  .email("Format d'email invalide")
  .refine(
    (email) => EMAIL_REGEX.test(email),
    "Format d'email invalide. Vérifiez l'adresse saisie."
  )
  .refine(
    (email) => {
      const parts = email.split('@');
      if (parts.length !== 2) return false;
      const domain = parts[1];
      const tld = domain.split('.').pop()?.toLowerCase();
      return tld && tld.length >= 2;
    },
    "L'email doit contenir un domaine valide (ex: .com, .fr)"
  );

/**
 * Schéma email optionnel (pour les champs non obligatoires)
 */
export const optionalEmailSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (email) => {
      if (!email || email === '') return true;
      return emailSchema.safeParse(email).success;
    },
    "Format d'email invalide"
  );

/**
 * Type dérivé du schéma email
 */
export type ValidEmail = z.infer<typeof emailSchema>;

/**
 * Résultat de la validation email
 */
export interface EmailValidationResult {
  isValid: boolean;
  error?: string;
  suggestions?: string[];
}

/**
 * Valide un email et retourne le résultat avec suggestions
 * @param email - L'adresse email à valider
 * @returns Résultat de validation avec erreur éventuelle et suggestions
 */
export const validateEmail = (email: string): EmailValidationResult => {
  // Trim l'email
  const trimmedEmail = email.trim();
  
  // Vérifier si vide
  if (!trimmedEmail) {
    return {
      isValid: false,
      error: "L'adresse email est obligatoire"
    };
  }
  
  // Valider avec le schéma Zod
  const result = emailSchema.safeParse(trimmedEmail);
  
  if (result.success) {
    return { isValid: true };
  }
  
  // Récupérer le premier message d'erreur
  const error = result.error.errors[0]?.message || "Format d'email invalide";
  
  // Générer des suggestions si possible
  const suggestions: string[] = [];
  
  // Vérifier les erreurs courantes
  if (!trimmedEmail.includes('@')) {
    suggestions.push("L'email doit contenir un '@'");
  } else {
    const [local, domain] = trimmedEmail.split('@');
    
    if (!domain) {
      suggestions.push("Ajoutez un domaine après le '@'");
    } else if (!domain.includes('.')) {
      suggestions.push("Le domaine doit contenir une extension (ex: .fr, .com)");
    } else {
      // Vérifier les fautes de frappe courantes dans les domaines
      const commonDomainTypos: Record<string, string> = {
        'gmial.com': 'gmail.com',
        'gmal.com': 'gmail.com',
        'gamil.com': 'gmail.com',
        'gmail.fr': 'gmail.com',
        'hotmal.com': 'hotmail.com',
        'hotmail.fr': 'hotmail.com',
        'outlok.com': 'outlook.com',
        'outllok.com': 'outlook.com',
        'yaho.fr': 'yahoo.fr',
        'yahooo.fr': 'yahoo.fr',
      };
      
      const lowerDomain = domain.toLowerCase();
      if (commonDomainTypos[lowerDomain]) {
        suggestions.push(`Vouliez-vous dire ${local}@${commonDomainTypos[lowerDomain]} ?`);
      }
    }
  }
  
  return {
    isValid: false,
    error,
    suggestions: suggestions.length > 0 ? suggestions : undefined
  };
};

/**
 * Vérifie si un email est potentiellement temporaire/jetable
 * (Liste non exhaustive des domaines les plus connus)
 */
const DISPOSABLE_DOMAINS = [
  'tempmail.com', 'guerrillamail.com', 'mailinator.com', 'yopmail.com',
  '10minutemail.com', 'throwaway.email', 'fakeinbox.com', 'trashmail.com'
];

export const isDisposableEmail = (email: string): boolean => {
  const domain = email.split('@')[1]?.toLowerCase();
  return domain ? DISPOSABLE_DOMAINS.includes(domain) : false;
};

const CONSONANTS_RE = /[bcdfghjklmnpqrstvwxyz]{5}/i;

/**
 * Validation stricte pour formulaires critiques (inscription, paiement)
 * Inclut vérification des emails jetables, longueur locale et séquences suspectes
 */
export const strictEmailSchema = emailSchema
  .refine(
    (email) => !isDisposableEmail(email),
    "Les adresses email temporaires ne sont pas acceptées"
  )
  .refine(
    (email) => (email.split('@')[0]?.length ?? 0) >= 4,
    "L'adresse email semble invalide"
  )
  .refine(
    (email) => !CONSONANTS_RE.test(email.split('@')[0] ?? ''),
    "L'adresse email semble invalide"
  );
