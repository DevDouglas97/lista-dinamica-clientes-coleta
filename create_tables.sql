-- Lista Dinâmica de Clientes de Coleta — criação das tabelas
-- Execute este script no editor SQL do Supabase (ou em um PostgreSQL).
--
-- Tabelas:
--   coletas            -> clientes de coleta de cada motorista (a lista dinâmica)
--   historico_coletas  -> coletas realizadas por dia

CREATE TABLE IF NOT EXISTS coletas (
  id text PRIMARY KEY,               -- ex.: 'm1-1' (Motorista 1), 'm2-1' (Motorista 2)
  empresa text NOT NULL,
  endereco text NOT NULL DEFAULT '',
  motorista text NOT NULL            -- 'motorista1' ou 'motorista2'
);

CREATE TABLE IF NOT EXISTS historico_coletas (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  motorista text NOT NULL,           -- 'motorista1' ou 'motorista2'
  empresa text NOT NULL,
  endereco text NOT NULL DEFAULT '',
  quantidade integer NOT NULL DEFAULT 1,
  data_coleta date NOT NULL DEFAULT CURRENT_DATE
);

-- Segurança em Nível de Linha (RLS): só usuários autenticados acessam.
ALTER TABLE coletas ENABLE ROW LEVEL SECURITY;
ALTER TABLE historico_coletas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "coletas: leitura autenticada" ON coletas;
CREATE POLICY "coletas: leitura autenticada"
  ON coletas FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "coletas: escrita autenticada" ON coletas;
CREATE POLICY "coletas: escrita autenticada"
  ON coletas FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "historico: leitura autenticada" ON historico_coletas;
CREATE POLICY "historico: leitura autenticada"
  ON historico_coletas FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "historico: escrita autenticada" ON historico_coletas;
CREATE POLICY "historico: escrita autenticada"
  ON historico_coletas FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE INDEX IF NOT EXISTS idx_coletas_motorista ON coletas (motorista);
CREATE INDEX IF NOT EXISTS idx_historico_motorista_data
  ON historico_coletas (motorista, data_coleta);
