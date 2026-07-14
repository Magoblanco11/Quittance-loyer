-- Create profiles table for users
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create property owners table
CREATE TABLE public.property_owners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  address TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  city TEXT NOT NULL,
  property_type TEXT NOT NULL, -- 'house', 'apartment', 'commercial'
  living_area DECIMAL(10,2), -- surface habitable
  annexes_area DECIMAL(10,2), -- surface annexes
  current_tax_amount DECIMAL(10,2) NOT NULL,
  tax_year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
  auto_retrieve_documents BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create documents table for fiscal documents
CREATE TABLE public.property_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.property_owners(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL, -- 'tax_notice', 'property_deed', 'dpe', 'other'
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  upload_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  processed BOOLEAN DEFAULT false,
  extraction_data JSONB -- OCR extracted data
);

-- Create analysis results table
CREATE TABLE public.tax_analyses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.property_owners(id) ON DELETE CASCADE,
  
  -- 1970 calculation data
  cadastral_zone TEXT,
  reference_rental_1970 DECIMAL(10,2),
  weighted_surface DECIMAL(10,2),
  comfort_coefficient DECIMAL(4,3),
  state_coefficient DECIMAL(4,3),
  dependencies_coefficient DECIMAL(4,3),
  location_coefficient DECIMAL(4,3),
  vlc_1970 DECIMAL(10,2), -- Valeur Locative Cadastrale 1970
  
  -- Modern calculation data
  dpe_rating TEXT,
  dpe_energy_consumption INTEGER,
  dvf_average_price DECIMAL(10,2),
  insee_socio_score DECIMAL(4,2),
  street_view_analysis JSONB,
  modern_rental_estimate DECIMAL(10,2),
  vlc_modern DECIMAL(10,2),
  
  -- Comparison results
  overpayment_amount DECIMAL(10,2),
  overpayment_percentage DECIMAL(5,2),
  contest_probability DECIMAL(3,2), -- 0-100
  
  analysis_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'pending' -- 'pending', 'completed', 'failed'
);

-- Create case status tracking table
CREATE TABLE public.case_status (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.property_owners(id) ON DELETE CASCADE,
  analysis_id UUID REFERENCES public.tax_analyses(id),
  
  status TEXT NOT NULL DEFAULT 'analysis', -- 'analysis', 'in_progress', 'contested', 'response_received', 'refund_processing', 'completed', 'rejected'
  
  -- Contest data
  contest_submitted_date TIMESTAMP WITH TIME ZONE,
  contest_reference TEXT,
  tax_office_response_date TIMESTAMP WITH TIME ZONE,
  tax_office_decision TEXT,
  
  -- Financial data
  refund_amount DECIMAL(10,2),
  commission_rate DECIMAL(5,2) DEFAULT 30.00,
  commission_amount DECIMAL(10,2),
  client_amount DECIMAL(10,2),
  payment_processed BOOLEAN DEFAULT false,
  payment_date TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_status ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policies for property_owners
CREATE POLICY "Users can view their own properties" ON public.property_owners FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own properties" ON public.property_owners FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own properties" ON public.property_owners FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policies for property_documents
CREATE POLICY "Users can view documents of their properties" ON public.property_documents FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.property_owners WHERE id = property_id AND user_id = auth.uid()));
CREATE POLICY "Users can upload documents to their properties" ON public.property_documents FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.property_owners WHERE id = property_id AND user_id = auth.uid()));

-- Create RLS policies for tax_analyses
CREATE POLICY "Users can view analyses of their properties" ON public.tax_analyses FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.property_owners WHERE id = property_id AND user_id = auth.uid()));
CREATE POLICY "Users can create analyses for their properties" ON public.tax_analyses FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.property_owners WHERE id = property_id AND user_id = auth.uid()));

-- Create RLS policies for case_status
CREATE POLICY "Users can view status of their properties" ON public.case_status FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.property_owners WHERE id = property_id AND user_id = auth.uid()));
CREATE POLICY "Users can create status for their properties" ON public.case_status FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.property_owners WHERE id = property_id AND user_id = auth.uid()));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_property_owners_updated_at BEFORE UPDATE ON public.property_owners FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_case_status_updated_at BEFORE UPDATE ON public.case_status FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger to automatically create user profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name, email)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'first_name', NEW.raw_user_meta_data ->> 'last_name', NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create storage bucket for documents
INSERT INTO storage.buckets (id, name, public) VALUES ('property-documents', 'property-documents', false);

-- Create storage policies
CREATE POLICY "Users can upload their property documents" ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'property-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own documents" ON storage.objects FOR SELECT 
USING (bucket_id = 'property-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own documents" ON storage.objects FOR UPDATE 
USING (bucket_id = 'property-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own documents" ON storage.objects FOR DELETE 
USING (bucket_id = 'property-documents' AND auth.uid()::text = (storage.foldername(name))[1]);