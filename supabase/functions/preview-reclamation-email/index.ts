import { createClient } from "npm:@supabase/supabase-js@2";
import { buildVLCCalculationHTML } from "../_shared/buildVLCCalculationHTML.ts";
import { buildRVLCalculationHTML } from "../_shared/buildRVLCalculationHTML.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface PreviewReclamationRequest {
  dossierId: string;
}

interface EmailPreview {
  from: string;
  to: string;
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
}

// Calculer les années de réclamation selon l'ancienneté de propriété
function calculateReclamationYears(taxYear: number, anneeAcquisition: number | null): number[] {
  if (!anneeAcquisition) {
    // Par défaut, demander 2 années (N et N-1)
    return [taxYear, taxYear - 1];
  }
  
  const yearsOwned = taxYear - anneeAcquisition + 1; // +1 car l'année d'acquisition compte
  
  // Maximum 4 années selon Art. R*196-2 LPF
  const yearsToRequest = Math.min(Math.max(yearsOwned, 1), 4);
  
  return Array.from({ length: yearsToRequest }, (_, i) => taxYear - i);
}

function extractDepartement(codePostal: string): string {
  if (!codePostal || codePostal.length < 2) return '';
  if (codePostal.startsWith('97')) return codePostal.substring(0, 3);
  if (codePostal.startsWith('20')) {
    const num = parseInt(codePostal.substring(0, 5));
    return num < 20200 ? '2A' : '2B';
  }
  return codePostal.substring(0, 2);
}

async function resolvePostalCode(address: string, city: string): Promise<string> {
  if (!city) return '';
  try {
    const query = encodeURIComponent(`${address || ''} ${city}`.trim());
    const response = await fetch(
      `https://api-adresse.data.gouv.fr/search/?q=${query}&limit=1`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      return data.features[0].properties.postcode || '';
    }
  } catch (e) {
    console.warn('[preview] BAN API fallback failed:', e);
  }
  return '';
}

// Générer une référence interne temporaire pour l'aperçu
function generateTempReference(dossierId: string, codePostal: string = ''): string {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
  const cp = codePostal.replace(/\s/g,'').toUpperCase();
  return `MTF-${dateStr}${cp ? '-' + cp : ''}-${dossierId.substring(0, 6).toUpperCase()}`;
}

