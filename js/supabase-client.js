// js/supabase-client.js
// Decide entre o Supabase real e o modo demonstração.
//
// - Com um config.js válido (copiado de config.example.js) e a biblioteca
//   do Supabase carregada via CDN, usa o banco real.
// - Sem config.js (o caso de quem acabou de clonar o repositório), entra
//   em MODO DEMONSTRAÇÃO: um cliente local com a mesma API usada pelas
//   páginas, guardando dados fictícios no localStorage do navegador.
//   Assim dá para testar tudo sem criar conta em lugar nenhum.

(function () {
  var config = (typeof SUPABASE_CONFIG !== 'undefined') ? SUPABASE_CONFIG : null;

  function configValida(c) {
    return !!c &&
      typeof c.url === 'string' && c.url.indexOf('https://') === 0 &&
      c.url.indexOf('YOUR_PROJECT') === -1 &&
      typeof c.anonKey === 'string' && c.anonKey.length > 20 &&
      c.anonKey.indexOf('YOUR_') === -1;
  }

  if (!config) {
    // As páginas leem SUPABASE_CONFIG.table; no demo a tabela é a padrão.
    window.SUPABASE_CONFIG = { table: 'coletas' };
  }

  if (configValida(config) && window.supabase && window.supabase.createClient) {
    try {
      window.supabaseClient = window.supabase.createClient(config.url, config.anonKey);
      window.MODO_DEMO = false;
      return;
    } catch (e) {
      // Se a configuração real falhar, cai para a demonstração em vez de quebrar.
      console.warn('Não foi possível iniciar o Supabase; usando modo demonstração.', e);
    }
  }

  window.MODO_DEMO = true;
  window.supabaseClient = criarClienteDemo();

  function criarClienteDemo() {
    var DB_KEY = 'lista-coleta-demo-db-v1';
    var USER_KEY = 'lista-coleta-demo-user';

    function hoje() {
      return new Date().toISOString().slice(0, 10);
    }

    function seed() {
      var data = hoje();
      return {
        coletas: [
          { id: 'm1-1', empresa: 'PADARIA EXEMPLO', endereco: 'RUA DAS FLORES, 123 — CENTRO', motorista: 'motorista1' },
          { id: 'm1-2', empresa: 'FARMÁCIA EXEMPLO', endereco: 'AVENIDA CENTRAL, 456 — CENTRO', motorista: 'motorista1' },
          { id: 'm1-3', empresa: 'MERCADO EXEMPLO', endereco: 'RUA DO COMÉRCIO, 78 — BAIRRO EXEMPLO', motorista: 'motorista1' },
          { id: 'm1-4', empresa: 'PAPELARIA EXEMPLO', endereco: 'AVENIDA DAS PALMEIRAS, 900 — JARDIM EXEMPLO', motorista: 'motorista1' },
          { id: 'm1-5', empresa: 'LOJA EXEMPLO', endereco: 'RUA PROJETADA, 10 — CENTRO', motorista: 'motorista1' },
          { id: 'm2-1', empresa: 'OFICINA EXEMPLO', endereco: 'TRAVESSA EXEMPLO, 55 — BAIRRO EXEMPLO', motorista: 'motorista2' },
          { id: 'm2-2', empresa: 'PET SHOP EXEMPLO', endereco: 'RUA DAS ACÁCIAS, 210 — JARDIM EXEMPLO', motorista: 'motorista2' },
          { id: 'm2-3', empresa: 'DISTRIBUIDORA EXEMPLO', endereco: 'AVENIDA INDUSTRIAL, 1500 — DISTRITO EXEMPLO', motorista: 'motorista2' },
          { id: 'm2-4', empresa: 'ELETRO EXEMPLO', endereco: 'RUA DO PORTO, 33 — CENTRO', motorista: 'motorista2' }
        ],
        historico_coletas: [
          { id: 1, motorista: 'motorista1', empresa: 'PADARIA EXEMPLO', endereco: 'Rua das Flores, 123', quantidade: 3, data_coleta: data },
          { id: 2, motorista: 'motorista1', empresa: 'FARMÁCIA EXEMPLO', endereco: 'Avenida Central, 456', quantidade: 1, data_coleta: data },
          { id: 3, motorista: 'motorista2', empresa: 'OFICINA EXEMPLO', endereco: 'Travessa Exemplo, 55', quantidade: 2, data_coleta: data }
        ]
      };
    }

    function carregar() {
      try {
        var raw = localStorage.getItem(DB_KEY);
        if (raw) {
          var db = JSON.parse(raw);
          if (db && Array.isArray(db.coletas) && Array.isArray(db.historico_coletas)) {
            // Garante coletas de exemplo na data de hoje ao revisitar a demo.
            var temHoje = db.historico_coletas.some(function (c) { return c.data_coleta === hoje(); });
            if (!temHoje) {
              db.historico_coletas = db.historico_coletas.concat(seed().historico_coletas.map(function (c, i) {
                c.id = db.historico_coletas.length + i + 1;
                return c;
              }));
              salvar(db);
            }
            return db;
          }
        }
      } catch (e) { /* segue para o seed */ }
      var novo = seed();
      salvar(novo);
      return novo;
    }

    function salvar(db) {
      try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* sem persistência */ }
    }

    function combina(linha, filtros) {
      return filtros.every(function (f) {
        if (f.tipo === 'eq') return String(linha[f.coluna]) === String(f.valor);
        if (f.tipo === 'like') {
          var padrao = '^' + String(f.valor).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*') + '$';
          return new RegExp(padrao).test(String(linha[f.coluna] || ''));
        }
        return true;
      });
    }

    function Consulta(tabela) {
      this.tabela = tabela;
      this.operacao = 'select';
      this.colunas = '*';
      this.payload = null;
      this.filtros = [];
      this.ordenacao = null;
      this.unico = false;
    }
    Consulta.prototype.select = function (colunas) {
      this.operacao = 'select';
      this.colunas = colunas || '*';
      return this;
    };
    Consulta.prototype.insert = function (linhas) {
      this.operacao = 'insert';
      this.payload = Array.isArray(linhas) ? linhas : [linhas];
      return this;
    };
    Consulta.prototype.update = function (valores) {
      this.operacao = 'update';
      this.payload = valores;
      return this;
    };
    Consulta.prototype.delete = function () {
      this.operacao = 'delete';
      return this;
    };
    Consulta.prototype.eq = function (coluna, valor) {
      this.filtros.push({ tipo: 'eq', coluna: coluna, valor: valor });
      return this;
    };
    Consulta.prototype.like = function (coluna, valor) {
      this.filtros.push({ tipo: 'like', coluna: coluna, valor: valor });
      return this;
    };
    Consulta.prototype.order = function (coluna, opcoes) {
      this.ordenacao = { coluna: coluna, crescente: !opcoes || opcoes.ascending !== false };
      return this;
    };
    Consulta.prototype.single = function () {
      this.unico = true;
      return this;
    };
    Consulta.prototype.executar = function () {
      var db = carregar();
      if (!Array.isArray(db[this.tabela])) db[this.tabela] = [];
      var linhas = db[this.tabela];
      var self = this;

      if (this.operacao === 'insert') {
        var inseridas = this.payload.map(function (linha) {
          var copia = Object.assign({}, linha);
          if (copia.id === undefined || copia.id === null || copia.id === '') {
            var maior = linhas.reduce(function (max, l) {
              var n = parseInt(l.id, 10);
              return isNaN(n) ? max : Math.max(max, n);
            }, 0);
            copia.id = maior + 1;
          }
          linhas.push(copia);
          return copia;
        });
        salvar(db);
        return { data: inseridas, error: null };
      }

      if (this.operacao === 'update') {
        linhas.forEach(function (linha) {
          if (combina(linha, self.filtros)) Object.assign(linha, self.payload);
        });
        salvar(db);
        return { data: null, error: null };
      }

      if (this.operacao === 'delete') {
        db[this.tabela] = linhas.filter(function (linha) { return !combina(linha, self.filtros); });
        salvar(db);
        return { data: null, error: null };
      }

      // select
      var resultado = linhas.filter(function (linha) { return combina(linha, self.filtros); });
      if (this.ordenacao) {
        var coluna = this.ordenacao.coluna;
        var sinal = this.ordenacao.crescente ? 1 : -1;
        resultado = resultado.slice().sort(function (a, b) {
          if (a[coluna] < b[coluna]) return -1 * sinal;
          if (a[coluna] > b[coluna]) return 1 * sinal;
          return 0;
        });
      }
      if (this.colunas !== '*') {
        var cols = this.colunas.split(',').map(function (c) { return c.trim(); });
        resultado = resultado.map(function (linha) {
          var proj = {};
          cols.forEach(function (c) { proj[c] = linha[c]; });
          return proj;
        });
      } else {
        resultado = resultado.map(function (linha) { return Object.assign({}, linha); });
      }
      if (this.unico) {
        if (!resultado.length) {
          return { data: null, error: { message: 'Registro não encontrado.' } };
        }
        return { data: resultado[0], error: null };
      }
      return { data: resultado, error: null };
    };
    Consulta.prototype.then = function (resolve, reject) {
      try {
        resolve(this.executar());
      } catch (e) {
        if (reject) reject(e);
        else resolve({ data: null, error: { message: String(e && e.message || e) } });
      }
    };

    return {
      auth: {
        getUser: function () {
          var email = null;
          try { email = localStorage.getItem(USER_KEY); } catch (e) { /* ignore */ }
          return Promise.resolve({
            data: { user: email ? { id: 'demo', email: email } : null },
            error: null
          });
        },
        signInWithPassword: function (credenciais) {
          var email = (credenciais && credenciais.email || '').trim();
          var password = (credenciais && credenciais.password) || '';
          if (!email || !password) {
            return Promise.resolve({
              data: { user: null },
              error: { message: 'Preencha email e senha.' }
            });
          }
          try { localStorage.setItem(USER_KEY, email); } catch (e) { /* ignore */ }
          return Promise.resolve({ data: { user: { id: 'demo', email: email } }, error: null });
        },
        signOut: function () {
          try { localStorage.removeItem(USER_KEY); } catch (e) { /* ignore */ }
          return Promise.resolve({ error: null });
        }
      },
      from: function (tabela) {
        return new Consulta(tabela);
      }
    };
  }
})();
