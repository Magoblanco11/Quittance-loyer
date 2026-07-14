-- Create dossiers_taxe_fonciere table with proper RLS
CREATE TABLE IF NOT EXISTS public.dossiers_taxe_fonciere (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  email text NOT NULL,
  address text NOT NULL,
  postal_code text NOT NULL,
  city text NOT NULL,
  property_type text NOT NULL,
  living_area numeric,
  annexes_area numeric DEFAULT 0,
  current_tax_amount numeric NOT NULL,
  tax_year integer NOT NULL DEFAULT EXTRACT(year FROM CURRENT_DATE),
  bathrooms integer DEFAULT 1,
  toilets integer DEFAULT 1,
  auto_retrieve_documents boolean DEFAULT false,
  has_dpe boolean DEFAULT false,
  dpe_file_path text,
  dpe_extracted_data jsonb,
  status text DEFAULT 'pending',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.dossiers_taxe_fonciere ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for dossiers_taxe_fonciere
CREATE POLICY "Users can create their own dossiers" 
ON public.dossiers_taxe_fonciere 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own dossiers" 
ON public.dossiers_taxe_fonciere 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own dossiers" 
ON public.dossiers_taxe_fonciere 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_dossiers_user_id ON public.dossiers_taxe_fonciere(user_id);
CREATE INDEX IF NOT EXISTS idx_dossiers_status ON public.dossiers_taxe_fonciere(status);

-- Create storage bucket for DPE files if not exists
INSERT INTO storage.buckets (id, name, public) 
VALUES ('dpe-documents', 'dpe-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for DPE files
CREATE POLICY "Users can upload their own DPE files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'dpe-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own DPE files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'dpe-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create trigger for updated_at
CREATE TRIGGER update_dossiers_updated_at
BEFORE UPDATE ON public.dossiers_taxe_fonciere
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();