-- Add bathrooms and toilets columns to property_owners table
ALTER TABLE public.property_owners 
ADD COLUMN bathrooms INTEGER DEFAULT 1,
ADD COLUMN toilets INTEGER DEFAULT 1;