import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

/**
 * Garde d'authentification pour les routes utilisateur (/suivi, /mes-reclamations,
 * /contestation). Sans session, redirige vers /auth en conservant la destination
 * (même convention ?redirect= que le tunnel VLC → /sync-and-contest).
 */
const ProtectedRoute = () => {
  const [status, setStatus] = useState<'loading' | 'authed' | 'denied'>('loading');
  const location = useLocation();

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setStatus(session ? 'authed' : 'denied');
    };
    check();
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to={`/auth?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
