-- Fix numeric field overflow for percentage columns
-- Change precision from NUMERIC(3,2) to NUMERIC(5,2) to support values from 0-100

ALTER TABLE tax_analyses 
  ALTER COLUMN overpayment_percentage TYPE NUMERIC(5,2),
  ALTER COLUMN contest_probability TYPE NUMERIC(5,2);

-- Add comment for clarity
COMMENT ON COLUMN tax_analyses.overpayment_percentage IS 'Percentage value from 0 to 100 with 2 decimal places';
COMMENT ON COLUMN tax_analyses.contest_probability IS 'Probability percentage from 0 to 100 with 2 decimal places';