-- Los miembros de un grupo son personas con nombre (id propio); un usuario "reclama" a una de ellas.
-- Los gastos y favores referencian el id del miembro, no el del usuario. Los miembros ya existentes
-- conservan como id el de su usuario, así que las referencias antiguas siguen siendo válidas.
ALTER TABLE memberships ADD COLUMN id uuid, ADD COLUMN name text;
UPDATE memberships m SET id = m.user_id, name = u.username FROM users u WHERE u.id = m.user_id;
ALTER TABLE memberships ALTER COLUMN id SET NOT NULL, ALTER COLUMN name SET NOT NULL;
ALTER TABLE memberships DROP CONSTRAINT memberships_pkey;
ALTER TABLE memberships ADD PRIMARY KEY (id);
ALTER TABLE memberships DROP CONSTRAINT memberships_user_id_fkey;
ALTER TABLE memberships ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE memberships ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;
-- user_id NULL = persona aún sin cuenta / sin reclamar
CREATE UNIQUE INDEX memberships_group_user ON memberships (group_id, user_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX memberships_group_name ON memberships (group_id, lower(name));
