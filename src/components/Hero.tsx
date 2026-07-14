import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Calculator, TrendingUp, ArrowRight, Lock, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { INSEEService, type INSEEAddressData } from "@/lib/inseeService";
import heroScene from "@/assets/hero-scene.webp";


type PropertyType = "habitation" | "professionnel";

export const Hero = () => {
  const navigate = useNavigate();
  const [type, setType] = useState<PropertyType>("habitation");
  const [address, setAddress] = useState("");
  const [error, setError] = useState(false);
  const [suggestions, setSuggestions] = useState<INSEEAddressData[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const fetchSuggestions = (query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.trim().length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const results = await INSEEService.searchAddresses(query, 5);
        setSuggestions(results);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 250);
  };

  const handleSelectSuggestion = (s: INSEEAddressData) => {
    const full = `${s.adresse}, ${s.codePostal} ${s.ville}`;
    setAddress(full);
    setShowSuggestions(false);
    setError(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = address.trim();
    if (!trimmed) {
      setError(true);
      return;
    }
    setError(false);
    navigate(`/taxe-fonciere?type=${type}&address=${encodeURIComponent(trimmed)}`);
  };


  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-success/5 pt-12 pb-48 lg:pt-16 lg:pb-64">
        {/* Decorative clouds */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <svg className="absolute top-12 left-[8%] w-32 opacity-70 animate-[float_18s_ease-in-out_infinite]" viewBox="0 0 120 40" fill="none">
            <ellipse cx="30" cy="22" rx="22" ry="14" fill="white" />
            <ellipse cx="55" cy="18" rx="28" ry="16" fill="white" />
            <ellipse cx="85" cy="24" rx="20" ry="12" fill="white" />
          </svg>
          <svg className="absolute top-24 right-[6%] w-40 opacity-60 animate-[float_22s_ease-in-out_infinite_reverse]" viewBox="0 0 120 40" fill="none">
            <ellipse cx="35" cy="22" rx="26" ry="14" fill="white" />
            <ellipse cx="65" cy="18" rx="24" ry="16" fill="white" />
            <ellipse cx="92" cy="24" rx="18" ry="12" fill="white" />
          </svg>
          <svg className="absolute top-44 left-[40%] w-24 opacity-50 animate-[float_26s_ease-in-out_infinite]" viewBox="0 0 120 40" fill="none">
            <ellipse cx="40" cy="20" rx="30" ry="14" fill="white" />
            <ellipse cx="75" cy="22" rx="22" ry="12" fill="white" />
          </svg>
        </div>

        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
          {/* Type selector */}
          <div className="flex flex-col items-center mb-8 animate-fade-in">
            <span className="text-xs font-semibold tracking-[0.2em] text-muted-foreground mb-3">
              TYPE DE BIEN
            </span>
            <div
              role="tablist"
              aria-label="Type de bien"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-card border border-foreground/20 shadow-sm"
            >
              {([
                { id: "habitation", label: "Habitation" },
                { id: "professionnel", label: "Professionnel" },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={type === t.id}
                  onClick={() => setType(t.id)}
                  className={cn(
                    "px-5 py-2 rounded-full text-sm font-medium transition-all",
                    type === t.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Headline */}
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-7xl leading-[1.05]">
              Vérifiez si vous{" "}
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                payez trop
              </span>{" "}
              de taxe foncière
            </h1>
          </div>

          {/* Address search bar */}
          <form
            onSubmit={handleSubmit}
            className="mt-10 max-w-3xl mx-auto animate-fade-in"
          >
            <div ref={wrapperRef} className="relative">
              <div className="flex flex-col sm:flex-row items-stretch gap-2 sm:gap-0 p-2 bg-card rounded-2xl sm:rounded-full shadow-elegant border border-foreground/20">
                <div className="relative flex-1 flex items-center">
                  <MapPin className="absolute left-4 w-5 h-5 text-success pointer-events-none z-10" />
                  <Input
                    type="text"
                    value={address}
                    onChange={(e) => {
                      const v = e.target.value;
                      setAddress(v);
                      if (error) setError(false);
                      fetchSuggestions(v);
                    }}
                    onFocus={() => {
                      if (suggestions.length > 0) setShowSuggestions(true);
                    }}
                    autoComplete="off"
                    placeholder="Entrez l'adresse de votre bien"
                    aria-label="Adresse du bien"
                    aria-autocomplete="list"
                    aria-expanded={showSuggestions}
                    className="h-12 pl-12 pr-10 border-0 bg-transparent text-base shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                  />
                  {loadingSuggestions && (
                    <Loader2 className="absolute right-3 w-4 h-4 text-muted-foreground animate-spin" />
                  )}
                </div>
                <Button
                  type="submit"
                  variant="hero"
                  size="lg"
                  className="h-12 px-6 sm:px-8 rounded-xl sm:rounded-full font-semibold whitespace-nowrap"
                >
                  Démarrer mon analyse
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              {showSuggestions && suggestions.length > 0 && (
                <ul
                  role="listbox"
                  className="absolute z-30 left-2 right-2 sm:left-4 sm:right-4 mt-2 bg-card border border-border rounded-2xl shadow-elegant max-h-72 overflow-auto"
                >
                  {suggestions.map((s, i) => (
                    <li key={`${s.codeInsee}-${i}`}>
                      <button
                        type="button"
                        onClick={() => handleSelectSuggestion(s)}
                        className="w-full text-left px-4 py-3 hover:bg-muted/60 border-b border-border last:border-b-0 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <MapPin className="w-4 h-4 text-success shrink-0" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{s.adresse}</div>
                            <div className="text-xs text-muted-foreground truncate">
                              {s.codePostal} {s.ville}
                            </div>
                          </div>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {error && (
              <p className="mt-3 text-sm text-destructive text-center sm:text-left sm:pl-6">
                Veuillez saisir l'adresse de votre bien pour commencer.
              </p>
            )}
            <p className="mt-4 text-sm text-muted-foreground text-center flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <Lock className="w-4 h-4 text-success shrink-0" />
              Analyse gratuite et sans engagement — aucun envoi à l'administration fiscale sans votre accord.
            </p>
          </form>
        </div>

        {/* Decorative illustrated scene */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center">
          <img
            src={heroScene}
            alt=""
            width={1200}
            height={400}
            fetchPriority="high"
            decoding="async"
            className="h-32 sm:h-40 lg:h-52 w-auto select-none opacity-90"
          />
          {/* Soft hills behind the illustration */}
          <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 w-full h-24 lg:h-32">
            <path
              d="M0,140 C240,80 480,180 720,130 C960,80 1200,170 1440,110 L1440,220 L0,220 Z"
              fill="hsl(var(--success) / 0.18)"
            />
            <path
              d="M0,170 C200,130 420,210 720,160 C1020,110 1240,200 1440,160 L1440,220 L0,220 Z"
              fill="hsl(var(--success) / 0.28)"
            />
          </svg>
        </div>



      </section>

      {/* Section stats - Données vérifiables */}
      <section className="py-16 bg-secondary/10 border-t border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <div className="bg-card p-8 rounded-2xl shadow-elegant text-center hover:shadow-glow transition-all">
              <div className="text-4xl font-bold text-warning mb-2">30%</div>
              <div className="text-sm text-muted-foreground">des avis contiennent des erreurs</div>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-elegant text-center hover:shadow-glow transition-all">
              <div className="flex items-center justify-center gap-2 text-4xl font-bold text-primary mb-2">
                <MapPin className="w-8 h-8" />
                101
              </div>
              <div className="text-sm text-muted-foreground">Départements couverts</div>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-elegant text-center hover:shadow-glow transition-all">
              <div className="flex items-center justify-center gap-2 text-4xl font-bold text-accent mb-2">
                <Calculator className="w-8 h-8" />
                1970
              </div>
              <div className="text-sm text-muted-foreground">Méthode officielle</div>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-elegant text-center hover:shadow-glow transition-all">
              <div className="flex items-center justify-center gap-2 text-4xl font-bold text-success mb-2">
                <TrendingUp className="w-8 h-8" />
                1 000 – 4 000 €
              </div>
              <div className="text-sm text-muted-foreground">d'économies potentielles sur 10 ans</div>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Source : Études UFC-Que Choisir et associations de contribuables — économies estimées pour les dossiers avec erreur détectée
          </p>
        </div>
      </section>
    </>
  );
};
