import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "@/components/ui/input-otp";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ArrowLeft, Mail, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";

interface OTPVerificationProps {
  email: string;
  onVerified: (user: User) => void;
  onBack: () => void;
  onResend: () => Promise<void>;
}

export function OTPVerification({ email, onVerified, onBack, onResend }: OTPVerificationProps) {
  const [otpCode, setOtpCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  useEffect(() => {
    // Auto-submit when 6 digits are entered
    if (otpCode.length === 6) {
      handleVerify();
    }
  }, [otpCode]);

  const handleVerify = async () => {
    if (otpCode.length !== 6) return;
    
    setVerifying(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otpCode,
        type: 'email'
      });

      if (error) {
        if (error.message.includes("expired") || error.message.includes("invalid")) {
          toast.error("Code incorrect ou expiré. Veuillez réessayer.");
        } else if (error.message.includes("rate")) {
          toast.error("Trop de tentatives. Veuillez patienter quelques minutes.");
        } else {
          toast.error(error.message);
        }
        setOtpCode("");
        return;
      }

      if (data.user) {
        toast.success("Connexion réussie !");
        onVerified(data.user);
      }
    } catch {
      toast.error("Erreur de vérification");
      setOtpCode("");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    
    setResending(true);
    try {
      await onResend();
      setCountdown(60);
      setCanResend(false);
      toast.success("Nouveau code envoyé !");
    } catch {
      toast.error("Erreur lors de l'envoi du code");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <div className="p-4 rounded-full bg-primary/10">
            <Mail className="w-8 h-8 text-primary" />
          </div>
        </div>
        <h3 className="text-lg font-medium">Vérifiez votre email</h3>
        <p className="text-sm text-muted-foreground">
          Nous avons envoyé un code à 6 chiffres à
        </p>
        <p className="font-medium">{email}</p>
        <button
          type="button"
          onClick={onBack}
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
        onClick={handleVerify}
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
          onClick={handleResend}
          disabled={!canResend || resending}
          className={`text-sm inline-flex items-center gap-1 ${
            canResend 
              ? "text-primary hover:underline" 
              : "text-muted-foreground cursor-not-allowed"
          }`}
        >
          {resending ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              Envoi...
            </>
          ) : (
            <>
              <RefreshCw className="w-3 h-3" />
              {canResend 
                ? "Renvoyer le code" 
                : `Renvoyer dans ${countdown}s`
              }
            </>
          )}
        </button>
      </div>
    </div>
  );
}
