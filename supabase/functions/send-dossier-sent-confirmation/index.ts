import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@4.1.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";

const MANDATAIRE = {
  nom: "MaTaxeFoncière.fr",
  email: "reclamations@ma-taxe-fonciere.fr",
  siege: "71-73 avenue d'Italie, 75013 Paris",
};

interface SendConfirmationRequest {
  dossierId: string;
}

function calculateReclamationYears(taxYear: number, anneeAcquisition: number | null): number[] {
  if (!anneeAcquisition) return [taxYear, taxYear - 1];
  const yearsOwned = taxYear - anneeAcquisition + 1;
  const yearsToRequest = Math.min(Math.max(yearsOwned, 1), 4);
  return Array.from({ length: yearsToRequest }, (_, i) => taxYear - i);
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Auth: require admin role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const anonClient = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErr } = await anonClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const { data: roleRow } = await supabase
      .from("user_roles").select("id").eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) throw new Error("RESEND_API_KEY not configured");
    const resend = new Resend(resendApiKey);

    const body: SendConfirmationRequest = await req.json();
    const { dossierId } = body;
    if (!dossierId) {
      return new Response(JSON.stringify({ error: "dossierId requis" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Récupérer les infos du dossier
    const { data: dossier, error: dossierError } = await supabase
      .from("dossiers_taxe_fonciere")
      .select("id, email, address, postal_code, city, tax_year, current_tax_amount, annexe_surfaces, property_type")
      .eq("id", dossierId)
      .single();

    if (dossierError || !dossier) throw new Error(`Dossier introuvable: ${dossierId}`);
    if (!dossier.email) throw new Error("Pas d'email sur le dossier");

    // Récupérer owner_details
    const { data: owner } = await supabase
      .from("owner_details")
      .select("civilite, nom, prenom, annee_acquisition, numero_fiscal, numero_avis_taxe")
      .eq("dossier_id", dossierId)
      .single();

    // Récupérer la réclamation
    const { data: reclamation } = await supabase
      .from("reclamations")
      .select("reference_interne, date_envoi")
      .eq("dossier_id", dossierId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    // Récupérer les pièces jointes (mandat + photos/docs)
    const { data: docs } = await supabase
      .from("property_documents")
      .select("file_name, document_type")
      .eq("property_id", dossierId)
      .in("document_type", ["property_photo", "photo", "streetview", "satellite", "document_pdf"]);

    const photoCount = (docs || []).filter(d => ["property_photo", "photo", "streetview", "satellite"].includes(d.document_type)).length;
    const pdfDocs = (docs || []).filter(d => d.document_type === "document_pdf");
    const hasMandatPdf = true; // toujours joint

    // Données de calcul
    const annexeSurfaces = dossier.annexe_surfaces || {};
    const formData = annexeSurfaces.formData || {};
    const isRVL = dossier.property_type === "commercial" || dossier.property_type === "bureau"
      || (!annexeSurfaces.vlc_result && !!annexeSurfaces.rvl_result);
    const vlcResult = isRVL
      ? (annexeSurfaces.rvl_result || annexeSurfaces.vlc_result || {})
      : (annexeSurfaces.vlc_result || annexeSurfaces.rvl_result || {});

    const taxYear = formData.annee_imposition || dossier.tax_year || new Date().getFullYear();
    const reclamationYears = calculateReclamationYears(taxYear, owner?.annee_acquisition ?? null);
    const taxeActuelle = dossier.current_tax_amount || 0;
    const taxeEstimee = vlcResult.taxe_fonciere_estimee || vlcResult.tf_estimee || 0;
    const ecartAnnuel = taxeActuelle - taxeEstimee;
    const desgrevementTotal = ecartAnnuel * reclamationYears.length;

    // Surfaces clés
    const surfacePrincipale = formData.surface_principale || formData.living_area || null;
    const surfacePonderee = vlcResult.surface_ponderee_totale || null;
    const categorie = vlcResult.categorie?.numero || vlcResult.categorie || null;

    const reference = reclamation?.reference_interne || "—";
    const dateEnvoi = new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
    const adresse = `${dossier.address || ""}, ${dossier.postal_code || ""} ${dossier.city || ""}`.trim();

    const ownerGreeting = owner
      ? `${owner.civilite || ""} ${owner.prenom || ""} ${owner.nom || ""}`.trim()
      : "Madame, Monsieur";

    const yearsText = reclamationYears.join(", ");

    // Construction des lignes de données client
    const dataRows: string[] = [];
    if (surfacePrincipale) dataRows.push(`<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">Surface principale</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;">${Number(surfacePrincipale).toFixed(0)} m²</td></tr>`);
    if (surfacePonderee) dataRows.push(`<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">Surface pondérée (VLC 1970)</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;">${Number(surfacePonderee).toFixed(2)} m²</td></tr>`);
    if (categorie) dataRows.push(`<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">Catégorie cadastrale</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;">${categorie}</td></tr>`);
    if (owner?.annee_acquisition) dataRows.push(`<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">Année d'acquisition</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;">${owner.annee_acquisition}</td></tr>`);
    dataRows.push(`<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">Années réclamées</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;">${yearsText}</td></tr>`);
    if (owner?.numero_avis_taxe) dataRows.push(`<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">N° avis de taxe</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;">${owner.numero_avis_taxe}</td></tr>`);

    // Pièces jointes listées
    const attachmentItems: string[] = [];
    if (hasMandatPdf) attachmentItems.push("Mandat de représentation signé (PDF)");
    if (photoCount > 0) attachmentItems.push(`${photoCount} photo${photoCount > 1 ? "s" : ""} du bien`);
    pdfDocs.forEach(d => attachmentItems.push(d.file_name || "Document PDF"));

    const attachmentListHTML = attachmentItems.map(item =>
      `<li style="padding:3px 0;">${item}</li>`
    ).join("");

    const html = `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:Arial,sans-serif;font-size:14px;color:#222;margin:0;padding:20px;background:#f7fafc;">
  <div style="max-width:620px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;">

    <div style="background:#1a365d;color:white;padding:24px;">
      <h2 style="margin:0;font-size:20px;">Votre réclamation a été déposée aux impôts</h2>
      <p style="margin:6px 0 0;font-size:13px;opacity:0.85;">MaTaxeFoncière.fr — ${dateEnvoi}</p>
    </div>

    <div style="padding:24px;">
      <p>${ownerGreeting},</p>

      <p>Nous confirmons que votre réclamation contentieuse concernant la taxe foncière
      <strong>${yearsText}</strong> du bien situé <strong>${adresse}</strong>
      a bien été transmise au Service des Impôts des Particuliers (SIP) compétent ce jour.</p>

      <table style="width:100%;border-collapse:collapse;margin:20px 0;background:#ebf8ff;">
        <tr>
          <td style="padding:10px 14px;border-left:4px solid #2b6cb0;">
            <strong>Référence dossier :</strong> ${reference}<br>
            <strong>Date d'envoi :</strong> ${dateEnvoi}
          </td>
        </tr>
      </table>

      ${dataRows.length > 0 ? `
      <h3 style="font-size:15px;color:#2d3748;margin:20px 0 8px;">Données de votre bien transmises</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
        <tbody>${dataRows.join("")}</tbody>
      </table>` : ""}

      ${taxeActuelle > 0 && taxeEstimee > 0 ? `
      <h3 style="font-size:15px;color:#2d3748;margin:20px 0 8px;">Résumé financier de la réclamation</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
        <tbody>
          <tr><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">Taxe foncière actuelle</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;">${taxeActuelle.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}/an</td></tr>
          <tr style="background:#f7fafc;"><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">Taxe estimée après révision</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:600;color:#2f855a;">${taxeEstimee.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}/an</td></tr>
          <tr><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#4a5568;">Dégrèvement annuel estimé</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:700;color:#2b6cb0;">${ecartAnnuel.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}/an</td></tr>
          <tr style="background:#ebf8ff;"><td style="padding:6px 10px;border:1px solid #e2e8f0;color:#2b6cb0;font-weight:600;">Dégrèvement total demandé (${reclamationYears.length} an${reclamationYears.length > 1 ? "s" : ""})</td><td style="padding:6px 10px;border:1px solid #e2e8f0;font-weight:700;color:#2b6cb0;">${desgrevementTotal.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</td></tr>
        </tbody>
      </table>` : ""}

      ${attachmentItems.length > 0 ? `
      <h3 style="font-size:15px;color:#2d3748;margin:20px 0 8px;">Pièces jointes transmises au SIP</h3>
      <ul style="margin:0 0 16px;padding-left:20px;line-height:1.8;color:#4a5568;">${attachmentListHTML}</ul>` : ""}

      <h3 style="font-size:15px;color:#2d3748;margin:20px 0 10px;">Quelle est la suite ?</h3>
      <ol style="padding-left:20px;line-height:1.9;color:#4a5568;">
        <li>L'administration dispose de <strong>6 mois</strong> pour répondre (Art. R*198-10 LPF).</li>
        <li>Nous enverrons des <strong>relances régulières</strong> au SIP pour obtenir un statut et accélérer le traitement.</li>
        <li>Si aucune réponse sous 6 mois, vous serez en droit de saisir le tribunal — nous gérons cette étape si nécessaire.</li>
        <li>Dès réception d'une décision, vous serez informé(e) immédiatement par email.</li>
      </ol>

      <p style="margin-top:20px;">Pour toute question, répondez à cet email en mentionnant la référence
      <strong>${reference}</strong>.</p>

      <p>Bien cordialement,</p>
      <p style="color:#4a5568;">
        ${MANDATAIRE.nom}<br>
        ${MANDATAIRE.siege}<br>
        <a href="mailto:${MANDATAIRE.email}" style="color:#2b6cb0;">${MANDATAIRE.email}</a>
      </p>
    </div>

    <div style="padding:12px 24px;background:#f7fafc;font-size:12px;color:#718096;border-top:1px solid #e2e8f0;">
      Ce message confirme le dépôt de votre réclamation contentieuse au SIP.
      Conservez-le comme preuve de la date de dépôt.
    </div>
  </div>
</body>
</html>`;

    const { error } = await resend.emails.send({
      from: `"${MANDATAIRE.nom}" <${FROM_EMAIL}>`,
      to: dossier.email,
      subject: `Réclamation déposée — Réf. ${reference} — ${adresse}`,
      html,
    });

    if (error) throw new Error(`Resend error: ${JSON.stringify(error)}`);

    console.log(`[send-dossier-sent-confirmation] Email envoyé à ${dossier.email} pour dossier ${dossierId}`);
    return new Response(JSON.stringify({ ok: true }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[send-dossier-sent-confirmation]", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
