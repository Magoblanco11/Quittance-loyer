ALTER TABLE public.owner_details
  ADD COLUMN IF NOT EXISTS contract_accepted boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS contract_signed_at timestamptz,
  ADD COLUMN IF NOT EXISTS contract_signature_ip text;