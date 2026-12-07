-- Caducidad de sesiones: 90 días sin usarse (se renueva al usarla).
ALTER TABLE sessions ADD COLUMN last_used_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX ON sessions (last_used_at);

-- Enlaces de restablecimiento de contraseña (un solo uso, caducan en 1 h). Solo se guarda el hash del código.
CREATE TABLE password_resets (
  code_hash  text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,   -- NULL = generado desde el servidor (CLI)
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at    timestamptz
);
CREATE INDEX ON password_resets (user_id);
