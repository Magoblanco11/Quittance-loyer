import { supabase } from "@/integrations/supabase/client";

export interface AdminAlertContext {
  formulaire: 'habitation' | 'professionnel';
  address: string;
  postal_code: string;
  city: string;
  code_insee?: string;
  taux_communal: number;
  taux_intercommunal: number;
  taux_teom: number;
  taux_gemapi: number;
  taux_tse: number;
  coefficient_actualisation?: number;
  taxe_fonciere_estimee: number;
  annee_fiscale: string;
  surface_principale?: number;
  user_id?: string;
  [key: string]: any;
}

/**
 * Envoie une alerte admin quand un calcul de taxe foncière donne 0€
 */
export async function sendZeroTaxAlert(context: AdminAlertContext): Promise<void> {
  try {
    const { error } = await supabase
      .from('admin_alerts' as any)
      .insert({
        alert_type: 'zero_tax_estimate',
        severity: 'critical',
        context,
      });

    if (error) {
      console.error('❌ Erreur insertion alerte admin:', error);
    } else {
      console.warn('🚨 Alerte admin envoyée: taxe foncière estimée = 0€');
    }
  } catch (err) {
    console.error('❌ Erreur envoi alerte admin:', err);
  }
}
