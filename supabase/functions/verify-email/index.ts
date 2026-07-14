import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const handler = async (req: Request): Promise<Response> => {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return new Response(
`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Token manquant</title>
<style>
body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
.error { color: #e74c3c; font-size: 20px; }
</style>
</head>
<body>
<h1 class="error">Token de v&eacute;rification manquant</h1>
<p>Le lien de v&eacute;rification est invalide.</p>
</body>
</html>`,
        {
          status: 400,
          headers: { 
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Content-Type-Options': 'nosniff'
          },
        }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("🔍 Looking for dossier with token:", token);

    // Find dossier with this token
    const { data: dossier, error: fetchError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, verification_token_expires_at')
      .eq('verification_token', token)
      .single();

    console.log("📋 Query result:", { dossier: dossier?.id, error: fetchError });

    if (fetchError || !dossier) {
      console.error("❌ Dossier not found or error:", fetchError);
      return new Response(
`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Token invalide</title>
<style>
body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
.error { color: #e74c3c; font-size: 20px; }
</style>
</head>
<body>
<h1 class="error">Token de v&eacute;rification invalide</h1>
<p>Ce lien de v&eacute;rification n'est pas valide ou a d&eacute;j&agrave; &eacute;t&eacute; utilis&eacute;.</p>
</body>
</html>`,
        {
          status: 404,
          headers: { 
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Content-Type-Options': 'nosniff'
          },
        }
      );
    }

    // Check if token is expired
    const expiresAt = new Date(dossier.verification_token_expires_at);
    const now = new Date();
    console.log("⏰ Token expiry check:", { expiresAt, now, isExpired: expiresAt < now });
    
    if (expiresAt < now) {
      return new Response(
`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Token expir&eacute;</title>
<style>
body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
.error { color: #e74c3c; font-size: 20px; }
</style>
</head>
<body>
<h1 class="error">Lien de v&eacute;rification expir&eacute;</h1>
<p>Ce lien de v&eacute;rification a expir&eacute;. Veuillez soumettre une nouvelle demande.</p>
</body>
</html>`,
        {
          status: 410,
          headers: { 
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Content-Type-Options': 'nosniff'
          },
        }
      );
    }

    // Update dossier to mark email as verified
    console.log("📝 Updating dossier to mark as verified:", dossier.id);
    const { error: updateError } = await supabase
      .from('dossiers_taxe_fonciere')
      .update({
        email_verified: true,
        verification_token: null,
        verification_token_expires_at: null,
      })
      .eq('id', dossier.id);

    if (updateError) {
      console.error("❌ Error updating dossier:", updateError);
      throw updateError;
    }

    console.log("✅ Email verified successfully for dossier:", dossier.id);

    // Launch tax analysis now that email is verified
    console.log("🚀 Launching property tax analysis...");
    try {
      const analysisResponse = await fetch(`${supabaseUrl}/functions/v1/analyze-property-tax`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify({
          propertyId: dossier.id,
          userId: null
        })
      });
      
      const analysisResult = await analysisResponse.json();
      console.log("📊 Analysis result:", analysisResult);

      // Send analysis results email
      console.log("📧 Sending analysis results email...");
      try {
        const emailResponse = await fetch(`${supabaseUrl}/functions/v1/send-analysis-results`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseKey}`
          },
          body: JSON.stringify({
            dossierId: dossier.id
          })
        });
        
        const emailResult = await emailResponse.json();
        console.log("✅ Analysis results email sent:", emailResult);
      } catch (emailError) {
        console.error("❌ Error sending analysis results email:", emailError);
        // Don't fail the verification if email fails
      }
    } catch (analysisError) {
      console.error("❌ Error launching analysis:", analysisError);
      // Don't fail the verification if analysis fails
    }

    // Return success page
    const htmlContent = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Email verifie avec succes</title>
<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: linear-gradient(135deg, hsl(262.1 83.3% 57.8%) 0%, hsl(263 70% 50.4%) 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.container {
  background: white;
  border-radius: 16px;
  padding: 48px 40px;
  max-width: 560px;
  width: 100%;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0,0,0,0.15);
  animation: slideUp 0.4s ease-out;
}
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.success-icon {
  width: 96px;
  height: 96px;
  margin: 0 auto 24px;
  background: linear-gradient(135deg, hsl(142.1 76.2% 36.3%) 0%, hsl(142.1 70.6% 45.3%) 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: scaleIn 0.5s ease-out 0.2s both;
}
@keyframes scaleIn {
  from {
    transform: scale(0);
  }
  to {
    transform: scale(1);
  }
}
.checkmark {
  width: 48px;
  height: 48px;
  stroke: white;
  stroke-width: 3;
  stroke-linecap: round;
  fill: none;
  animation: drawCheck 0.5s ease-out 0.4s both;
}
@keyframes drawCheck {
  from {
    stroke-dasharray: 0, 100;
  }
  to {
    stroke-dasharray: 100, 100;
  }
}
h1 {
  color: hsl(222.2 84% 4.9%);
  margin-bottom: 16px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
}
.subtitle {
  color: hsl(215.4 16.3% 46.9%);
  font-size: 18px;
  margin-bottom: 32px;
  line-height: 1.6;
}
.info-box {
  background: hsl(210 40% 96.1%);
  border: 1px solid hsl(214.3 31.8% 91.4%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 32px;
  text-align: left;
}
.info-item {
  display: flex;
  align-items: start;
  gap: 12px;
  margin-bottom: 12px;
}
.info-item:last-child {
  margin-bottom: 0;
}
.info-icon {
  width: 20px;
  height: 20px;
  color: hsl(262.1 83.3% 57.8%);
  flex-shrink: 0;
  margin-top: 2px;
}
.info-text {
  color: hsl(222.2 84% 4.9%);
  font-size: 15px;
  line-height: 1.5;
}
.cta-button {
  display: inline-block;
  background: linear-gradient(135deg, hsl(262.1 83.3% 57.8%) 0%, hsl(263 70% 50.4%) 100%);
  color: white;
  text-decoration: none;
  padding: 14px 32px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 16px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 4px 12px hsla(262.1 83.3% 57.8% / 0.3);
}
.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px hsla(262.1 83.3% 57.8% / 0.4);
}
.footer-text {
  margin-top: 24px;
  color: hsl(215.4 16.3% 46.9%);
  font-size: 14px;
  line-height: 1.5;
}
@media (max-width: 640px) {
  .container {
    padding: 32px 24px;
  }
  h1 {
    font-size: 26px;
  }
  .subtitle {
    font-size: 16px;
  }
}
</style>
</head>
<body>
<div class="container">
  <div class="success-icon">
    <svg class="checkmark" viewBox="0 0 52 52">
      <path d="M14 27l10 10 20-20" />
    </svg>
  </div>
  
  <h1>Votre compte est activ&eacute; !</h1>
  
  <p class="subtitle">
    Votre adresse email a &eacute;t&eacute; v&eacute;rifi&eacute;e avec succ&egrave;s. Nous avons cr&eacute;&eacute; votre compte et lanc&eacute; l'analyse de votre taxe fonci&egrave;re.
  </p>
  
  <div class="info-box">
    <div class="info-item">
      <svg class="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span class="info-text">Votre dossier est en cours d'analyse automatique</span>
    </div>
    <div class="info-item">
      <svg class="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
      <span class="info-text">Vous recevrez les r&eacute;sultats par email sous 72h maximum</span>
    </div>
    <div class="info-item">
      <svg class="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
      <span class="info-text">Vos donn&eacute;es sont s&eacute;curis&eacute;es et confidentielles</span>
    </div>
  </div>
  
  <a href="https://gcncihpqwugcshmgxfwe.lovable.app/" class="cta-button">
    Retour &agrave; l'accueil
  </a>
  
  <p class="footer-text">
    Vous avez des questions ? R&eacute;pondez simplement &agrave; l'email de confirmation que vous avez re&ccedil;u.
  </p>
</div>
</body>
</html>`;

    return new Response(htmlContent, {
      status: 200,
      headers: { 
        'Content-Type': 'text/html; charset=UTF-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff'
      },
    });
  } catch (error: any) {
    console.error("Error in verify-email function:", error);
    return new Response(
`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Erreur</title>
<style>
body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
.error { color: #e74c3c; font-size: 20px; }
</style>
</head>
<body>
<h1 class="error">Une erreur s'est produite</h1>
<p>Veuillez r&eacute;essayer plus tard ou contacter le support.</p>
</body>
</html>`,
      {
        status: 500,
        headers: { 
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'X-Content-Type-Options': 'nosniff'
        },
      }
    );
  }
};

serve(handler);
