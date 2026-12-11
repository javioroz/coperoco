-- FavorCo: un favor lo pueden hacer varias personas (made_by pasa a uuid[]) y deja de guardarse a quién afecta.
ALTER TABLE favors ALTER COLUMN made_by TYPE uuid[] USING ARRAY[made_by];
ALTER TABLE favors ALTER COLUMN made_by SET DEFAULT '{}';
ALTER TABLE favors ADD CONSTRAINT favors_made_by_not_empty CHECK (cardinality(made_by) >= 1);
ALTER TABLE favors DROP COLUMN affected;
