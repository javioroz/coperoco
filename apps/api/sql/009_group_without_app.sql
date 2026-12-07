-- Los grupos ya no pertenecen a una app: cada grupo tiene cesta, gastos, favores y viajes.
DROP INDEX IF EXISTS groups_app_idx;
ALTER TABLE groups DROP COLUMN app;
