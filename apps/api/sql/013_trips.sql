-- ViajesCo: viajes, tareas, ideas, actividades y reservas como documentos sincronizables.
CREATE SEQUENCE trip_docs_seq;

CREATE TABLE trip_docs (
  id         uuid PRIMARY KEY,
  group_id   uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('trip','task','idea','activity','booking')),
  trip_id    uuid,                 -- viaje al que pertenece (NULL en el propio viaje)
  data       jsonb NOT NULL,
  deleted    boolean NOT NULL DEFAULT false,
  updated_at bigint NOT NULL,      -- reloj del cliente (LWW)
  seq        bigint NOT NULL DEFAULT nextval('trip_docs_seq')
);
CREATE INDEX ON trip_docs (group_id, seq);

-- Adjuntos de las reservas (PDF / imágenes, máx. 5 MB), guardados en la base de datos.
CREATE TABLE trip_files (
  id         uuid PRIMARY KEY,
  group_id   uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  name       text NOT NULL,
  mime       text NOT NULL,
  size       integer NOT NULL,
  data       bytea NOT NULL,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON trip_files (group_id);
