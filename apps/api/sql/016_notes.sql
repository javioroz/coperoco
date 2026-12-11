-- NotasCo: notas (markdown) de un grupo. Mismo esquema de sincronización que items/gastos/favores.
CREATE SEQUENCE notes_seq;

CREATE TABLE notes (
  id          uuid PRIMARY KEY,
  group_id    uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  title       text NOT NULL,
  content     text NOT NULL DEFAULT '',            -- markdown
  created_at  bigint NOT NULL,
  deleted     boolean NOT NULL DEFAULT false,
  updated_at  bigint NOT NULL,                     -- reloj del cliente (LWW)
  seq         bigint NOT NULL DEFAULT nextval('notes_seq'),
  changed_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON notes (group_id, seq);
CREATE INDEX ON notes (changed_at) WHERE deleted;
