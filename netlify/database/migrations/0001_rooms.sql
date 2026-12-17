CREATE TABLE game_rooms (
  code text PRIMARY KEY,
  revision integer NOT NULL,
  payload jsonb NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX game_rooms_expiry ON game_rooms(expires_at);
