ALTER TABLE post ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE post_comments ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE post_likes ALTER COLUMN created_at SET NOT NULL;

-- Replace legacy Hibernate foreign keys only if their delete behavior differs.
DO $$
DECLARE
    child regclass;
    fk record;
BEGIN
    FOREACH child IN ARRAY ARRAY['post_comments'::regclass, 'post_likes'::regclass] LOOP
        FOR fk IN SELECT conname FROM pg_constraint
                  WHERE conrelid = child AND confrelid = 'post'::regclass
                    AND conkey = ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid = child AND attname = 'post_id')] AND confdeltype <> 'c'
        LOOP
            EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', child, fk.conname);
        END LOOP;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = child
                       AND confrelid = 'post'::regclass AND conkey = ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid = child AND attname = 'post_id')]) THEN
            EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY (post_id) REFERENCES post(id) ON DELETE CASCADE',
                           child, 'fk_' || child::text || '_post');
        END IF;
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'post_likes'::regclass
                   AND conname = 'uk_post_likes_post_user') THEN
        ALTER TABLE post_likes ADD CONSTRAINT uk_post_likes_post_user UNIQUE (post_id, user_id);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_post_user_created ON post (user_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_post_created ON post (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_post_comments_post_created ON post_comments (post_id, created_at, id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user_post ON post_likes (user_id, post_id);
CREATE INDEX IF NOT EXISTS idx_outbox_post_event ON outbox_events (post_id, event_id);
