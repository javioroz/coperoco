-- Apps activadas en el panel de cada grupo. Los grupos nuevos empiezan sin ninguna;
-- los que ya existían las conservan todas para no cambiarles la pantalla.
ALTER TABLE groups ADD COLUMN apps text[] NOT NULL DEFAULT '{}';
UPDATE groups SET apps = '{cestaco,gastoco,favorco,viajeco}';
