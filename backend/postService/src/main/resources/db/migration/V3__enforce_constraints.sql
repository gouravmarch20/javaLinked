DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'post'::regclass
                   AND conname = 'ck_post_content_nonblank') THEN
        ALTER TABLE post ADD CONSTRAINT ck_post_content_nonblank
            CHECK (content ~ '[^[:space:]]');
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'post_comments'::regclass
                   AND conname = 'ck_post_comments_content_nonblank') THEN
        ALTER TABLE post_comments ADD CONSTRAINT ck_post_comments_content_nonblank
            CHECK (content ~ '[^[:space:]]');
    END IF;
END $$;
