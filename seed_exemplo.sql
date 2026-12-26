-- Dados de EXEMPLO (fictícios) para testar com o Supabase real.
-- Rode depois do create_tables.sql. Nenhum cliente ou endereço real aqui:
-- são os mesmos dados usados pelo modo demonstração.

INSERT INTO coletas (id, empresa, endereco, motorista) VALUES
  ('m1-1', 'PADARIA EXEMPLO',       'RUA DAS FLORES, 123 — CENTRO',          'motorista1'),
  ('m1-2', 'FARMÁCIA EXEMPLO',      'AVENIDA CENTRAL, 456 — CENTRO',         'motorista1'),
  ('m1-3', 'MERCADO EXEMPLO',       'RUA DO COMÉRCIO, 78 — BAIRRO EXEMPLO',  'motorista1'),
  ('m1-4', 'PAPELARIA EXEMPLO',     'AVENIDA DAS PALMEIRAS, 900 — JARDIM EXEMPLO', 'motorista1'),
  ('m1-5', 'LOJA EXEMPLO',          'RUA PROJETADA, 10 — CENTRO',            'motorista1'),
  ('m2-1', 'OFICINA EXEMPLO',       'TRAVESSA EXEMPLO, 55 — BAIRRO EXEMPLO', 'motorista2'),
  ('m2-2', 'PET SHOP EXEMPLO',      'RUA DAS ACÁCIAS, 210 — JARDIM EXEMPLO', 'motorista2'),
  ('m2-3', 'DISTRIBUIDORA EXEMPLO', 'AVENIDA INDUSTRIAL, 1500 — DISTRITO EXEMPLO', 'motorista2'),
  ('m2-4', 'ELETRO EXEMPLO',        'RUA DO PORTO, 33 — CENTRO',             'motorista2')
ON CONFLICT (id) DO NOTHING;

INSERT INTO historico_coletas (motorista, empresa, endereco, quantidade, data_coleta) VALUES
  ('motorista1', 'PADARIA EXEMPLO',  'Rua das Flores, 123',    3, CURRENT_DATE),
  ('motorista1', 'FARMÁCIA EXEMPLO', 'Avenida Central, 456',   1, CURRENT_DATE),
  ('motorista2', 'OFICINA EXEMPLO',  'Travessa Exemplo, 55',   2, CURRENT_DATE);
