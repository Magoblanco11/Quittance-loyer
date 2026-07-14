-- Supprimer les anciennes politiques RLS vulnérables de dossiers_taxe_fonciere
-- Garder uniquement les politiques sécurisées basées sur user_id

DROP POLICY IF EXISTS "Allow select own or verified dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Allow insert with email" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Allow update own or verified dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Allow public insert" ON public.dossiers_taxe_fonciere;

-- Vérifier que les politiques sécurisées existent, sinon les créer
DO $$
BEGIN
    -- Politique SELECT sécurisée
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'dossiers_taxe_fonciere' 
        AND policyname = 'Users can view their own dossiers'
    ) THEN
        CREATE POLICY "Users can view their own dossiers" 
        ON public.dossiers_taxe_fonciere 
        FOR SELECT 
        USING (auth.uid() = user_id);
    END IF;

    -- Politique INSERT sécurisée
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'dossiers_taxe_fonciere' 
        AND policyname = 'Users can create their own dossiers'
    ) THEN
        CREATE POLICY "Users can create their own dossiers" 
        ON public.dossiers_taxe_fonciere 
        FOR INSERT 
        WITH CHECK (auth.uid() = user_id);
    END IF;

    -- Politique UPDATE sécurisée
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'dossiers_taxe_fonciere' 
        AND policyname = 'Users can update their own dossiers'
    ) THEN
        CREATE POLICY "Users can update their own dossiers" 
        ON public.dossiers_taxe_fonciere 
        FOR UPDATE 
        USING (auth.uid() = user_id);
    END IF;

    -- Politique DELETE sécurisée
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'dossiers_taxe_fonciere' 
        AND policyname = 'Users can delete their own dossiers'
    ) THEN
        CREATE POLICY "Users can delete their own dossiers" 
        ON public.dossiers_taxe_fonciere 
        FOR DELETE 
        USING (auth.uid() = user_id);
    END IF;
END $$;