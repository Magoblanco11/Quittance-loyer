import React, { useState, useCallback } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { validateEmail, type EmailValidationResult } from "@/lib/emailValidationSchema";

interface EmailInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  label?: React.ReactNode;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  showValidation?: boolean;
  helperText?: string;
  errorMessage?: string;
}

/**
 * Composant EmailInput réutilisable avec validation en temps réel
 * 
 * Features:
 * - Validation au blur et onChange
 * - Affichage d'erreurs avec suggestions
 * - Icône de statut (check/erreur)
 * - Support des thèmes dark/light via semantic tokens
 */
export const EmailInput = ({
  id = 'email',
  value,
  onChange,
  onBlur,
  label,
  placeholder = "votre.email@exemple.com",
  required = false,
  disabled = false,
  className,
  showValidation = true,
  helperText,
  errorMessage: externalError,
}: EmailInputProps) => {
  const [touched, setTouched] = useState(false);
  const [validationResult, setValidationResult] = useState<EmailValidationResult>({ isValid: true });

  const validate = useCallback((email: string) => {
    if (!email && !required) {
      setValidationResult({ isValid: true });
      return;
    }
    const result = validateEmail(email);
    setValidationResult(result);
  }, [required]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    // Valider dès la frappe une fois que l'utilisateur a commencé à taper
    if (showValidation && newValue.length > 0) {
      validate(newValue);
      setTouched(true);
    } else if (newValue.length === 0) {
      setTouched(false);
      setValidationResult({ isValid: true });
    }
  };

  const handleBlur = () => {
    if (value) {
      setTouched(true);
      if (showValidation) validate(value);
    }
    onBlur?.();
  };

  const showError = touched && showValidation && (!validationResult.isValid || externalError);
  const showSuccess = touched && showValidation && validationResult.isValid && value && !externalError;
  const displayError = externalError || validationResult.error;

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label htmlFor={id} className="text-base font-medium">
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      
      <div className="relative">
        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          id={id}
          type="email"
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={cn(
            "pl-10 pr-10",
            showError && "border-destructive focus-visible:ring-destructive",
            showSuccess && "border-green-500 focus-visible:ring-green-500"
          )}
          aria-invalid={showError ? "true" : undefined}
          aria-describedby={showError ? `${id}-error` : undefined}
        />
        
        {/* Icône de statut */}
        {touched && showValidation && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {showSuccess && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
            {showError && (
              <AlertCircle className="w-4 h-4 text-destructive" />
            )}
          </div>
        )}
      </div>
      
      {/* Message d'erreur */}
      {showError && displayError && (
        <div id={`${id}-error`} className="space-y-1">
          <p className="text-sm text-destructive flex items-center gap-1">
            <AlertCircle className="w-3 h-3 shrink-0" />
            {displayError}
          </p>
          
          {/* Suggestions */}
          {validationResult.suggestions && validationResult.suggestions.length > 0 && (
            <ul className="text-xs text-muted-foreground ml-4">
              {validationResult.suggestions.map((suggestion, index) => (
                <li key={index}>• {suggestion}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      
      {/* Texte d'aide (si pas d'erreur) */}
      {!showError && helperText && (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
};

export default EmailInput;
