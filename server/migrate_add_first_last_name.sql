-- Add first_name and last_name columns if they don't exist
DO $$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM information_schema.columns 
                 WHERE table_name='users' AND column_name='first_name') THEN
        ALTER TABLE users ADD COLUMN first_name TEXT;
    END IF;
    
    IF NOT EXISTS(SELECT 1 FROM information_schema.columns 
                 WHERE table_name='users' AND column_name='last_name') THEN
        ALTER TABLE users ADD COLUMN last_name TEXT;
    END IF;
    
    -- Update existing records to populate first and last name from full_name
    -- Assuming format: "First Last"
    UPDATE users 
    SET 
        first_name = split_part(full_name, ' ', 1),
        last_name = CASE 
            WHEN position(' ' in full_name) > 0 THEN 
                substring(full_name FROM position(' ' in full_name) + 1)
            ELSE NULL 
        END
    WHERE full_name IS NOT NULL AND (first_name IS NULL OR last_name IS NULL);
END$$;