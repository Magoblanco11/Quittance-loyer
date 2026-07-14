import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@4.1.2";

const ADMIN_EMAIL = "nicolas.trochoux@gmail.com";
const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotifyCalcAdminRequest {
  address: string;
  city: string;
  postalCode: string;
  email?: string | null;
  categorie?: string | null;
  etat_entretien?: string | null;
  taxYear?: number | null;
  taxe_fonciere_actuelle?: number | null;
  taxe_fonciere_estimee: number;
  vlc_1970?: number | null;
  vlc_actualisee: number;
  surface_ponderee_totale: number;
  tarif_m2?: number | null;
  surpaiement_potentiel: boolean;
  difference?: number | null;
  propertyType?: string | null;
  taxes?: {
    communale?: number;
    taux_communal?: number;
    intercommunale?: number;
    taux_intercommunal?: number;
    teom?: number;
    gemapi?: number;
    tse?: number;
    frais_gestion?: number;
  } | null;
}

function fmt(n: number | null | undefined, decimals = 0): string {
  if (n == null) return "—";
  return n.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function pct(n: number | null | undefined): string {
  if (n == null) return "—";
  return (n * 100).toFixed(2).replace(".", ",") + " %";
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth: validate the Authorization header is a real Supabase JWT
    // (accept anon JWT since public VLC form callers may not be signed in,
    // but reject arbitrary strings)
    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const anonClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );
    // getUser() returns null user for anon JWT but errors on invalid tokens
    const { error: jwtErr } = await anonClient.auth.getUser();
    const token = authHeader.replace("Bearer ", "");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    if (jwtErr && token !== anonKey) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }


    const body: NotifyCalcAdminRequest = await req.json();
    const { address, city, postalCode, email, categorie, etat_entretien, taxYear,
            taxe_fonciere_actuelle, taxe_fonciere_estimee, vlc_1970, vlc_actualisee,
            surface_ponderee_totale, tarif_m2, surpaiement_potentiel, difference,
            propertyType, taxes } = body;

    // ─── Persistance prospect EN PREMIER ───────────────────────────────────
    // Une notification email ne doit jamais bloquer une écriture métier critique :
    // on enregistre le prospect surtaxé AVANT d'envoyer l'email admin, sinon une
    // panne Resend (clé révoquée, domaine non vérifié…) fait perdre le lead — c'est
    // le seul chemin d'écriture d'un prospect non authentifié. Bypass RLS via service
    // role ; endpoint accepte le JWT anon (formulaire VLC public), donc on valide les
    // entrées et on déduplique sur (email, address).
    if (
      surpaiement_potentiel && email && EMAIL_REGEX.test(email) &&
      address && postalCode && city &&
      taxe_fonciere_actuelle != null && difference != null
    ) {
      try {
        const supabase = createClient(
          Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        );

        // Dédup : ne pas recréer un prospect déjà enregistré pour ce couple
        // email + adresse (évite le flood de lignes sur appels répétés).
        const { data: existing } = await supabase
          .from("dossiers_taxe_fonciere")
          .select("id")
          .eq("email", email)
          .eq("address", address)
          .is("user_id", null)
          .limit(1)
          .maybeSingle();

        if (existing) {
          console.log("[notify-calc-admin] prospect already exists, skipping insert:", existing.id);
        } else {
          await supabase.from("dossiers_taxe_fonciere").insert({
            email,
            address,
            city,
            postal_code: postalCode,
            status: "analyzed",
            email_verified: true,
            user_id: null,
            current_tax_amount: taxe_fonciere_actuelle,
            tax_year: taxYear ?? null,
            property_type: propertyType ?? null,
            etat_entretien: etat_entretien ?? null,
            living_area: surface_ponderee_totale,
            annexe_surfaces: {
              rvl_result: {
                totalDifference: difference,
                taxActuelle: taxe_fonciere_actuelle,
                taxe_fonciere_estimee: taxe_fonciere_estimee,
                taxEstimee: taxe_fonciere_estimee,
                vlc1970: vlc_1970 ?? null,
                vlcActualisee: vlc_actualisee,
                baseImposition: vlc_actualisee * 0.5,
                ...(taxes ?? {}),
              },
            },
          });
        }
      } catch (dbErr) {
        // Log mais ne bloque pas : l'email admin reste tenté ci-dessous.
        console.error("[notify-calc-admin] prospect insert failed:", dbErr);
      }
    }

    // ─── Notification email admin (best-effort) ────────────────────────────
    // Le prospect est déjà persisté : un échec Resend remonte en erreur (monitoring)
    // sans faire perdre le lead.
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");
    const resend = new Resend(resendKey);

    const adresseBien = `${address}, ${postalCode} ${city}`.trim();
    const now = new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

    const badgeColor = surpaiement_potentiel ? "#c53030" : "#2f855a";
    const badgeLabel = surpaiement_potentiel ? "⚠️ Surpaiement potentiel" : "✅ Pas de surpaiement";

    const rowStyle = "padding: 6px 12px; border-bottom: 1px solid #e2e8f0;";
    const labelStyle = "color: #4a5568; font-size: 13px; width: 220px;";
    const valueStyle = "color: #1a202c; font-size: 13px; font-weight: 600;";

    const taxesRows = taxes ? [
      taxes.communale != null ? `<tr><td style="${rowStyle} ${labelStyle}">Taxe communale (${pct(taxes.taux_communal)})</td><td style="${rowStyle} ${valueStyle}">${fmt(taxes.communale)} €</td></tr>` : "",
      taxes.intercommunale != null ? `<tr><td style="${rowStyle} ${labelStyle}">Taxe intercommunale (${pct(taxes.taux_intercommunal)})</td><td style="${rowStyle} ${valueStyle}">${fmt(taxes.intercommunale)} €</td></tr>` : "",
      taxes.teom != null ? `<tr><td style="${rowStyle} ${labelStyle}">TEOM (ordures ménagères)</td><td style="${rowStyle} ${valueStyle}">${fmt(taxes.teom)} €</td></tr>` : "",
      taxes.gemapi != null ? `<tr><td style="${rowStyle} ${labelStyle}">GEMAPI</td><td style="${rowStyle} ${valueStyle}">${fmt(taxes.gemapi)} €</td></tr>` : "",
      taxes.tse != null ? `<tr><td style="${rowStyle} ${labelStyle}">TSE (taxe spéciale équipement)</td><td style="${rowStyle} ${valueStyle}">${fmt(taxes.tse)} €</td></tr>` : "",
      taxes.frais_gestion != null ? `<tr><td style="${rowStyle} ${labelStyle}">Frais de gestion</td><td style="${rowStyle} ${valueStyle}">${fmt(taxes.frais_gestion)} €</td></tr>` : "",
    ].filter(Boolean).join("") : "";

    const html = `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: Arial, sans-serif; font-size: 14px; color: #222; margin: 0; padding: 20px; background: #f7fafc;">
  <div style="max-width: 640px; margin: 0 auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.08);">

    <div style="background: #1a365d; color: white; padding: 20px 24px;">
      <h2 style="margin: 0; font-size: 18px;">Nouvelle analyse VLC</h2>
      <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.8;">${now}</p>
    </div>

    <div style="padding: 20px 24px;">

      <div style="background: ${badgeColor}; color: white; display: inline-block; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: bold; margin-bottom: 20px;">
        ${badgeLabel}${surpaiement_potentiel && difference != null ? ` — écart : ${fmt(difference)} €` : ""}
      </div>

      <!-- Bien -->
      <h3 style="font-size: 14px; color: #2d3748; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Bien</h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr><td style="${rowStyle} ${labelStyle}">Adresse</td><td style="${rowStyle} ${valueStyle}">${adresseBien}</td></tr>
        ${email ? `<tr><td style="${rowStyle} ${labelStyle}">Email propriétaire</td><td style="${rowStyle} ${valueStyle}">${email}</td></tr>` : ""}
        ${categorie ? `<tr><td style="${rowStyle} ${labelStyle}">Catégorie</td><td style="${rowStyle} ${valueStyle}">${categorie}</td></tr>` : ""}
        ${etat_entretien ? `<tr><td style="${rowStyle} ${labelStyle}">État d'entretien</td><td style="${rowStyle} ${valueStyle}">${etat_entretien}</td></tr>` : ""}
        ${taxYear ? `<tr><td style="${rowStyle} ${labelStyle}">Année fiscale</td><td style="${rowStyle} ${valueStyle}">${taxYear}</td></tr>` : ""}
      </table>

      <!-- Calcul VLC -->
      <h3 style="font-size: 14px; color: #2d3748; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Calcul VLC</h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr><td style="${rowStyle} ${labelStyle}">Surface pondérée totale</td><td style="${rowStyle} ${valueStyle}">${fmt(surface_ponderee_totale, 2)} m²</td></tr>
        ${tarif_m2 != null ? `<tr><td style="${rowStyle} ${labelStyle}">Tarif €/m² (catégorie)</td><td style="${rowStyle} ${valueStyle}">${fmt(tarif_m2, 2)} €/m²</td></tr>` : ""}
        ${vlc_1970 != null ? `<tr><td style="${rowStyle} ${labelStyle}">VLC 1970</td><td style="${rowStyle} ${valueStyle}">${fmt(vlc_1970, 2)} €</td></tr>` : ""}
        <tr><td style="${rowStyle} ${labelStyle}">VLC actualisée (RVL)</td><td style="${rowStyle} ${valueStyle}">${fmt(vlc_actualisee, 2)} €</td></tr>
        <tr><td style="${rowStyle} ${labelStyle}">Base d'imposition (× 0,5)</td><td style="${rowStyle} ${valueStyle}">${fmt(vlc_actualisee * 0.5, 2)} €</td></tr>
      </table>

      <!-- Comparaison taxes -->
      <h3 style="font-size: 14px; color: #2d3748; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Taxes</h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        ${taxesRows}
        <tr style="background: #ebf8ff;">
          <td style="${rowStyle} ${labelStyle} font-weight: bold;">Taxe foncière estimée (total)</td>
          <td style="${rowStyle} ${valueStyle} color: #2b6cb0;">${fmt(taxe_fonciere_estimee)} €</td>
        </tr>
        ${taxe_fonciere_actuelle != null ? `
        <tr><td style="${rowStyle} ${labelStyle}">Taxe foncière déclarée par l'utilisateur</td><td style="${rowStyle} ${valueStyle}">${fmt(taxe_fonciere_actuelle)} €</td></tr>
        ${difference != null ? `<tr style="background: ${surpaiement_potentiel ? "#fff5f5" : "#f0fff4"};"><td style="${rowStyle} ${labelStyle} font-weight: bold;">Écart (actuelle − estimée)</td><td style="${rowStyle} ${valueStyle} color: ${surpaiement_potentiel ? "#c53030" : "#2f855a"};">${difference > 0 ? "+" : ""}${fmt(difference)} €</td></tr>` : ""}
        ` : ""}
      </table>

    </div>

    <div style="padding: 12px 24px; background: #f7fafc; font-size: 12px; color: #718096; border-top: 1px solid #e2e8f0;">
      MaTaxeFoncière.fr — notification interne automatique
    </div>
  </div>
</body>
</html>`;

    const { error } = await resend.emails.send({
      from: `"MaTaxeFoncière.fr" <${FROM_EMAIL}>`,
      to: ADMIN_EMAIL,
      subject: `[Analyse] ${adresseBien}${surpaiement_potentiel ? ` — surpaiement ${fmt(difference)} €` : ""}`,
      html,
    });

    if (error) throw new Error(`Resend error: ${JSON.stringify(error)}`);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[notify-calc-admin]", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
