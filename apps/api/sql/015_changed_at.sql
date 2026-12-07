-- Hora (del servidor) de la última escritura de cada fila sincronizable. La limpieza de borrados la usa
-- en lugar de `updated_at`, que es el reloj del cliente y puede estar mal o llegar con meses de retraso.
ALTER TABLE items     ADD COLUMN changed_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE expenses  ADD COLUMN changed_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE favors    ADD COLUMN changed_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE trip_docs ADD COLUMN changed_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX ON items (changed_at) WHERE deleted;
CREATE INDEX ON expenses (changed_at) WHERE deleted;
CREATE INDEX ON favors (changed_at) WHERE deleted;
CREATE INDEX ON trip_docs (changed_at) WHERE deleted;
