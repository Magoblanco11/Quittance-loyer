-- Add SEPA mandate fields to owner_details
-- Allows storing client IBAN and SEPA direct debit authorization
-- for commission collection after dégrèvement is obtained.

ALTER TABLE owner_details
  ADD COLUMN IF NOT EXISTS iban TEXT,
  ADD COLUMN IF NOT EXISTS iban_last_four TEXT,
  ADD COLUMN IF NOT EXISTS sepa_mandate_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS sepa_mandate_signed_at TIMESTAMPTZ;

COMMENT ON COLUMN owner_details.iban IS 'Client IBAN for SEPA direct debit — full value, RLS-protected, never exposed to admin UI';
COMMENT ON COLUMN owner_details.iban_last_four IS 'Last 4 digits of IBAN — safe for admin display (mirrors card_last_four pattern)';
COMMENT ON COLUMN owner_details.sepa_mandate_accepted IS 'Whether client has authorized SEPA direct debit for commission';
COMMENT ON COLUMN owner_details.sepa_mandate_signed_at IS 'Timestamp when SEPA authorization was given';
