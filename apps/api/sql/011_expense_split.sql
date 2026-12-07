-- GastosCo: reparto por partes o por importes. shares = { id de miembro: partes | céntimos }.
ALTER TABLE expenses ADD COLUMN split text NOT NULL DEFAULT 'equal' CHECK (split IN ('equal','shares','amounts'));
ALTER TABLE expenses ADD COLUMN shares jsonb NOT NULL DEFAULT '{}';
