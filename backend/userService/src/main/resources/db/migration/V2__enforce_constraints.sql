CREATE UNIQUE INDEX IF NOT EXISTS ux_users_email_normalized ON users (lower(btrim(email)));

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'users'::regclass
                   AND conname = 'ck_users_name_nonblank') THEN
        ALTER TABLE users ADD CONSTRAINT ck_users_name_nonblank
            CHECK (name ~ '[^[:space:]]');
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'users'::regclass
                   AND conname = 'ck_users_email_nonblank') THEN
        ALTER TABLE users ADD CONSTRAINT ck_users_email_nonblank
            CHECK (email ~ '[^[:space:]]');
    END IF;
END $$;
