import { supabase } from "@/integrations/supabase/client";

export interface ReclamationStatus {
  id: string;
  reference_interne: string;
  statut: string;
  mode_envoi: string | null;
  date_envoi: string | null;
  email_destinataire: string | null;
  montant_degrevement: number | null;
  commission_calculee: number | null;
  commission_payee: boolean;
}

export interface GenerateMandateParams {
  dossierId: string;
  ownerInfo: {
    civilite: string;
    nom: string;
    prenom: string;
    adresse: string;
    code_postal: string;
    ville: string;
    email: string;
    telephone?: string;
  };
  propertyInfo: {
    adresse: string;
    references_cadastrales: string;
    annee_imposition: number;
  };
}

/**
 * Génère le mandat de représentation PDF
 */
export const generateMandate = async (params: GenerateMandateParams): Promise<{
  success: boolean;
  mandatePath?: string;
  reference?: string;
  error?: string;
}> => {
  try {
    // Récupérer l'IP du client
    let ipAddress = 'Non disponible';
    try {
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const ipData = await ipResponse.json();
      ipAddress = ipData.ip;
    } catch (e) {
      console.warn("Could not fetch IP address");
    }

    const { data, error } = await supabase.functions.invoke('generate-mandate-pdf', {
      body: {
        ...params,
        ipAddress
      }
    });

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error("Error generating mandate:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Génère la lettre de réclamation PDF
 */
export const generateReclamation = async (dossierId: string): Promise<{
  success: boolean;
  reclamationPath?: string;
  reference?: string;
  summary?: {
    taxeActuelle: number;
    taxeEstimee: number;
    ecart: number;
    pourcentageEcart: string;
  };
  error?: string;
}> => {
  try {
    const { data, error } = await supabase.functions.invoke('generate-reclamation-pdf', {
      body: { dossierId }
    });

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error("Error generating reclamation:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Envoie la réclamation par email
 */
export const sendReclamation = async (dossierId: string): Promise<{
  success: boolean;
  emailId?: string;
  destinataire?: string;
  reference?: string;
  warning?: string;
  already_sent?: boolean;
  error?: string;
}> => {
  try {
    const { data, error } = await supabase.functions.invoke('send-reclamation-email', {
      body: { dossierId }
    });

    if (error) {
      // Handle 409 "already sent" as a success with warning
      try {
        // FunctionsHttpError stores the response in error.context
        const responseBody = error.context && typeof error.context.json === 'function'
          ? await error.context.json()
          : JSON.parse(error.message || '{}');
        
        if (responseBody.already_sent) {
          return {
            success: true,
            already_sent: true,
            reference: responseBody.reference,
            warning: `Réclamation déjà envoyée le ${new Date(responseBody.date_envoi).toLocaleDateString('fr-FR')}`
          };
        }
      } catch {
        // Not parseable, fall through
      }
      throw error;
    }
    return data;
  } catch (error: any) {
    console.error("Error sending reclamation:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Récupère le statut d'une réclamation
 */
export const getReclamationStatus = async (dossierId: string): Promise<ReclamationStatus | null> => {
  try {
    const { data, error } = await supabase
      .from('reclamations')
      .select('id, reference_interne, statut, mode_envoi, date_envoi, email_destinataire, montant_degrevement, commission_calculee, commission_payee')
      .eq('dossier_id', dossierId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw error;
    }

    return data as ReclamationStatus;
  } catch (error) {
    console.error("Error fetching reclamation status:", error);
    return null;
  }
};

/**
 * Récupère le centre des impôts pour un département
 */
export const getCentreImpots = async (codePostal: string): Promise<{
  centre: any | null;
  message?: string;
}> => {
  try {
    const { data, error } = await supabase.functions.invoke('get-centre-impots', {
      body: { codePostal }
    });

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error("Error fetching centre impots:", error);
    return { centre: null, message: error.message };
  }
};

/**
 * Génère l'aperçu de l'email de réclamation pour la revue admin
 */
export const previewReclamationEmail = async (dossierId: string): Promise<{
  success: boolean;
  preview?: {
    from: string;
    to: string;
    cc: string;
    subject: string;
    htmlBody: string;
    yearsRequested: number[];
    anneeAcquisition: number | null;
    yearsOwned: number;
    attachments: { filename: string; path: string }[];
    centreImpots: {
      nom: string;
      adresse: string;
      departement: string;
    } | null;
    error?: string;
  };
  error?: string;
}> => {
  try {
    console.log('[previewReclamationEmail] Calling preview-reclamation-email for:', dossierId);
    
    const { data, error } = await supabase.functions.invoke('preview-reclamation-email', {
      body: { dossierId }
    });

    if (error) {
      console.error('[previewReclamationEmail] Function error:', error);
      throw error;
    }

    if (!data) {
      console.error('[previewReclamationEmail] No data returned');
      throw new Error('Aucune donnée retournée par le serveur');
    }

    console.log('[previewReclamationEmail] Success, data keys:', Object.keys(data));
    return { success: true, preview: data };
  } catch (error: any) {
    console.error("[previewReclamationEmail] Error:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Génère un package de réclamation complet
 * @param dossierId - ID du dossier
 * @param force - Si true, régénère même si un package existe déjà
 */
export const generateCompletePackage = async (dossierId: string, force: boolean = false): Promise<{
  success: boolean;
  reference?: string;
  documentPath?: string;
  summary?: {
    taxeActuelle: number;
    taxeEstimee: number;
    ecartEstime: number;
    pourcentageEcart: string;
    argumentsCount: number;
    photosCount: number;
  };
  arguments?: string[];
  error?: string;
}> => {
  try {
    const { data, error } = await supabase.functions.invoke('generate-complete-dossier', {
      body: { dossierId, force }
    });

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error("Error generating complete package:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Workflow complet : génère mandat + réclamation + envoie
 */
export const processFullReclamation = async (
  dossierId: string,
  ownerInfo: GenerateMandateParams['ownerInfo'],
  propertyInfo: GenerateMandateParams['propertyInfo']
): Promise<{
  success: boolean;
  steps: {
    mandate: boolean;
    reclamation: boolean;
    sent: boolean;
  };
  reference?: string;
  error?: string;
}> => {
  const steps = {
    mandate: false,
    reclamation: false,
    sent: false
  };

  try {
    // Étape 1: Générer le mandat
    const mandateResult = await generateMandate({
      dossierId,
      ownerInfo,
      propertyInfo
    });

    if (!mandateResult.success) {
      return { 
        success: false, 
        steps, 
        error: `Erreur mandat: ${mandateResult.error}` 
      };
    }
    steps.mandate = true;

    // Étape 2: Générer la réclamation
    const reclamationResult = await generateReclamation(dossierId);

    if (!reclamationResult.success) {
      return { 
        success: false, 
        steps, 
        error: `Erreur réclamation: ${reclamationResult.error}` 
      };
    }
    steps.reclamation = true;

    // Étape 3: Envoyer la réclamation
    const sendResult = await sendReclamation(dossierId);

    if (!sendResult.success && !sendResult.warning) {
      return { 
        success: false, 
        steps, 
        error: `Erreur envoi: ${sendResult.error}` 
      };
    }
    steps.sent = sendResult.success || false;

    return {
      success: true,
      steps,
      reference: reclamationResult.reference
    };

  } catch (error: any) {
    return {
      success: false,
      steps,
      error: error.message
    };
  }
};
