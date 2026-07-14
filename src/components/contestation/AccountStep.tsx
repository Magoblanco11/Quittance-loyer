import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle2, Mail, RefreshCw, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { EmailInput } from "@/components/ui/EmailInput";
import { validateEmail } from "@/lib/emailValidationSchema";
import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "@/components/ui/input-otp";
import type { User, Session } from "@supabase/supabase-js";

interface AccountStepProps {
  onNext: () => void;
  dossierId: string;
}

type AuthStep = 'email' | 'otp';

export function AccountStep({ onNext, dossierId }: AccountStepProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [step, setStep] = useState<AuthStep>('email');
  const [submitting, setSubmitting] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [canResend, setCanResend] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
  });

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        
        if (currentSession?.user) {
          setTimeout(() => {
            linkDossierToUser(currentSession.user.id);
          }, 0);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      setSession(existingSession);
      setUser(existingSession?.user ?? null);
      setLoading(false);
      
      if (existingSession?.user) {
        linkDossierToUser(existingSession.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [dossierId]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && !canResend) {
      setCanResend(true);
    }
  }, [countdown, canResend]);

  useEffect(() => {
    // Auto-submit when 6 digits are entered
    if (otpCode.length === 6 && step === 'otp') {
      handleVerifyOtp();
    }
  }, [otpCode, step]);

  const linkDossierToUser = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('dossiers_taxe_fonciere')
        .update({ user_id: userId, status: 'account_created' })
        .eq('id', dossierId)
        .is('user_id', null);
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error linking dossier:', error);
      }
    } catch (error) {
      console.error('Error linking dossier:', error);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate email before submission
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) {
      toast({
        variant: "destructive",
        title: "Email invalide",
        description: emailValidation.error || "Veuillez entrer une adresse email valide"
      });
      return;
    }
    
    setSubmitting(true);

    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signInWithOtp({
        email: formData.email.trim(),
        options: {
          shouldCreateUser: true,
          emailRedirectTo: redirectUrl,
        }
      });

      if (error) {
        if (error.message.includes("rate")) {
          toast({
            variant: "destructive",
            title: "Trop de demandes",
            description: "Veuillez patienter quelques minutes avant de réessayer."
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Code envoyé !",
        description: "Vérifiez votre boîte mail pour le code de connexion."
      });
      setStep('otp');
      setCountdown(60);
      setCanResend(false);
    } catch (error: any) {
      console.error('Auth error:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Une erreur est survenue"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.length !== 6) return;
    
    setVerifying(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: formData.email.trim(),
        token: otpCode,
        type: 'email'
      });

      if (error) {
        if (error.message.includes("expired") || error.message.includes("invalid")) {
          toast({
            variant: "destructive",
            title: "Code invalide",
            description: "Le code est incorrect ou expiré. Veuillez réessayer."
          });
        } else if (error.message.includes("rate")) {
          toast({
            variant: "destructive",
            title: "Trop de tentatives",
            description: "Veuillez patienter quelques minutes."
          });
        } else {
          toast({
            variant: "destructive",
            title: "Erreur",
            description: error.message
          });
        }
        setOtpCode("");
        return;
      }

      if (data.user) {
        await linkDossierToUser(data.user.id);
        toast({
          title: "Connexion réussie",
          description: "Vous êtes maintenant connecté"
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Erreur de vérification"
      });
      setOtpCode("");
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    
    setSubmitting(true);
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signInWithOtp({
        email: formData.email.trim(),
        options: {
          shouldCreateUser: true,
          emailRedirectTo: redirectUrl,
        }
      });

      if (error) throw error;

      toast({
        title: "Code renvoyé !",
        description: "Vérifiez votre boîte mail."
      });
      setCountdown(60);
      setCanResend(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de renvoyer le code"
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    return (
      <Card className="shadow-elegant">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-primary/10">
              <CheckCircle2 className="w-12 h-12 text-primary" />
            </div>
          </div>
          <CardTitle>Compte vérifié</CardTitle>
          <CardDescription>
            Vous êtes connecté en tant que <strong>{user.email}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onNext} className="w-full" size="lg">
            Continuer
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="w-6 h-6" />
          {step === 'email' && "Connexion par email"}
          {step === 'otp' && "Vérification du code"}
        </CardTitle>
        <CardDescription>
          {step === 'email' && "Entrez votre email pour recevoir un code de connexion"}
          {step === 'otp' && "Saisissez le code à 6 chiffres envoyé par email"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {step === 'email' && (
          <>
            <form onSubmit={handleSendOtp} className="space-y-4">
              <EmailInput
                id="email"
                label="Email"
                value={formData.email}
                onChange={(value) => setFormData({ ...formData, email: value })}
                required
                showValidation={true}
                helperText="Un code de connexion vous sera envoyé"
              />

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Envoi du code...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Recevoir mon code
                  </>
                )}
              </Button>
            </form>

          </>
        )}

        {step === 'otp' && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                Code envoyé à <strong>{formData.email}</strong>
              </p>
              <button
                type="button"
                onClick={() => setStep('email')}
                className="text-sm text-primary hover:underline inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" />
                Modifier l'email
              </button>
            </div>

            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                value={otpCode}
                onChange={setOtpCode}
                disabled={verifying}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              Le code est valide pendant 10 minutes
            </p>

            <Button
              onClick={handleVerifyOtp}
              className="w-full"
              disabled={otpCode.length !== 6 || verifying}
            >
              {verifying ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Vérification...
                </>
              ) : (
                "Vérifier le code"
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={!canResend || submitting}
                className={`text-sm inline-flex items-center gap-1 ${
                  canResend 
                    ? "text-primary hover:underline" 
                    : "text-muted-foreground cursor-not-allowed"
                }`}
              >
                <RefreshCw className="w-3 h-3" />
                {canResend 
                  ? "Renvoyer le code" 
                  : `Renvoyer dans ${countdown}s`
                }
              </button>
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  );
}
