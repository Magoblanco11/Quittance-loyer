import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { OTPVerification } from "@/components/auth/OTPVerification";
import { z } from "zod";
import { Loader2, Mail } from "lucide-react";
import type { User, Session } from "@supabase/supabase-js";
import { SEOHead } from "@/components/SEOHead";

const emailSchema = z.string().email("Email invalide").max(255, "Email trop long");

type AuthStep = 'email' | 'otp';

export default function Auth() {
  const [step, setStep] = useState<AuthStep>('email');
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';
  const safeRedirect = redirectTo.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : '/';

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session) {
          navigate(safeRedirect);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setCheckingAuth(false);
      if (session) {
        navigate(safeRedirect);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setErrors({ email: result.error.errors[0].message });
      return;
    }

    setLoading(true);
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: true,
          emailRedirectTo: redirectUrl,
        }
      });

      if (error) {
        if (error.message.includes("rate")) {
          toast.error("Trop de demandes. Veuillez patienter quelques minutes.");
        } else {
          toast.error(error.message);
        }
        return;
      }

      toast.success("Code envoyé ! Vérifiez votre boîte mail.");
      setStep('otp');
    } catch {
      toast.error("Erreur lors de l'envoi du code");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: redirectUrl,
      }
    });

    if (error) {
      throw error;
    }
  };

  const handleVerified = async (verifiedUser: User) => {
    navigate(safeRedirect);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle pt-16">
      <SEOHead title="Connexion — MaTaxeFoncière" description="Connectez-vous à votre espace personnel MaTaxeFoncière pour suivre vos dossiers de contestation de taxe foncière." noindex />
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          <Card className="shadow-elegant">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Accès à votre espace</CardTitle>
              <CardDescription>
                {step === 'email' && "Entrez votre email pour recevoir un code de connexion"}
                {step === 'otp' && "Saisissez le code reçu par email"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {step === 'email' && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="votre@email.com"
                        className={`pl-10 ${errors.email ? 'border-destructive' : ''}`}
                        required
                      />
                    </div>
                    {errors.email && <p className="text-destructive text-sm mt-1">{errors.email}</p>}
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Envoi du code...
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 mr-2" />
                        Recevoir mon code de connexion
                      </>
                    )}
                  </Button>

                </form>
              )}

              {step === 'otp' && (
                <OTPVerification
                  email={email}
                  onVerified={handleVerified}
                  onBack={() => setStep('email')}
                  onResend={handleResendOtp}
                />
              )}

            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
