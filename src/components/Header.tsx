import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, FileText, ArrowRight, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";

// Utility function to mask email
const maskEmail = (email: string): string => {
  if (!email) return '';
  const [localPart, domain] = email.split('@');
  if (!domain) return email;
  const firstChar = localPart.charAt(0);
  return `${firstChar}***@${domain}`;
};

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if user has admin role
  const checkAdminRole = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    
    setIsAdmin(!!data);
  };

  const handleAnchorClick = (href: string, closeMenu = false) => {
    if (closeMenu) setIsMenuOpen(false);
    
    const isAnchorLink = href.startsWith('/#');
    if (isAnchorLink) {
      const anchor = href.replace('/#', '');
      
      if (location.pathname === '/') {
        const element = document.getElementById(anchor);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        navigate('/');
        setTimeout(() => {
          const element = document.getElementById(anchor);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      }
    }
  };

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Check current user
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        checkAdminRole(user.id);
      } else {
        setIsAdmin(false);
      }
    };
    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          checkAdminRole(session.user.id);
        } else {
          setIsAdmin(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Erreur lors de la déconnexion");
    } else {
      toast.success("Déconnexion réussie");
    }
  };

  const navigation = [
    { name: "Services", href: "/services" },
    { name: "Comment ça marche", href: "/#how-it-works" },
    { name: "Tarifs", href: "/tarifs" },
    { name: "FAQ", href: "/#faq" },
    { name: "Notre histoire", href: "/notre-histoire" },
    { name: "Contact", href: "/contact" }
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border transition-shadow duration-300 ${scrolled ? 'shadow-md' : ''}`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="MaTaxeFoncière.fr" className="w-8 h-8 rounded-lg" />
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              MaTaxeFoncière.fr
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4">
            {navigation.map((item) => (
              item.href.startsWith('/#') ? (
                <button
                  key={item.name}
                  onClick={() => handleAnchorClick(item.href)}
                  className="text-muted-foreground hover:text-foreground transition-colors duration-200 whitespace-nowrap bg-transparent border-none cursor-pointer"
                >
                  {item.name}
                </button>
              ) : (
                <Link
                  key={item.name}
                  to={item.href}
                  className="text-muted-foreground hover:text-foreground transition-colors duration-200 whitespace-nowrap"
                >
                  {item.name}
                </Link>
              )
            ))}
          </nav>

          {/* Separator */}
          <div className="hidden md:block h-6 w-px bg-border mx-2" />

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <span className="text-muted-foreground text-sm px-2 py-1 bg-muted rounded-md">
                  {user.user_metadata?.first_name || maskEmail(user.email || '')}
                </span>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/mes-reclamations">
                    <FileText className="h-4 w-4 mr-2" />
                    Mes réclamations
                  </Link>
                </Button>
                {isAdmin && (
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/admin/reclamations">
                      <Settings className="h-4 w-4 mr-2" />
                      Admin
                    </Link>
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Déconnexion
                </Button>
                <Button asChild variant="success">
                  <Link to="/taxe-fonciere">
                    Vérifier ma taxe
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline">
                  <Link to="/auth">Connexion</Link>
                </Button>
                <Button asChild variant="success">
                  <Link to="/taxe-fonciere">
                    Vérifier ma taxe
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Menu className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div id="mobile-menu" className="md:hidden border-t border-border bg-background/95 backdrop-blur-md">
            <nav className="py-4 space-y-4">
            {navigation.map((item) => (
              item.href.startsWith('/#') ? (
                <button
                  key={item.name}
                  onClick={() => handleAnchorClick(item.href, true)}
                  className="block py-2 text-muted-foreground hover:text-foreground transition-colors duration-200 bg-transparent border-none cursor-pointer text-left w-full"
                >
                  {item.name}
                </button>
              ) : (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block py-2 text-muted-foreground hover:text-foreground transition-colors duration-200"
                >
                  {item.name}
                </Link>
              )
            ))}
              <div className="pt-4 space-y-2">
                {user ? (
                  <>
                    <div className="text-muted-foreground text-sm px-2 py-2">
                      {user.user_metadata?.first_name || maskEmail(user.email || '')}
                    </div>
                    <Button asChild variant="ghost" className="w-full justify-start">
                      <Link to="/mes-reclamations" onClick={() => setIsMenuOpen(false)}>
                        <FileText className="h-4 w-4 mr-2" />
                        Mes réclamations
                      </Link>
                    </Button>
                    {isAdmin && (
                      <Button asChild variant="ghost" className="w-full justify-start">
                        <Link to="/admin/reclamations" onClick={() => setIsMenuOpen(false)}>
                          <Settings className="h-4 w-4 mr-2" />
                          Admin
                        </Link>
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={handleSignOut}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Déconnexion
                    </Button>
                    <Button asChild variant="success" className="w-full">
                      <Link to="/taxe-fonciere">
                        Vérifier ma taxe
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="w-full">
                      <Link to="/auth">Connexion</Link>
                    </Button>
                    <Button asChild variant="success" className="w-full">
                      <Link to="/taxe-fonciere">
                        Vérifier ma taxe
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
