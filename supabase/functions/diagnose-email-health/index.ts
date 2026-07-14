import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/**
 * Diagnostic de santé de la chaîne d'envoi d'emails (Resend).
 * Admin uniquement. Vérifie, depuis l'environnement d'exécution réel :
 *   1. la présence de RESEND_API_KEY dans les secrets ;
 *   2. la validité de la clé (GET /api-keys — 401 = clé révoquée/invalide,
 *      cas qui ne laisse AUCUNE trace dans les logs Resend) ;
 *   3. le statut de vérification des domaines d'envoi (GET /domains) ;
 *   4. optionnellement (body { sendTest: true }) un envoi réel vers
 *      l'adresse de l'admin authentifié.
 *
 * Ne renvoie jamais la clé : seul un suffixe masqué est exposé.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_API = "https://api.resend.com";
const EXPECTED_DOMAIN = "ma-taxe-fonciere.fr";

interface Check {
  name: string;
  ok: boolean;
  detail: string;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // --- Auth : JWT valide + rôle admin (même pattern qu'admin-create-prospect)
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return json({ error: "Unauthorized" }, 401);
    }

    const { data: adminRoleData } = await supabase
      .from("user_roles")
      .select("id")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!adminRoleData) {
      return json({ error: "Forbidden — admin uniquement" }, 403);
    }

    const sendTest = (await req.json().catch(() => ({})))?.sendTest === true;

    const checks: Check[] = [];
    const verdict: string[] = [];

    // --- 1. Secret configuré ?
    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";
    if (!resendKey) {
      checks.push({
        name: "secret_configure",
        ok: false,
        detail: "RESEND_API_KEY est ABSENT des secrets du projet Supabase.",
      });
      verdict.push(
        "Cause racine : RESEND_API_KEY n'est pas configuré. Ajouter le secret dans Supabase (Dashboard → Edge Functions → Secrets) puis redéployer n'est PAS nécessaire — les fonctions le lisent à chaque exécution.",
      );
      return json({ ok: false, checks, verdict });
    }
    const masked = `${resendKey.slice(0, 6)}…(${resendKey.length} car.)`;
    checks.push({
      name: "secret_configure",
      ok: true,
      detail: `RESEND_API_KEY présent : ${masked}`,
    });

    // --- 2. Clé valide ? (une clé révoquée = requêtes rejetées en 401 AVANT
    //        d'être loggées côté Resend — c'est le scénario « aucun log »)
    const keyResp = await fetch(`${RESEND_API}/api-keys`, {
      headers: { Authorization: `Bearer ${resendKey}` },
    });
    if (keyResp.status === 401 || keyResp.status === 403) {
      checks.push({
        name: "cle_valide",
        ok: false,
        detail: `L'API Resend rejette la clé (HTTP ${keyResp.status}). Clé révoquée, supprimée ou appartenant à un autre compte/équipe.`,
      });
      verdict.push(
        "Cause racine : la clé API Resend est INVALIDE. C'est cohérent avec l'absence totale de logs dans le dashboard Resend (les requêtes non authentifiées n'y apparaissent pas). Régénérer une clé sur resend.com (API Keys → Create), puis mettre à jour le secret RESEND_API_KEY dans Supabase.",
      );
      return json({ ok: false, checks, verdict });
    }
    checks.push({
      name: "cle_valide",
      ok: keyResp.ok,
      detail: keyResp.ok
        ? "La clé est acceptée par l'API Resend."
        : `Réponse inattendue de Resend : HTTP ${keyResp.status}.`,
    });

    // --- 3. Statut des domaines d'envoi
    const domResp = await fetch(`${RESEND_API}/domains`, {
      headers: { Authorization: `Bearer ${resendKey}` },
    });
    let domainVerified = false;
    if (domResp.ok) {
      const { data: domains } = await domResp.json() as {
        data?: { name: string; status: string; region?: string }[];
      };
      const list = domains ?? [];
      const expected = list.find((d) => d.name === EXPECTED_DOMAIN);
      if (!expected) {
        checks.push({
          name: "domaine_verifie",
          ok: false,
          detail: `Le domaine ${EXPECTED_DOMAIN} n'existe pas dans ce compte Resend. Domaines présents : ${list.map((d) => `${d.name} (${d.status})`).join(", ") || "aucun"}.`,
        });
        verdict.push(
          `Cause racine probable : la clé appartient à un compte/une équipe Resend où ${EXPECTED_DOMAIN} n'est pas enregistré. Tous les envois avec un expéditeur @${EXPECTED_DOMAIN} sont refusés.`,
        );
      } else {
        domainVerified = expected.status === "verified";
        checks.push({
          name: "domaine_verifie",
          ok: domainVerified,
          detail: `${EXPECTED_DOMAIN} : statut « ${expected.status} »${expected.region ? ` (région ${expected.region})` : ""}.`,
        });
        if (!domainVerified) {
          verdict.push(
            `Cause racine probable : le domaine ${EXPECTED_DOMAIN} n'est plus « verified » (statut actuel : ${expected.status}). Vérifier les enregistrements DNS exigés par Resend (DKIM resend._domainkey, SPF/MX sur le sous-domaine send) chez le registrar, puis relancer la vérification dans le dashboard Resend.`,
          );
        }
      }
    } else {
      checks.push({
        name: "domaine_verifie",
        ok: false,
        detail: `Impossible de lister les domaines : HTTP ${domResp.status}.`,
      });
    }

    // --- 4. Envoi test réel (optionnel)
    if (sendTest && user.email) {
      const sendResp = await fetch(`${RESEND_API}/emails`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: `MaTaxeFoncière <noreply@${EXPECTED_DOMAIN}>`,
          to: [user.email],
          subject: "✅ Test de santé Resend — MaTaxeFoncière.fr",
          html: `<p>Cet email confirme que la chaîne d'envoi Resend fonctionne de nouveau.<br>Diagnostic déclenché par ${user.email} le ${new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" })}.</p>`,
        }),
      });
      const sendBody = await sendResp.json().catch(() => ({}));
      checks.push({
        name: "envoi_test",
        ok: sendResp.ok,
        detail: sendResp.ok
          ? `Email test envoyé à ${user.email} (id: ${sendBody?.id ?? "?"}). Vérifier la réception (et les spams).`
          : `Échec de l'envoi test : HTTP ${sendResp.status} — ${JSON.stringify(sendBody).slice(0, 300)}`,
      });
      if (!sendResp.ok) {
        verdict.push(
          "L'envoi test a échoué alors que la clé est valide : lire le détail ci-dessus (domaine non vérifié, quota du plan atteint, ou compte suspendu).",
        );
      }
    }

    const allOk = checks.every((c) => c.ok);
    if (allOk) {
      verdict.push(
        "Tous les contrôles passent : la chaîne Resend est opérationnelle. Si des emails manquent encore, le problème est en amont (fonction non appelée, erreur avant l'appel Resend — consulter les logs Supabase Edge Functions).",
      );
    }

    console.log("[diagnose-email-health]", JSON.stringify({ by: user.email, checks }));
    return json({ ok: allOk, checks, verdict });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[diagnose-email-health]", message);
    return json({ error: message }, 500);
  }
});
