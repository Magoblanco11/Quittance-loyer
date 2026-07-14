-- Create owner_details table for property-specific owner information
CREATE TABLE owner_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  dossier_id UUID REFERENCES dossiers_taxe_fonciere(id) ON DELETE CASCADE NOT NULL,
  civilite TEXT CHECK (civilite IN ('M', 'Mme')) NOT NULL,
  numero_fiscal TEXT NOT NULL,
  date_naissance DATE NOT NULL,
  statut_propriete TEXT CHECK (statut_propriete IN ('unique', 'indivision', 'sci', 'usufruit')) NOT NULL,
  telephone TEXT,
  adresse_fiscale TEXT,
  -- PayPlug columns prepared for future use
  payplug_customer_id TEXT,
  card_token TEXT,
  card_last_four TEXT,
  mandate_status TEXT DEFAULT 'pending' CHECK (mandate_status IN ('pending', 'active', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(dossier_id)
);

-- Create trigger for updated_at
CREATE TRIGGER update_owner_details_updated_at
  BEFORE UPDATE ON owner_details
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE owner_details ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can manage their own owner details
CREATE POLICY "Users can manage their own owner details"
  ON owner_details FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add PayPlug-related columns to case_status table
ALTER TABLE case_status ADD COLUMN IF NOT EXISTS payplug_payment_id TEXT;
ALTER TABLE case_status ADD COLUMN IF NOT EXISTS invoice_status TEXT DEFAULT 'pending';
ALTER TABLE case_status ADD COLUMN IF NOT EXISTS gain_amount NUMERIC(10,2);