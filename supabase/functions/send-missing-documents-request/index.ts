import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RequestPayload {
  packageId: string;
  dossierId: string;
  rejectionReason: string;
  missingDocuments: string[];
}

// Labels lisibles pour les documents
const DOC_LABELS: Record<string, string> = {
  'dpe': 'DPE (Diagnostic de Performance Énergétique)',
  'tax_notice': 'Avis de Taxe Foncière',
  'photos': 'Photos du bien (minimum 4 photos)',
  'identity': "Pièce d'identité",
  'title_deed': 'Acte de propriété',
  'renovation_invoices': 'Factures des travaux de rénovation',
  'rge_certificates': 'Attestations RGE des artisans',
  'other': 'Document complémentaire'
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Auth: require admin role
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const anonClient = createClient(
      supabaseUrl,
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErr } = await anonClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const { data: roleRow } = await supabase
      .from('user_roles').select('id').eq('user_id', userData.user.id).eq('role', 'admin').maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ success: false, error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { packageId, dossierId, rejectionReason, missingDocuments } = await req.json() as RequestPayload;

    if (!packageId || !dossierId) {
      throw new Error("packageId et dossierId sont requis");
    }

    console.log(`[send-missing-documents-request] Processing rejection for package ${packageId}`);


    // Récupérer les données du dossier
    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('email, address, city, postal_code')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) {
      throw new Error(`Dossier non trouvé: ${dossierError?.message}`);
    }

    // Récupérer les données du propriétaire
    const { data: owner } = await supabase
      .from('owner_details')
      .select('prenom, nom, civilite')
      .eq('dossier_id', dossierId)
      .single();

    // Récupérer le package pour obtenir la référence
    const { data: reclamationPackage } = await supabase
      .from('reclamation_packages')
      .select('reclamation_id')
      .eq('id', packageId)
      .single();

    let referenceInterne = `PKG-${packageId.substring(0, 8).toUpperCase()}`;
    
    if (reclamationPackage?.reclamation_id) {
      const { data: reclamation } = await supabase
        .from('reclamations')
        .select('reference_interne')
        .eq('id', reclamationPackage.reclamation_id)
        .single();
      
      if (reclamation?.reference_interne) {
        referenceInterne = reclamation.reference_interne;
      }
    }

    // Mettre à jour le package avec le statut de rejet
    const { error: updateError } = await supabase
      .from('reclamation_packages')
      .update({
        rejection_status: 'pending_documents',
        rejection_reason: rejectionReason,
        missing_documents: missingDocuments,
        rejected_at: new Date().toISOString(),
        ready_to_send: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', packageId);

    if (updateError) {
      throw new Error(`Erreur mise à jour package: ${updateError.message}`);
    }

    // Mettre à jour le statut du dossier
    await supabase
      .from('dossiers_taxe_fonciere')
      .update({
        status: 'pending_documents',
        updated_at: new Date().toISOString()
      })
      .eq('id', dossierId);

    console.log(`[send-missing-documents-request] Package ${packageId} updated to pending_documents`);

    // Préparer la liste des documents
    const docsList = missingDocuments
      .map(docId => DOC_LABELS[docId] || docId)
      .map(label => `  • ${label}`)
      .join('\n');

    const ownerName = owner 
      ? `${owner.civilite || ''} ${owner.prenom || ''} ${owner.nom || ''}`.trim() 
      : 'Madame, Monsieur';

    const propertyAddress = `${dossier.address}, ${dossier.postal_code} ${dossier.city}`;
    
    // URL vers l'espace client (page mes-reclamations)
    const uploadUrl = `https://www.ma-taxe-fonciere.fr/mes-reclamations?dossier=${dossierId}`;
    const SITE_URL = "https://www.ma-taxe-fonciere.fr";
    const LOGO_URL = `${SITE_URL}/logo.png`;

    // Envoyer l'email si Resend est configuré
    let emailSent = false;
    let emailError: string | null = null;
    if (resendApiKey) {
      const resend = new Resend(resendApiKey);

      const emailHtml = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: hsl(216, 13%, 15%); max-width: 560px; margin: 0 auto; padding: 40px 20px; background-color: #ffffff;">
  
  <img src="${LOGO_URL}" alt="MaTaxeFoncière.fr" width="48" height="48" style="display: block; margin: 0 auto 24px;" />
  
  <h1 style="color: hsl(216, 13%, 15%); font-size: 24px; font-weight: 700; text-align: center; margin: 0 0 8px;">
    Pièces complémentaires requises 📎
  </h1>
  <p style="color: hsl(216, 9%, 45%); font-size: 16px; text-align: center; margin: 0 0 32px; line-height: 1.5;">
    Votre dossier nécessite des documents supplémentaires pour être finalisé.
  </p>
  
  <p style="font-size: 16px; margin-bottom: 20px;">
    Bonjour ${ownerName},
  </p>
  
  <p>
    Nous avons examiné votre dossier de réclamation fiscale pour le bien situé :
  </p>
  
  <div style="background: hsl(216, 50%, 97%); padding: 15px; border-radius: 12px; border-left: 4px solid hsl(220, 91%, 42%); margin: 20px 0;">
    <strong style="color: hsl(220, 91%, 42%);">${propertyAddress}</strong><br>
    <span style="color: hsl(216, 9%, 45%); font-size: 14px;">Référence : ${referenceInterne}</span>
  </div>
  
  <div style="background: #FFF4ED; padding: 20px; border-radius: 12px; margin: 20px 0;">
    <p style="font-weight: bold; color: #9A3412; margin-top: 0;">Documents à fournir :</p>
    <div style="white-space: pre-line; color: hsl(216, 13%, 15%);">${docsList}</div>
    ${rejectionReason && !missingDocuments.length ? `<p style="margin-bottom: 0; margin-top: 15px; color: hsl(216, 9%, 45%);"><em>${rejectionReason}</em></p>` : ''}
  </div>
  
  <p>
    Merci de télécharger ces documents dans votre espace client :
  </p>
  
  <a href="${uploadUrl}" style="display: block; background-color: hsl(220, 91%, 42%); color: #ffffff; border-radius: 12px; font-size: 16px; font-weight: 600; text-decoration: none; text-align: center; padding: 14px 24px; margin: 24px 0;">
    Compléter mon dossier
  </a>
  
  <div style="background: #FEF2F2; padding: 15px; border-radius: 12px; margin: 20px 0;">
    <p style="margin: 0; color: #991B1B; font-size: 14px;">
      <strong>Important :</strong> Si vous ne complétez pas votre dossier sous 14 jours, celui-ci sera automatiquement annulé.
    </p>
  </div>
  
  <p style="color: hsl(216, 9%, 45%); font-size: 14px; margin-top: 30px;">
    Si vous avez des questions, n'hésitez pas à nous contacter.<br>
    Notre équipe reste à votre disposition.
  </p>
  
  <hr style="border: none; border-top: 1px solid hsl(216, 50%, 90%); margin: 24px 0;" />
  
  <p style="color: hsl(216, 9%, 45%); font-size: 12px; text-align: center; margin: 0; line-height: 1.6;">
    Nicolas Trochoux — MaTaxeFoncière.fr<br>
    <a href="mailto:contact@ma-taxe-fonciere.fr" style="color: hsl(220, 91%, 42%);">contact@ma-taxe-fonciere.fr</a> · 
    <a href="${SITE_URL}" style="color: hsl(220, 91%, 42%);">www.ma-taxe-fonciere.fr</a><br>
    © ${new Date().getFullYear()} MaTaxeFoncière.fr — Tous droits réservés.
  </p>
  
</body>
</html>`;

      const { error: sendError } = await resend.emails.send({
        from: 'MaTaxeFoncière <noreply@ma-taxe-fonciere.fr>',
        to: [dossier.email],
        subject: `[Action requise] Pièces manquantes pour votre dossier - ${referenceInterne}`,
        html: emailHtml,
      });

      if (sendError) {
        // Le package est déjà passé à pending_documents, mais le client n'a PAS été
        // notifié : on enregistre l'échec et on le remonte à l'appelant (admin UI)
        // pour permettre un renvoi manuel. Ne jamais prétendre "notification envoyée".
        emailError = sendError.message || 'Unknown Resend error';
        console.error('[send-missing-documents-request] Email error:', sendError);
        await supabase
          .from('reclamation_packages')
          .update({ send_error: emailError, updated_at: new Date().toISOString() })
          .eq('id', packageId);
      } else {
        emailSent = true;
        console.log(`[send-missing-documents-request] Email sent to ${dossier.email}`);
      }
    } else {
      emailError = 'RESEND_API_KEY not configured';
      console.log('[send-missing-documents-request] RESEND_API_KEY not configured, skipping email');
    }

    // Enregistrer dans l'historique
    await supabase
      .from('dossier_status_history')
      .insert({
        dossier_id: dossierId,
        from_status: 'mandate_signed',
        to_status: 'pending_documents',
        changed_by_type: 'admin',
        reason: rejectionReason,
        metadata: {
          package_id: packageId,
          missing_documents: missingDocuments,
          email_sent: emailSent
        }
      });

    return new Response(
      JSON.stringify({
        success: emailSent,
        message: emailSent
          ? 'Dossier rejeté et notification envoyée'
          : 'Dossier rejeté mais notification NON envoyée — renvoi manuel requis',
        emailSent,
        emailError
      }),
      {
        status: emailSent ? 200 : 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error: any) {
    console.error('[send-missing-documents-request] Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
