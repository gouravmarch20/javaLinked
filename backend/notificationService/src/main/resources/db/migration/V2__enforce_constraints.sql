DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'notification'::regclass
                   AND conname = 'ck_notification_message_nonblank') THEN
        ALTER TABLE notification ADD CONSTRAINT ck_notification_message_nonblank
            CHECK (message ~ '[^[:space:]]');
    END IF;
END $$;
