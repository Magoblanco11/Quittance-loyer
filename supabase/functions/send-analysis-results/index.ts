import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import { Resend } from "npm:resend@4.1.2";

const SITE_NAME = "MaTaxeFoncière.fr";
const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";
const SITE_URL = "https://www.ma-taxe-fonciere.fr";
const LOGO_URL = `${SITE_URL}/logo.png`;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AnalysisResultsRequest {
  dossierId: string;
}

// Regex de validation email côté serveur
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Vérification de l'identité de l'appelant
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { dossierId }: AnalysisResultsRequest = await req.json();

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Appel interne (ex: verify-email) vs appel utilisateur frontend
    const isInternalCall = authHeader === `Bearer ${supabaseServiceKey}`;
    let userId: string | null = null;

    if (!isInternalCall) {
      const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: authHeader } }
      });
      const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
      if (authError || !user) {
        return new Response(
          JSON.stringify({ error: "Unauthorized" }),
          { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
      userId = user.id;
    }

    // Get dossier data (colonnes nécessaires uniquement)
    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, user_id, email, current_tax_amount, property_type, annexe_surfaces')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) {
      console.error("❌ Error fetching dossier");
      throw new Error("Dossier not found");
    }

    // Vérifier ownership uniquement pour les appels frontend
    if (!isInternalCall && dossier.user_id !== userId) {
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!dossier.annexe_surfaces?.rvl_result) {
      console.error("❌ No RVL result found for dossier");
      throw new Error("No RVL result available");
    }
    
    // Valider l'email du dossier
    if (!dossier.email || !EMAIL_REGEX.test(dossier.email)) {
      console.error("❌ Invalid email in dossier:", dossier.email);
      throw new Error("Email du dossier invalide");
    }

    const rvlResult = dossier.annexe_surfaces.rvl_result;
    const currentTax = dossier.current_tax_amount;
    const estimatedTax = rvlResult.taxe_fonciere_estimee;
    const difference = currentTax - estimatedTax;
    const differencePercent = ((difference / currentTax) * 100).toFixed(1);
    const isPotentialOverpayment = difference > 0;
    const isApartment = dossier.property_type === 'apartment' || dossier.property_type === 'appartement';
    const showNeighborBlock = isPotentialOverpayment && isApartment && difference > 150;

    // Create contestation URL
    const contestationUrl = `${SITE_URL}/contestation/${dossierId}`;

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }
    const resend = new Resend(resendApiKey);

    const subject = isPotentialOverpayment 
      ? `🎯 Résultat: Économie potentielle de ${difference.toFixed(2)} € sur votre taxe foncière`
      : "✅ Résultat: Votre taxe foncière est cohérente";

    const html = `
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: hsl(216, 13%, 15%); max-width: 560px; margin: 0 auto; padding: 40px 20px; background-color: #ffffff;">
    
    <img src="${LOGO_URL}" alt="${SITE_NAME}" width="48" height="48" style="display: block; margin: 0 auto 24px;" />
    
    <h1 style="color: hsl(216, 13%, 15%); font-size: 24px; font-weight: 700; text-align: center; margin: 0 0 8px;">
      Analyse de votre Taxe Foncière
    </h1>
    <p style="color: hsl(216, 9%, 45%); font-size: 16px; text-align: center; margin: 0 0 32px; line-height: 1.5;">
      Comparaison selon la méthode RVL (Valeur Locative Révisée)
    </p>

    <!-- Taxe actuelle -->
    <div style="background: hsl(216, 50%, 97%); border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 12px;">
      <p style="margin: 0 0 8px; color: hsl(216, 9%, 45%); font-size: 14px;">Taxe actuelle</p>
      <p style="margin: 0; font-size: 24px; font-weight: 700; color: hsl(216, 13%, 15%);">
        ${currentTax.toFixed(2)} €
      </p>
    </div>

    <!-- Taxe estimée -->
    <div style="background: hsl(216, 50%, 97%); border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 12px;">
      <p style="margin: 0 0 8px; color: hsl(216, 9%, 45%); font-size: 14px;">Taxe estimée (RVL)</p>
      <p style="margin: 0; font-size: 24px; font-weight: 700; color: hsl(220, 91%, 42%);">
        ${estimatedTax.toFixed(2)} €
      </p>
    </div>

    <!-- Différence -->
    <div style="background: ${isPotentialOverpayment ? '#FFF4ED' : '#F0FDF4'}; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
      <p style="margin: 0 0 8px; color: hsl(216, 9%, 45%); font-size: 14px;">
        ${isPotentialOverpayment ? 'Surpraiement potentiel' : 'Taxe cohérente'}
      </p>
      <p style="margin: 0; font-size: 24px; font-weight: 700; color: ${isPotentialOverpayment ? '#EA580C' : '#16A34A'};">
        ${isPotentialOverpayment ? '+' : ''}${difference.toFixed(2)} €
      </p>
      <div style="margin-top: 8px; display: inline-block; padding: 4px 12px; background: ${isPotentialOverpayment ? '#EA580C' : '#16A34A'}; color: white; border-radius: 12px; font-size: 14px; font-weight: 600;">
        ${isPotentialOverpayment ? '+' : ''}${differencePercent}%
      </div>
    </div>

    ${isPotentialOverpayment ? `
    <!-- Alert -->
    <div style="background: #FFF4ED; border: 2px solid #FDBA74; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <h3 style="margin: 0 0 10px; color: #9A3412; font-size: 18px; font-weight: 600;">
        Économie potentielle détectée
      </h3>
      <p style="margin: 0; color: #9A3412; font-size: 15px; line-height: 1.6;">
        Selon le calcul RVL officiel, votre taxe foncière pourrait être surévaluée de <strong>${difference.toFixed(2)} €/an</strong>.
        Une contestation auprès de l'administration fiscale pourrait vous permettre de récupérer cette somme.
      </p>
    </div>

    <!-- CTA -->
    <a href="${contestationUrl}"
       style="display: block; background-color: hsl(220, 91%, 42%); color: #ffffff; border-radius: 12px; font-size: 16px; font-weight: 600; text-decoration: none; text-align: center; padding: 14px 24px; margin-bottom: 8px;">
      Contester ma taxe foncière
    </a>
    <p style="margin: 0 0 24px; font-size: 12px; color: hsl(216, 9%, 45%); text-align: center;">
      0 € si on ne gagne pas · 30% du gain uniquement en cas de succès · Annulable 14 jours
    </p>

    <!-- Note données imprécises -->
    <div style="background: #EFF6FF; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
      <p style="margin: 0; color: #1E40AF; font-size: 14px; line-height: 1.6;">
        💡 <strong>Vos données n'étaient pas exactes ?</strong> Pas de problème — refaîtes une analyse quand vous aurez toutes les bonnes données.
      </p>
      <div style="margin-top: 12px; text-align: center;">
        <a href="${SITE_URL}" style="display: inline-block; background-color: #DBEAFE; color: #1E40AF; border-radius: 8px; font-size: 14px; font-weight: 600; text-decoration: none; padding: 10px 20px;">
          Refaire mon analyse avec mes vrais chiffres
        </a>
      </div>
    </div>

    ${showNeighborBlock ? `
    <!-- Voisins de l'immeuble -->
    <div style="background: #F0FDF4; border: 1px solid #86EFAC; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <h3 style="margin: 0 0 10px; color: #166534; font-size: 16px; font-weight: 600;">
        🏢 Vous vivez en appartement ?
      </h3>
      <p style="margin: 0 0 12px; color: #166534; font-size: 14px; line-height: 1.6;">
        Si votre taxe foncière est surévaluée, il y a de bonnes chances que vos voisins de l'immeuble soient dans la même situation — la valeur locative de 1970 s'applique à l'ensemble du bâtiment.
      </p>
      <p style="margin: 0 0 12px; color: #166534; font-size: 14px; line-height: 1.6;">
        <strong>Plusieurs dossiers du même immeuble renforcent le vôtre</strong> : l'administration fiscale est plus encline à reconnaître une erreur de valorisation lorsque plusieurs propriétaires la signalent en même temps.
      </p>
      <p style="margin: 0 0 16px; color: #166534; font-size: 14px; line-height: 1.6;">
        Si vous souhaitez en parler à un voisin propriétaire, vous pouvez simplement lui transmettre ce lien — l'analyse est gratuite et sans engagement :
      </p>
      <div style="text-align: center;">
        <a href="${SITE_URL}" style="display: inline-block; background-color: #16A34A; color: white; border-radius: 8px; font-size: 14px; font-weight: 600; text-decoration: none; padding: 10px 20px;">
          Partager ma-taxe-fonciere.fr à mes voisins
        </a>
      </div>
    </div>
    ` : ''}

    <!-- Next Steps -->
    <div style="background: hsl(216, 50%, 97%); border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <h3 style="margin: 0 0 15px; color: hsl(216, 13%, 15%); font-size: 16px; font-weight: 600;">
        Prochaines étapes :
      </h3>
      <div style="margin-bottom: 12px;">
        <span style="color: hsl(220, 91%, 42%); font-weight: 600; margin-right: 8px;">1.</span>
        <span style="color: hsl(216, 9%, 45%);">Cliquez sur le bouton ci-dessus pour accéder à votre dossier</span>
      </div>
      <div style="margin-bottom: 12px;">
        <span style="color: hsl(220, 91%, 42%); font-weight: 600; margin-right: 8px;">2.</span>
        <span style="color: hsl(216, 9%, 45%);">Signez la délégation de droits pour nous autoriser à agir en votre nom</span>
      </div>
      <div>
        <span style="color: hsl(220, 91%, 42%); font-weight: 600; margin-right: 8px;">3.</span>
        <span style="color: hsl(216, 9%, 45%);">Nous nous occupons de la contestation auprès de l'administration fiscale</span>
      </div>
    </div>
    ` : `
    <!-- No Overpayment -->
    <div style="background: #F0FDF4; border: 2px solid #86EFAC; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <h3 style="margin: 0 0 10px; color: #166534; font-size: 18px; font-weight: 600;">
        Votre taxe foncière est cohérente
      </h3>
      <p style="margin: 0; color: #166534; font-size: 15px; line-height: 1.6;">
        Selon notre analyse, votre taxe foncière correspond à la valeur locative calculée selon la méthode RVL officielle. 
        Aucune action n'est nécessaire.
      </p>
    </div>
    `}

    <hr style="border: none; border-top: 1px solid hsl(216, 50%, 90%); margin: 24px 0;" />

    <p style="margin: 0 0 10px; color: hsl(216, 9%, 45%); font-size: 14px; text-align: center;">
      Vos données sont sécurisées et confidentielles.
    </p>

    <hr style="border: none; border-top: 1px solid hsl(216, 50%, 90%); margin: 24px 0;" />
    
    <p style="color: hsl(216, 9%, 45%); font-size: 12px; text-align: center; margin: 0; line-height: 1.6;">
      Cet email a été envoyé à ${dossier.email}.<br>
      Nicolas Trochoux — ${SITE_NAME}<br>
      <a href="mailto:contact@ma-taxe-fonciere.fr" style="color: hsl(220, 91%, 42%);">contact@ma-taxe-fonciere.fr</a> · 
      <a href="${SITE_URL}" style="color: hsl(220, 91%, 42%);">www.ma-taxe-fonciere.fr</a><br>
      © ${new Date().getFullYear()} ${SITE_NAME} — Tous droits réservés.
    </p>

  </body>
</html>`;

    const { data: emailResult, error: resendError } = await resend.emails.send({
      to: dossier.email,
      bcc: 'nicolas.trochoux@gmail.com',
      subject,
      html,
      from: `${SITE_NAME} <${FROM_EMAIL}>`,
    });

    if (resendError) {
      console.error("❌ Resend API error:", JSON.stringify(resendError));
      throw new Error("Échec de l'envoi de l'email d'analyse");
    }

    console.log("✅ Analysis results email sent successfully, Resend ID:", emailResult?.id);

    return new Response(
      JSON.stringify({ success: true, message: "Email d'analyse envoyé" }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("❌ Error in send-analysis-results function:", error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue lors de l'envoi de l'email" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

Deno.serve(handler);
