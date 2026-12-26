-- La app de 2024 guardaba las dos horas con microsegundos de diferencia: eso no es una edición.
UPDATE posts SET updated_at = created_at WHERE updated_at - created_at < interval '1 second';
UPDATE comment SET created_at = coalesce(created_at, updated_at, now() AT TIME ZONE 'UTC');
UPDATE comment SET updated_at = NULL
WHERE updated_at - created_at < interval '1 second';

-- Las horas viejas se guardaron sin zona: se toman como UTC.
ALTER TABLE posts
    ADD COLUMN category varchar(20) NOT NULL DEFAULT 'COMMUNITY'
        CHECK (category IN ('RESPONSIBLE_PLAY', 'WELLBEING', 'GAMES', 'COMMUNITY')),
    ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'UTC',
    ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'UTC';
ALTER TABLE posts ALTER COLUMN category DROP DEFAULT;
CREATE INDEX posts_created_at ON posts (created_at);

ALTER TABLE comment
    ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'UTC',
    ALTER COLUMN created_at SET NOT NULL,
    ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'UTC';
CREATE INDEX comment_post ON comment (id_post);

CREATE TABLE post_like (
    id_post integer NOT NULL REFERENCES posts ON DELETE CASCADE,
    id_user integer NOT NULL REFERENCES "user",
    PRIMARY KEY (id_post, id_user)
);

ALTER TABLE support_contact
    ALTER COLUMN description TYPE varchar(2000),
    ADD COLUMN created_at  timestamptz,
    ADD COLUMN notified_at timestamptz;
