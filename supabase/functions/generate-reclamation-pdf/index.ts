import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReclamationRequest {
  dossierId: string;
}

// Labels pour statut de propriété
const STATUT_LABELS: Record<string, string> = {
  'unique': 'Propriétaire unique',
  'indivision': 'Indivision',
  'sci': 'SCI',
  'usufruit': 'Usufruitier'
};

// Labels pour catégories cadastrales
const CATEGORIES_LABELS: Record<number, string> = {
  1: 'Grand luxe',
  2: 'Luxe',
  3: 'Très confortable',
  4: 'Confortable',
  5: 'Assez confortable',
  6: 'Ordinaire',
  7: 'Médiocre',
  8: 'Très médiocre'
};

// Coefficients d'entretien selon l'état
const COEFFICIENTS_ENTRETIEN: Record<string, number> = {
  'tres_bon': 1.20,
  'bon': 1.10,
  'assez_bon': 1.00,
  'passable': 0.90,
  'mediocre': 0.80,
  'mauvais': 0.80
};

// Formater une date
function formatDate(date: string | null | undefined): string {
  if (!date) return 'Non renseignée';
  try {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return 'Non renseignée';
  }
}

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

    const body = await req.json();
    const dossierId = body.dossierId;

    // Input validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!dossierId || typeof dossierId !== 'string' || !uuidRegex.test(dossierId)) {
      return new Response(
        JSON.stringify({ error: "dossierId invalide" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Vérifier l'identité de l'utilisateur via son JWT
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

    // Récupérer les données du dossier
    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, user_id, owner_info, annexe_surfaces, form_data, dpe_extracted_data, current_tax_amount, postal_code, address, city, tax_year, etat_entretien, living_area, baignoires, toilets, mandate_pdf_path')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) {
      return new Response(
        JSON.stringify({ error: "Dossier non trouvé" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Vérifier que l'utilisateur est bien le propriétaire du dossier
    if (dossier.user_id !== user.id) {
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Récupérer les informations complètes du propriétaire depuis owner_details
    const { data: ownerDetails } = await supabase
      .from('owner_details')
      .select('civilite, prenom, nom, adresse_fiscale, numero_fiscal, date_naissance, annee_acquisition, statut_propriete, mandate_signed_at, mandate_signature_ip')
      .eq('dossier_id', dossierId)
      .single();

    console.log(`[generate-reclamation-pdf] Owner details found:`, ownerDetails ? 'Yes' : 'No');

    const now = new Date();
    const dateLettre = now.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    // Extraire les informations du dossier
    const ownerInfo = dossier.owner_info || {};
    const annexeSurfaces = dossier.annexe_surfaces || {};
    
    // Multi-service support
    const serviceType = annexeSurfaces.service_type || 'taxe_fonciere';
    const commissionRate = annexeSurfaces.commission_rate || (serviceType === 'exoneration_renovation' ? 0.20 : 0.30);
    
    // Extract result based on service type
    let vlcResult: any = {};
    let serviceData: any = {};
    
    switch (serviceType) {
      case 'teom':
        serviceData = annexeSurfaces.teom_result || {};
        break;
      case 'exoneration_renovation':
        serviceData = annexeSurfaces.exoneration_result || {};
        break;
      default:
        vlcResult = annexeSurfaces.vlc_result || annexeSurfaces.rvl_result || {};
    }
    
    const formData = dossier.form_data || {};
    const dpeData = dossier.dpe_extracted_data || {};

    // Calculer l'écart selon le type de service
    const taxeActuelle = dossier.current_tax_amount || 0;
    let taxeEstimee = 0;
    let ecart = 0;
    let pourcentageEcart: string | number = 0;
    
    switch (serviceType) {
      case 'teom':
        taxeEstimee = serviceData.teomCalculee || 0;
        ecart = serviceData.difference || (taxeActuelle - taxeEstimee);
        pourcentageEcart = taxeActuelle > 0 ? ((ecart / taxeActuelle) * 100).toFixed(1) : 0;
        break;
      case 'exoneration_renovation':
        // For renovation, economiePotentielle is the total 3-year saving
        ecart = serviceData.economiePotentielle || 0;
        taxeEstimee = taxeActuelle - (ecart / 3); // Annual estimate
        pourcentageEcart = serviceData.tauxExonerationEstime || 100;
        break;
      default:
        taxeEstimee = vlcResult.taxe_fonciere_estimee || vlcResult.tf_estimee || 0;
        ecart = taxeActuelle - taxeEstimee;
        pourcentageEcart = taxeActuelle > 0 ? ((ecart / taxeActuelle) * 100).toFixed(1) : 0;
    }

    // Extraire le département du code postal
    const codePostal = formData.code_postal || ownerInfo.code_postal || dossier.postal_code || '';
    const departement = codePostal.substring(0, 2);

    // Générer le numéro de référence interne (format: MTF-YYYYMMDD-CODEPOSTAL-XXXXXX)
    const dateRef = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
    const cpRef = codePostal.replace(/\s/g,'').toUpperCase();
    const referenceInterne = `MTF-${dateRef}${cpRef ? '-' + cpRef : ''}-${dossierId.slice(0, 6).toUpperCase()}`;

    // Generate content based on service type with enriched owner data
    let reclamationContent = '';
    
    const enrichedParams = {
      ownerInfo,
      ownerDetails, // Nouvelles données complètes du propriétaire
      formData,
      dossier,
      dpeData,
      dateLettre,
      referenceInterne,
      departement,
      taxeActuelle,
      taxeEstimee,
      ecart,
      pourcentageEcart
    };
    
    if (serviceType === 'teom') {
      reclamationContent = generateTEOMReclamation({
        ...enrichedParams,
        serviceData
      });
    } else if (serviceType === 'exoneration_renovation') {
      reclamationContent = generateExonerationReclamation({
        ...enrichedParams,
        serviceData
      });
    } else {
      reclamationContent = generateTaxeFonciereReclamation({
        ...enrichedParams,
        vlcResult
      });
    }

    // Stocker le document
    const pdfContent = new TextEncoder().encode(reclamationContent);
    const fileName = `reclamations/reclamation-${serviceType}-${dossierId}-${Date.now()}.txt`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('property-documents')
      .upload(fileName, pdfContent, {
        contentType: 'text/plain',
        upsert: true
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return new Response(
      JSON.stringify({ error: "Erreur lors de l'upload de la réclamation" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Créer ou mettre à jour l'entrée dans la table reclamations
    const { data: existingReclamation } = await supabase
      .from('reclamations')
      .select('id')
      .eq('dossier_id', dossierId)
      .single();

    if (existingReclamation) {
      await supabase
        .from('reclamations')
        .update({
          reclamation_pdf_path: fileName,
          mandate_pdf_path: dossier.mandate_pdf_path,
          updated_at: now.toISOString()
        })
        .eq('id', existingReclamation.id);
    } else {
      await supabase
        .from('reclamations')
        .insert({
          dossier_id: dossierId,
          reference_interne: referenceInterne,
          reclamation_pdf_path: fileName,
          mandate_pdf_path: dossier.mandate_pdf_path,
          statut: 'genere'
        });
    }

    console.log(`Réclamation ${serviceType} générée pour le dossier ${dossierId}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        reclamationPath: fileName,
        reference: referenceInterne,
        serviceType,
        summary: {
          taxeActuelle,
          taxeEstimee,
          ecart,
          pourcentageEcart
        }
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("Error generating reclamation:", error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue lors de la génération." }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

// ============================================================================
// TAXE FONCIÈRE - Réclamation de niveau expert fiscal
// ============================================================================
function generateTaxeFonciereReclamation(params: any): string {
  const { 
    ownerInfo, ownerDetails, formData, dossier, vlcResult, dpeData,
    dateLettre, referenceInterne, departement, 
    taxeActuelle, taxeEstimee, ecart, pourcentageEcart 
  } = params;
  
  // Fusionner les données propriétaire (priorité à ownerDetails)
  const owner = {
    civilite: ownerDetails?.civilite || ownerInfo?.civilite || '',
    prenom: ownerDetails?.prenom || ownerInfo?.prenom || '',
    nom: ownerDetails?.nom || ownerInfo?.nom || '',
    adresse: ownerDetails?.adresse_fiscale || ownerInfo?.adresse || formData?.adresse || dossier?.address || '',
    codePostal: ownerInfo?.code_postal || formData?.code_postal || dossier?.postal_code || '',
    ville: ownerInfo?.ville || formData?.ville || dossier?.city || '',
    numeroFiscal: ownerDetails?.numero_fiscal || '',
    dateNaissance: ownerDetails?.date_naissance || '',
    anneeAcquisition: ownerDetails?.annee_acquisition || '',
    statutPropriete: ownerDetails?.statut_propriete || 'unique',
    mandateSignedAt: ownerDetails?.mandate_signed_at || '',
    mandateSignatureIp: ownerDetails?.mandate_signature_ip || ''
  };

  const anneeImposition = formData.annee_imposition || dossier.tax_year || new Date().getFullYear();
  const categorie = vlcResult.categorie || vlcResult.categorie_local?.category || 5;
  const etatEntretien = dossier.etat_entretien || formData.etat_entretien || 'assez_bon';
  const coefEntretien = COEFFICIENTS_ENTRETIEN[etatEntretien] || 1.00;

  // Calculs VLC détaillés
  const surfacePrincipale = formData.surface_habitable || vlcResult.surface_principale || dossier.living_area || 0;
  const surfacePonderee = vlcResult.surface_ponderee_totale || vlcResult.surface_ponderee || 0;
  const equivalences = vlcResult.equivalences_superficielles || {};
  const baignoires = formData.baignoires || dossier.baignoires || 1;
  const wc = formData.nombre_wc || dossier.toilets || 1;
  const piecesChauf = formData.nombre_pieces || 5;

  return `
${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.adresse}
${owner.codePostal} ${owner.ville}

                                        Direction Départementale des Finances Publiques
                                        Service des Impôts des Particuliers
                                        Département ${departement}

                                        ${owner.ville}, le ${dateLettre}

Objet : RÉCLAMATION CONTENTIEUSE - Taxe Foncière ${anneeImposition}
        Articles R*190-1 et suivants du Livre des Procédures Fiscales

N° fiscal : ${owner.numeroFiscal || 'Voir mandat ci-joint'}
Réf. dossier : ${referenceInterne}

═══════════════════════════════════════════════════════════════════════════════

Madame, Monsieur le Directeur,

─────────────────────────────────────────────────────────────────────────────────
I. IDENTIFICATION DU RÉCLAMANT
─────────────────────────────────────────────────────────────────────────────────

Le soussigné :
• ${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.dateNaissance ? `• Né(e) le ${formatDate(owner.dateNaissance)}` : ''}
${owner.numeroFiscal ? `• N° fiscal : ${owner.numeroFiscal}` : ''}
${owner.anneeAcquisition ? `• Propriétaire depuis ${owner.anneeAcquisition}` : ''}
• Statut de propriété : ${STATUT_LABELS[owner.statutPropriete] || 'Propriétaire unique'}

agissant par l'intermédiaire de son mandataire dûment habilité,
la société MaTaxeFoncière.fr, conformément au mandat de représentation
signé électroniquement le ${formatDate(owner.mandateSignedAt)},

a l'honneur de porter à votre attention une réclamation contentieuse concernant
la taxe foncière sur les propriétés bâties de l'année ${anneeImposition}
relative au bien situé :

${formData.adresse || dossier.address || ''}
${formData.code_postal || dossier.postal_code || ''} ${formData.ville || dossier.city || ''}

─────────────────────────────────────────────────────────────────────────────────
II. MOTIFS DE LA RÉCLAMATION (Articles 324 O à 324 R, Annexe III du CGI)
─────────────────────────────────────────────────────────────────────────────────

La surévaluation constatée résulte des éléments suivants, fondés sur une analyse
conforme aux articles 324 O à 324 R de l'annexe III du Code Général des Impôts :

1. ERREUR SUR LA SURFACE PONDÉRÉE (Article 324 O CGI)

   Surface principale déclarée : ${surfacePrincipale} m²
   Surface pondérée calculée selon coefficients d'importance : ${surfacePonderee || 'N/A'} m²
   
   Détail du calcul par tranches (catégorie ${categorie} - ${CATEGORIES_LABELS[categorie] || ''}) :
   ${surfacePrincipale > 0 ? `
   - 0 à 20 m² : coefficient majoré selon catégorie
   - 20 à 110 m² : coefficient × 0.90
   - Au-delà de 110 m² : coefficient × 0.75` : '   - Données de surface non renseignées'}
   
   Équivalences superficielles appliquées (Art. 324 O) :
   - Eau courante : +4 m²
   - Électricité : +2 m²
   - ${baignoires} baignoire(s) : +${baignoires * 5} m²
   - ${wc} WC : +${wc * 3} m²
   - Chauffage (${piecesChauf} pièces) : +${piecesChauf * 2} m²
   ${equivalences.total ? `Total équivalences : ${equivalences.total} m²` : ''}

2. COEFFICIENT D'ENTRETIEN INADAPTÉ (Article 324 P CGI)

   L'état d'entretien constaté : "${etatEntretien.replace(/_/g, ' ')}"
   justifie un coefficient de ${coefEntretien.toFixed(2)}
   ${coefEntretien < 1.0 ? 'au lieu du coefficient 1.00 implicitement retenu par l\'administration.' : '.'}
   
   Les photos jointes au dossier attestent de cet état.

${dpeData?.etiquette_energie ? `
3. INCOHÉRENCE DPE / CATÉGORIE CADASTRALE (Article 324 H CGI)

   L'étiquette énergétique ${dpeData.etiquette_energie.toUpperCase()}
   ${dpeData.consommation_energie ? `(consommation ${dpeData.consommation_energie} kWh/m²/an)` : ''}
   est incompatible avec une catégorie ${categorie} "${CATEGORIES_LABELS[categorie] || ''}".
   
   Une catégorie ${Math.min(categorie + 1, 8)} ou ${Math.min(categorie + 2, 8)}
   serait plus appropriée au regard des performances énergétiques réelles.
` : ''}

─────────────────────────────────────────────────────────────────────────────────
III. ÉCART CONSTATÉ ET PRÉJUDICE
─────────────────────────────────────────────────────────────────────────────────

D'après notre analyse conforme aux méthodes de l'administration fiscale :

• Taxe foncière ${anneeImposition} acquittée :  ${taxeActuelle.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
• Taxe foncière estimée juste :                 ${taxeEstimee.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
• Écart constaté :                              ${ecart.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
• Pourcentage de surévaluation :                ${pourcentageEcart}%

Cette surimposition représente un préjudice financier significatif
qui justifie la présente réclamation.

─────────────────────────────────────────────────────────────────────────────────
IV. DEMANDE
─────────────────────────────────────────────────────────────────────────────────

En conséquence, et conformément aux dispositions des articles R*190-1 et suivants
du Livre des Procédures Fiscales, nous sollicitons :

1. La révision de la valeur locative cadastrale du bien susmentionné
   conformément aux articles 324 O à 324 R de l'annexe III du CGI

2. Le dégrèvement de la taxe foncière ${anneeImposition} à hauteur de
   ${ecart.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}

3. Le cas échéant, la rectification rétroactive pour les années ${anneeImposition - 1}
   et ${anneeImposition - 2} (non prescrites), conformément à l'article R*196-2 du LPF

─────────────────────────────────────────────────────────────────────────────────
V. PIÈCES JOINTES
─────────────────────────────────────────────────────────────────────────────────

1. Mandat de représentation signé électroniquement
2. Présent dossier de réclamation avec calculs détaillés
3. Copie de l'avis d'imposition taxe foncière ${anneeImposition}
${dpeData?.etiquette_energie ? '4. Diagnostic de Performance Énergétique (DPE)' : '4. Attestation sur l\'honneur concernant les caractéristiques du bien'}
5. Photos du bien attestant de son état réel

═══════════════════════════════════════════════════════════════════════════════

Fait à ${owner.ville || dossier.city || ''}, le ${dateLettre}

LE PROPRIÉTAIRE, représenté par mandataire :
${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.adresse}
${owner.codePostal} ${owner.ville}
${owner.dateNaissance ? `Né(e) le : ${formatDate(owner.dateNaissance)}` : ''}
${owner.numeroFiscal ? `N° fiscal : ${owner.numeroFiscal}` : ''}

LE MANDATAIRE :
MaTaxeFoncière.fr
Service d'assistance aux réclamations fiscales
Référence dossier : ${referenceInterne}
Site internet : www.mataxefonciere.fr

─────────────────────────────────────────────────────────────────────────────────
La présente réclamation est déposée par le mandataire agréé MaTaxeFoncière.fr,
habilité par mandat de représentation signé électroniquement le ${formatDate(owner.mandateSignedAt)}.
${owner.mandateSignatureIp ? `(IP: ${owner.mandateSignatureIp})` : ''}
Conformément à l'article R*190-1 du LPF, le mandataire est autorisé à effectuer
toutes démarches auprès de l'administration fiscale au nom et pour le compte du mandant.
─────────────────────────────────────────────────────────────────────────────────

Document généré par MaTaxeFoncière.fr | Référence : ${referenceInterne}
`;
}

// ============================================================================
// TEOM - Réclamation de niveau expert fiscal
// ============================================================================
function generateTEOMReclamation(params: any): string {
  const { 
    ownerInfo, ownerDetails, formData, dossier, serviceData,
    dateLettre, referenceInterne, departement,
    taxeActuelle, taxeEstimee, ecart, pourcentageEcart 
  } = params;
  
  // Fusionner les données propriétaire
  const owner = {
    civilite: ownerDetails?.civilite || ownerInfo?.civilite || '',
    prenom: ownerDetails?.prenom || ownerInfo?.prenom || '',
    nom: ownerDetails?.nom || ownerInfo?.nom || '',
    adresse: ownerDetails?.adresse_fiscale || ownerInfo?.adresse || formData?.adresse || dossier?.address || '',
    codePostal: ownerInfo?.code_postal || formData?.code_postal || dossier?.postal_code || '',
    ville: ownerInfo?.ville || formData?.ville || dossier?.city || '',
    numeroFiscal: ownerDetails?.numero_fiscal || '',
    dateNaissance: ownerDetails?.date_naissance || '',
    statutPropriete: ownerDetails?.statut_propriete || 'unique',
    mandateSignedAt: ownerDetails?.mandate_signed_at || '',
    mandateSignatureIp: ownerDetails?.mandate_signature_ip || ''
  };

  return `
${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.adresse}
${owner.codePostal} ${owner.ville}

                                        Direction Départementale des Finances Publiques
                                        Service des Impôts des Particuliers
                                        Département ${departement}

                                        ${owner.ville}, le ${dateLettre}

Objet : RÉCLAMATION CONTENTIEUSE - Taxe d'Enlèvement des Ordures Ménagères (TEOM) ${new Date().getFullYear()}
        Articles R*190-1 et suivants du Livre des Procédures Fiscales

N° fiscal : ${owner.numeroFiscal || 'Voir mandat ci-joint'}
Réf. dossier : ${referenceInterne}

═══════════════════════════════════════════════════════════════════════════════

Madame, Monsieur le Directeur,

─────────────────────────────────────────────────────────────────────────────────
I. IDENTIFICATION DU RÉCLAMANT
─────────────────────────────────────────────────────────────────────────────────

Le soussigné :
• ${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.dateNaissance ? `• Né(e) le ${formatDate(owner.dateNaissance)}` : ''}
${owner.numeroFiscal ? `• N° fiscal : ${owner.numeroFiscal}` : ''}
• Statut de propriété : ${STATUT_LABELS[owner.statutPropriete] || 'Propriétaire unique'}

agissant par l'intermédiaire de son mandataire dûment habilité,
la société MaTaxeFoncière.fr, conformément au mandat de représentation
signé électroniquement le ${formatDate(owner.mandateSignedAt)},

a l'honneur de porter à votre attention une réclamation contentieuse concernant
la Taxe d'Enlèvement des Ordures Ménagères (TEOM) relative au bien situé :

${formData.adresse || dossier.address || ''}
${formData.code_postal || dossier.postal_code || ''} ${formData.ville || dossier.city || ''}

─────────────────────────────────────────────────────────────────────────────────
II. MOTIFS DE LA RÉCLAMATION (Art. 1520-1526 CGI)
─────────────────────────────────────────────────────────────────────────────────

1. PLAFONNEMENT DE LA VLC (Article 1522 CGI)

   Conformément à l'article 1522 du CGI, la valeur locative servant de base
   à la TEOM peut être plafonnée à deux fois la VLC moyenne communale.
   
   Or, la VLC de votre bien apparaît disproportionnée au regard du service
   de collecte effectivement rendu.

2. QUALITÉ DU SERVICE (Jurisprudence constante)

${serviceData.collecteEffectuee === false ? `
   L'absence de service de collecte des ordures ménagères à l'adresse du bien
   remet en cause le principe même de la taxation.
` : serviceData.frequenceCollecte === 'mensuelle' || serviceData.frequenceCollecte === 'jamais' ? `
   La fréquence de collecte insuffisante (${serviceData.frequenceCollecte})
   ne justifie pas le montant de TEOM demandé.
` : `
   Le montant de TEOM demandé apparaît disproportionné par rapport
   au service effectivement rendu.
`}
   ${serviceData.distancePointCollecte ? `Distance au point de collecte : ${serviceData.distancePointCollecte}` : ''}

${serviceData.argumentsContestation?.length > 0 ? `
3. ARGUMENTS COMPLÉMENTAIRES

${serviceData.argumentsContestation.map((arg: string, i: number) => `   ${i + 1}. ${arg}`).join('\n')}
` : ''}

─────────────────────────────────────────────────────────────────────────────────
III. CALCUL DE L'ÉCART ET PRÉJUDICE
─────────────────────────────────────────────────────────────────────────────────

D'après notre analyse :

• TEOM payée :                  ${taxeActuelle.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
• TEOM estimée juste :          ${taxeEstimee.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
• Écart constaté :              ${ecart.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
• Pourcentage de surévaluation : ${pourcentageEcart}%

─────────────────────────────────────────────────────────────────────────────────
IV. DEMANDE
─────────────────────────────────────────────────────────────────────────────────

En conséquence, nous sollicitons :

1. La révision du montant de TEOM conformément à l'article 1522 du CGI

2. Le remboursement de la somme de ${ecart.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
   correspondant au trop-perçu

─────────────────────────────────────────────────────────────────────────────────
V. PIÈCES JOINTES
─────────────────────────────────────────────────────────────────────────────────

1. Mandat de représentation signé électroniquement
2. Présent dossier de réclamation
3. Copie de l'avis d'imposition

═══════════════════════════════════════════════════════════════════════════════

Fait à ${owner.ville || dossier.city || ''}, le ${dateLettre}

LE PROPRIÉTAIRE, représenté par mandataire :
${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.adresse}
${owner.codePostal} ${owner.ville}
${owner.dateNaissance ? `Né(e) le : ${formatDate(owner.dateNaissance)}` : ''}
${owner.numeroFiscal ? `N° fiscal : ${owner.numeroFiscal}` : ''}

LE MANDATAIRE :
MaTaxeFoncière.fr
Service d'assistance aux réclamations fiscales
Référence dossier : ${referenceInterne}
Site internet : www.mataxefonciere.fr

─────────────────────────────────────────────────────────────────────────────────
La présente réclamation est déposée par le mandataire agréé MaTaxeFoncière.fr,
habilité par mandat de représentation signé électroniquement le ${formatDate(owner.mandateSignedAt)}.
${owner.mandateSignatureIp ? `(IP: ${owner.mandateSignatureIp})` : ''}
Conformément à l'article R*190-1 du LPF, le mandataire est autorisé à effectuer
toutes démarches auprès de l'administration fiscale au nom et pour le compte du mandant.
─────────────────────────────────────────────────────────────────────────────────

Document généré par MaTaxeFoncière.fr | Référence : ${referenceInterne}
`;
}

// ============================================================================
// EXONÉRATION RÉNOVATION - Demande de niveau expert fiscal
// ============================================================================
function generateExonerationReclamation(params: any): string {
  const { 
    ownerInfo, ownerDetails, formData, dossier, serviceData,
    dateLettre, referenceInterne, departement,
    taxeActuelle, ecart, pourcentageEcart 
  } = params;
  
  const travauxData = dossier.annexe_surfaces?.travauxData || {};
  const currentYear = new Date().getFullYear();
  const anneeConstruction = formData.annee_construction || travauxData.anneeConstruction || '';
  const anciennete = anneeConstruction ? currentYear - parseInt(anneeConstruction) : 0;
  const montantDepenses = travauxData.montantTotalDepenses || 0;
  
  // Labels pour les types de travaux
  const TRAVAUX_LABELS: Record<string, string> = {
    'isolation_murs': 'Isolation des murs',
    'isolation_toiture': 'Isolation de la toiture',
    'isolation_plancher': 'Isolation des planchers bas',
    'fenetres': 'Remplacement des fenêtres',
    'chauffage': 'Système de chauffage performant',
    'ventilation': 'Ventilation mécanique contrôlée',
    'eau_chaude_solaire': 'Eau chaude sanitaire solaire',
    'pompe_chaleur': 'Pompe à chaleur',
    'chaudiere_condensation': 'Chaudière à condensation'
  };
  
  // Fusionner les données propriétaire
  const owner = {
    civilite: ownerDetails?.civilite || ownerInfo?.civilite || '',
    prenom: ownerDetails?.prenom || ownerInfo?.prenom || '',
    nom: ownerDetails?.nom || ownerInfo?.nom || '',
    adresse: ownerDetails?.adresse_fiscale || ownerInfo?.adresse || formData?.adresse || dossier?.address || '',
    codePostal: ownerInfo?.code_postal || formData?.code_postal || dossier?.postal_code || '',
    ville: ownerInfo?.ville || formData?.ville || dossier?.city || '',
    numeroFiscal: ownerDetails?.numero_fiscal || '',
    dateNaissance: ownerDetails?.date_naissance || '',
    statutPropriete: ownerDetails?.statut_propriete || 'unique',
    mandateSignedAt: ownerDetails?.mandate_signed_at || '',
    mandateSignatureIp: ownerDetails?.mandate_signature_ip || ''
  };

  return `
${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.adresse}
${owner.codePostal} ${owner.ville}

                                        Direction Départementale des Finances Publiques
                                        Service des Impôts des Particuliers
                                        Département ${departement}

                                        ${owner.ville}, le ${dateLettre}

Objet : DEMANDE D'EXONÉRATION DE TAXE FONCIÈRE
        Suite à travaux de rénovation énergétique
        Articles 1383-0 B et 1383-0 B bis du CGI

N° fiscal : ${owner.numeroFiscal || 'Voir mandat ci-joint'}
Réf. dossier : ${referenceInterne}

═══════════════════════════════════════════════════════════════════════════════

Madame, Monsieur le Directeur,

─────────────────────────────────────────────────────────────────────────────────
I. IDENTIFICATION DU DEMANDEUR
─────────────────────────────────────────────────────────────────────────────────

Le soussigné :
• ${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.dateNaissance ? `• Né(e) le ${formatDate(owner.dateNaissance)}` : ''}
${owner.numeroFiscal ? `• N° fiscal : ${owner.numeroFiscal}` : ''}
• Statut de propriété : ${STATUT_LABELS[owner.statutPropriete] || 'Propriétaire unique'}

agissant par l'intermédiaire de son mandataire dûment habilité,
la société MaTaxeFoncière.fr, conformément au mandat de représentation
signé électroniquement le ${formatDate(owner.mandateSignedAt)},

a l'honneur de solliciter une exonération de taxe foncière suite à la réalisation
de travaux de rénovation énergétique éligibles, concernant le bien situé :

${formData.adresse || dossier.address || ''}
${formData.code_postal || dossier.postal_code || ''} ${formData.ville || dossier.city || ''}

─────────────────────────────────────────────────────────────────────────────────
II. ÉLIGIBILITÉ À L'EXONÉRATION (Art. 1383-0-B et 1383-0-B bis CGI)
─────────────────────────────────────────────────────────────────────────────────

1. CONDITIONS D'ANCIENNETÉ REMPLIES

   Année de construction du logement : ${anneeConstruction || 'Non renseignée'}
   ${anciennete > 0 ? `Ancienneté au 1er janvier ${currentYear} : ${anciennete} ans` : ''}
   Condition requise (> 10 ans) : ${anciennete > 10 ? 'SATISFAITE' : anciennete > 0 ? 'NON SATISFAITE' : 'À VÉRIFIER'}

2. TRAVAUX ÉLIGIBLES RÉALISÉS (Art. 278-0 bis A CGI)

${travauxData.travauxRealises?.length > 0 ? 
  travauxData.travauxRealises.map((t: string) => `   • ${TRAVAUX_LABELS[t] || t.replace(/_/g, ' ')} (éligible RGE)`).join('\n') 
  : '   • Travaux de rénovation énergétique (voir justificatifs joints)'}

3. SEUIL DE DÉPENSES ATTEINT

   Montant total des dépenses : ${montantDepenses.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
   
   Seuil applicable (1 an) : 10 000 € - ${montantDepenses >= 10000 ? 'SATISFAIT' : 'NON ATTEINT'}
   Seuil applicable (3 ans) : 15 000 € - ${montantDepenses >= 15000 ? 'SATISFAIT' : 'NON ATTEINT'}

─────────────────────────────────────────────────────────────────────────────────
III. ÉCONOMIE PROJETÉE
─────────────────────────────────────────────────────────────────────────────────

• Taxe foncière actuelle :       ${taxeActuelle.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an
• Taux d'exonération demandé :   ${pourcentageEcart}%
• Économie annuelle estimée :    ${(ecart / 3).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an
• Économie totale sur 3 ans :    ${ecart.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}

─────────────────────────────────────────────────────────────────────────────────
IV. DEMANDE D'EXONÉRATION
─────────────────────────────────────────────────────────────────────────────────

Nous sollicitons l'application de l'exonération de taxe foncière :

• Pour une durée de 3 ans à compter de l'année ${currentYear + 1}
• Au taux de ${pourcentageEcart}% conformément à la délibération de la collectivité locale

─────────────────────────────────────────────────────────────────────────────────
V. PIÈCES JOINTES
─────────────────────────────────────────────────────────────────────────────────

1. Mandat de représentation signé électroniquement
2. Justificatifs des travaux réalisés (factures, attestations RGE)
3. Copie de l'avis d'imposition taxe foncière
4. Délibération de la collectivité locale (si disponible)

═══════════════════════════════════════════════════════════════════════════════

Fait à ${owner.ville || dossier.city || ''}, le ${dateLettre}

LE PROPRIÉTAIRE, représenté par mandataire :
${owner.civilite} ${owner.prenom} ${owner.nom}
${owner.adresse}
${owner.codePostal} ${owner.ville}
${owner.dateNaissance ? `Né(e) le : ${formatDate(owner.dateNaissance)}` : ''}
${owner.numeroFiscal ? `N° fiscal : ${owner.numeroFiscal}` : ''}

LE MANDATAIRE :
MaTaxeFoncière.fr
Service d'assistance aux réclamations fiscales
Référence dossier : ${referenceInterne}
Site internet : www.mataxefonciere.fr

─────────────────────────────────────────────────────────────────────────────────
La présente demande est déposée par le mandataire agréé MaTaxeFoncière.fr,
habilité par mandat de représentation signé électroniquement le ${formatDate(owner.mandateSignedAt)}.
${owner.mandateSignatureIp ? `(IP: ${owner.mandateSignatureIp})` : ''}
Conformément à l'article R*190-1 du LPF, le mandataire est autorisé à effectuer
toutes démarches auprès de l'administration fiscale au nom et pour le compte du mandant.
─────────────────────────────────────────────────────────────────────────────────

Document généré par MaTaxeFoncière.fr | Référence : ${referenceInterne}
`;
}

serve(handler);
