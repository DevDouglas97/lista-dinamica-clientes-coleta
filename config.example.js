// Configuração do Supabase (opcional)
//
// Sem este arquivo, o sistema roda em MODO DEMONSTRAÇÃO, com dados
// fictícios guardados no navegador — ótimo para testar.
//
// Para usar um Supabase de verdade:
//   1. Copie este arquivo para "config.js" (na mesma pasta).
//   2. Troque os valores abaixo pelos do seu projeto
//      (Supabase > Settings > API: Project URL e anon public key).
//   3. Crie as tabelas rodando create_tables.sql no editor SQL do Supabase.
//   4. Crie um usuário em Authentication > Users para conseguir entrar.
//
// NUNCA envie o config.js para o repositório: ele já está no .gitignore.
// A chave "anon" é pública por desenho, mas quem protege os dados são as
// políticas de Row Level Security (RLS) criadas pelo create_tables.sql.

const SUPABASE_CONFIG = {
  url: 'https://YOUR_PROJECT.supabase.co',
  anonKey: 'YOUR_SUPABASE_ANON_KEY',
  table: 'coletas'
};