// Générer le corps HTML de l'email
function generateEmailBody(
  ownerName: string, propertyAddress: string, referenceInterne: string,
  taxYear: number, reclamationYears: number[], taxeActuelle: number,
  taxeEstimee: number, ecart: number, anneeAcquisition: number | null, yearsOwned: number,
  calcDetailHTML?: string,
  attachments: { filename: string }[] = []
): string {
  const yearsText = reclamationYears.join(', ');
  const retroYears = reclamationYears.slice(1);
  const retroText = retroYears.length > 0 ? retroYears.join(' et ') : 'non applicable';
  const piecesJointesHTML = attachments.length > 0
    ? `<p>Vous trouverez ci-joint :</p><ol>${attachments.map(a => `<li>${a.filename}</li>`).join('')}</ol>`
    : '';

  return `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"><style>body{font-family:Arial,sans-serif;line-height:1.6;color:#333}.header{background:hsl(220, 91%, 42%);color:white;padding:20px;text-align:center}.content{padding:20px}.info-box{background:#f8f9fa;border-left:4px solid hsl(220, 91%, 42%);padding:15px;margin:20px 0}.years-box{background:#e6f4ea;border-left:4px solid #34a853;padding:15px;margin:20px 0}.footer{background:#f1f1f1;padding:15px;text-align:center;font-size:12px;color:#666}table{border-collapse:collapse;width:100%;margin:10px 0}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f8f9fa}</style></head><body><div class="header"><h1>Réclamation Contentieuse - Taxe Foncière</h1><p>Article R*190-1 du Livre des Procédures Fiscales</p></div><div class="content"><p>Madame, Monsieur,</p><p>Nous avons l'honneur de vous transmettre, en qualité de mandataire dûment habilité, une réclamation contentieuse pour le compte de :</p><div class="info-box"><strong>Propriétaire :</strong> ${ownerName}<br><strong>Adresse du bien :</strong> ${propertyAddress}<br><strong>Référence dossier :</strong> ${referenceInterne}</div><div class="years-box"><strong>⏱ ANNÉES DE RÉCLAMATION DEMANDÉES</strong><br><br><strong>Années concernées :</strong> ${yearsText} (${reclamationYears.length} année${reclamationYears.length > 1 ? 's' : ''})<br>${anneeAcquisition ? `<strong>Propriétaire depuis :</strong> ${anneeAcquisition} (${yearsOwned} an${yearsOwned > 1 ? 's' : ''} de détention)<br>` : '<em>Année d\'acquisition non renseignée - demande par défaut sur 2 années</em><br>'}<strong>Base légale :</strong> Art. R*196-2 du Livre des Procédures Fiscales (max. 4 années)</div><h3>Résumé de la demande</h3><table><tr><th>Élément</th><th>Montant</th></tr><tr><td>Taxe foncière actuelle</td><td><strong>${taxeActuelle.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</strong></td></tr><tr><td>Taxe foncière estimée après révision</td><td><strong>${taxeEstimee.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</strong></td></tr><tr><td>Dégrèvement demandé pour ${reclamationYears.length} année(s)</td><td><strong style="color:hsl(220, 91%, 42%);">${ecart.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</strong></td></tr></table>${calcDetailHTML ? `<h3 style="color:hsl(220, 91%, 42%); border-bottom:2px solid hsl(220, 91%, 42%); padding-bottom:6px; margin-top:24px;">Détail du calcul VLC 1970 (Art. 324 A-N CGI)</h3>${calcDetailHTML}` : ''}<h3>Demande formelle</h3><ol><li>La révision de la VLC conformément aux Art. 324 O à 324 R du CGI</li><li>Le dégrèvement pour l'année ${taxYear}</li><li>La rectification rétroactive pour ${retroText} (Art. R*196-2 LPF)</li></ol>${piecesJointesHTML}<p>Nous restons à votre disposition pour tout complément d'information.</p><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p><p><strong>MaTaxeFoncière.fr</strong><br>Mandataire du propriétaire</p></div><div class="footer"><p>Email envoyé par MaTaxeFoncière.fr | Référence : ${referenceInterne}</p><p>Pour toute correspondance, merci de citer la référence ci-dessus.</p></div></body></html>`;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Vérification de l'identité de l'appelant (admin uniquement)
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { dossierId }: PreviewReclamationRequest = await req.json();

    if (!dossierId) {
      return new Response(
        JSON.stringify({ error: "dossierId manquant" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Vérifier l'identité et le rôle admin de l'appelant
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
    const { data: isAdmin } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`[preview-reclamation-email] Generating preview for dossier: ${dossierId}`);

    // Récupérer les données du dossier
    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('annexe_surfaces, postal_code, address, city, tax_year, email, current_tax_amount, mandate_pdf_path, property_type')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) {
      return new Response(
        JSON.stringify({ error: "Dossier non trouvé" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Récupérer le package de réclamation (obligatoire pour l'aperçu)
    const { data: packageData, error: packageError } = await supabase
      .from('reclamation_packages')
      .select('id, dossier_complet_pdf_path, taxe_actuelle, taxe_estimee, ecart_estime')
      .eq('dossier_id', dossierId)
      .maybeSingle();

    if (packageError) {
      console.error(`[preview-reclamation-email] Error fetching package:`, packageError);
    }

    if (!packageData) {
      return new Response(
        JSON.stringify({ error: "Package de réclamation non trouvé. Veuillez d'abord générer le dossier." }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Chercher une réclamation existante (optionnelle - peut ne pas exister encore)
    const { data: reclamation } = await supabase
      .from('reclamations')
      .select('reference_interne')
      .eq('dossier_id', dossierId)
      .maybeSingle();

    // Référence provisoire — sera remplacée par la vraie après génération

    // Récupérer owner_details pour annee_acquisition
    const { data: ownerDetails } = await supabase
      .from('owner_details')
      .select('annee_acquisition, nom, prenom, civilite')
      .eq('dossier_id', dossierId)
      .maybeSingle();

    // Extraire les données du formulaire depuis annexe_surfaces
    const annexeSurfaces = dossier.annexe_surfaces || {};
    const formData = annexeSurfaces.formData || {};
    
    // Extraire le département du code postal
    let codePostal = formData.postalCode || dossier.postal_code || '';
    if (!codePostal && (dossier.address || dossier.city)) {
      codePostal = await resolvePostalCode(dossier.address, dossier.city);
      console.log(`[preview] Postal code resolved via BAN API: ${codePostal}`);
    }
    const departement = extractDepartement(codePostal);

    // Générer la référence (existante ou temporaire au format standard)
    const referenceInterne = reclamation?.reference_interne || generateTempReference(dossierId, codePostal);

    // Chercher le centre des impôts — fallback sans email_sdif si colonne absente (migration pendante)
    let centreImpots: { email_reclamation: string | null; email_sdif?: string | null; nom: string; adresse_postale: string; departement: string } | null = null;
    {
      const { data, error } = await supabase
        .from('centres_impots')
        .select('email_reclamation, email_sdif, nom, adresse_postale, departement')
        .eq('departement', departement)
        .maybeSingle();
      if (!error) {
        centreImpots = data;
      } else {
        console.warn('[preview] email_sdif select failed, retrying without it:', error.message);
        const { data: data2 } = await supabase
          .from('centres_impots')
          .select('email_reclamation, nom, adresse_postale, departement')
          .eq('departement', departement)
          .maybeSingle();
        centreImpots = data2 ? { ...data2, email_sdif: null } : null;
      }
    }

    // Email destinataire (SIP + SDIF si disponible)
    const emailDestinataire = centreImpots?.email_reclamation || null;
    const emailSdif = centreImpots?.email_sdif || null;
    const allDestinataires = [emailDestinataire, emailSdif].filter(Boolean).join(', ') || null;

    // Calculer les années de réclamation
    const taxYear = dossier.tax_year || new Date().getFullYear();
    const reclamationYears = calculateReclamationYears(taxYear, ownerDetails?.annee_acquisition);
    // Pour l'affichage uniquement : sans +1 (le +1 est réservé au scope LPF dans calculateReclamationYears)
    const yearsOwned = ownerDetails?.annee_acquisition
      ? taxYear - ownerDetails.annee_acquisition
      : 0;

    // Préparer les attachments
    const attachments: { filename: string; path: string }[] = [];

    if (dossier.mandate_pdf_path) {
      attachments.push({
        filename: `mandat-${referenceInterne}.pdf`,
        path: dossier.mandate_pdf_path
      });
    }

    // Récupérer les photos du client pour les lister dans l'aperçu
    const { data: photos } = await supabase
      .from('property_documents')
      .select('file_path, file_name, document_type')
      .eq('property_id', dossierId)
      .in('document_type', ['property_photo', 'photo', 'streetview', 'satellite'])
      .limit(10);

    if (photos && photos.length > 0) {
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const ext = photo.file_name?.split('.').pop() || 'jpg';
        const typeLabel = photo.document_type === 'streetview' ? 'streetview'
          : photo.document_type === 'satellite' ? 'satellite' : 'photo';
        attachments.push({
          filename: `${typeLabel}-${i + 1}.${ext}`,
          path: photo.file_path
        });
      }
      console.log(`[preview] ${photos.length} photos added to attachments preview`);
    }

    // Préparer les données financières
    // Locaux professionnels/commerciaux (Art. 1518 A bis CGI) → méthode RVL
    // property_type est la source de vérité — les deux formulaires stockent leur résultat dans rvl_result
    const isRVLDossier = dossier.property_type === 'commercial' || dossier.property_type === 'bureau';
    const vlcResult = annexeSurfaces.rvl_result || annexeSurfaces.vlc_result || {};
    const taxeActuelle = packageData.taxe_actuelle || dossier.current_tax_amount || 0;
    const taxeEstimee = packageData.taxe_estimee || vlcResult.taxe_fonciere_estimee || vlcResult.tf_estimee || 0;
    const ecart = packageData.ecart_estime || (taxeActuelle - taxeEstimee);

    const ownerName = ownerDetails 
      ? `${ownerDetails.civilite || ''} ${ownerDetails.prenom || ''} ${ownerDetails.nom || ''}`.trim()
      : 'Propriétaire';

    const propertyAddress = `${dossier.address || ''}, ${dossier.postal_code || ''} ${dossier.city || ''}`.trim();
    const emailSubject = `Réclamation contentieuse TF ${taxYear} - ${ownerName} - ${propertyAddress}`;

    // Générer le corps de l'email
    const yearsText = reclamationYears.join(', ');
    const retroYears = reclamationYears.slice(1);
    const retroText = retroYears.length > 0 
      ? retroYears.join(' et ')
      : 'non applicable (première année de propriété)';

    const savedFormData = annexeSurfaces.formData;
    const calcDetailHTML = isRVLDossier
      ? buildRVLCalculationHTML(vlcResult, savedFormData)
      : buildVLCCalculationHTML(vlcResult, savedFormData);
    const emailBody = generateEmailBody(ownerName, propertyAddress, referenceInterne, taxYear, reclamationYears, taxeActuelle, taxeEstimee, ecart, ownerDetails?.annee_acquisition, yearsOwned, calcDetailHTML, attachments);

    const preview: EmailPreview = {
      from: "MaTaxeFoncière.fr <reclamations@ma-taxe-fonciere.fr>",
      to: allDestinataires || `Centre des impôts département ${departement} (email non configuré)`,
      subject: emailSubject,
      htmlBody: emailBody,
      yearsRequested: reclamationYears,
      anneeAcquisition: ownerDetails?.annee_acquisition || null,
      yearsOwned,
      attachments,
      centreImpots: centreImpots ? {
        nom: centreImpots.nom,
        adresse: centreImpots.adresse_postale || '',
        departement: centreImpots.departement
      } : null
    };

    if (!emailDestinataire) {
      preview.error = `Email du centre des impôts pour le département ${departement} non configuré`;
    }

    console.log(`[preview-reclamation-email] Preview generated - Years: ${reclamationYears.join(', ')}, Attachments: ${attachments.length}`);

    return new Response(
      JSON.stringify(preview),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("[preview-reclamation-email] Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};
Deno.serve(handler);

