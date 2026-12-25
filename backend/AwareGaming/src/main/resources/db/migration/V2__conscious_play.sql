-- Un único historial para los tres juegos. Las jugadas anteriores quedan sin fecha: nunca se guardó.
ALTER TABLE record_by_game RENAME TO play;
ALTER TABLE play RENAME COLUMN bet_amount TO amount;
ALTER TABLE play
    ADD COLUMN game            varchar(20) NOT NULL DEFAULT 'ROULETTE' CHECK (game IN ('ROULETTE', 'DICE', 'SLOT')),
    ADD COLUMN bet             varchar(40),
    ADD COLUMN outcome         varchar(40),
    ADD COLUMN payout          integer,
    ADD COLUMN expected_payout double precision,
    ADD COLUMN played_at       timestamptz;
ALTER TABLE play ALTER COLUMN game DROP DEFAULT;

UPDATE play SET
    amount  = coalesce(amount, 0),
    bet     = CASE WHEN bet_type = 'NUMBER' THEN 'NUMBER:' || bet_number ELSE bet_type END,
    outcome = winning_number::text,
    payout  = CASE
        WHEN result IS DISTINCT FROM 'WIN' THEN 0
        WHEN bet_type = 'NUMBER' THEN coalesce(amount, 0) * 36
        WHEN bet_type LIKE '%_DOZEN' OR bet_type LIKE '%_ROW' THEN coalesce(amount, 0) * 3
        ELSE coalesce(amount, 0) * 2
    END;

ALTER TABLE play
    ALTER COLUMN amount SET NOT NULL,
    ALTER COLUMN payout SET NOT NULL,
    DROP COLUMN bet_type,
    DROP COLUMN bet_number,
    DROP COLUMN winning_number,
    DROP COLUMN result;

CREATE INDEX play_user_played_at ON play (user_id, played_at);

-- Límites y pausas. Sin fila, rigen los valores por defecto.
CREATE TABLE play_limits (
    user_id                integer PRIMARY KEY REFERENCES "user",
    daily_loss             integer NOT NULL,
    daily_loss_next        integer,
    daily_loss_next_at     timestamptz,
    max_bet                integer NOT NULL,
    max_bet_next           integer,
    max_bet_next_at        timestamptz,
    session_minutes        integer NOT NULL,
    session_minutes_next   integer,
    session_minutes_next_at timestamptz,
    break_until            timestamptz
);
