# Lista Dinâmica de Clientes de Coleta

Sistema web simples para a equipe consultar, em segundos, **qual motorista coleta qual cliente** — com pesquisa dinâmica, lista por motorista e registro das coletas do dia.

![Lista de clientes por motorista, com pesquisa](docs/screenshot-rotas.png)

## Por que ele nasceu

> O sistema funciona como uma lista dinâmica onde podemos verificar qual motorista coleta qual cliente caso alguém tenha dúvida. A lista nasceu para substituir a lista que tínhamos, que era nada intuitiva, sem pesquisa dinâmica e que por vezes imprimíamos para poder utilizar.

Em vez de procurar em uma lista impressa (que desatualizava rápido), a equipe abre a página, digita o nome da empresa ou um trecho do endereço e vê na hora de qual motorista é aquela coleta. O endereço pode ser copiado com um toque, o que ajuda na hora de montar a rota do dia.

## Funcionalidades

- **Lista por motorista** — abas para alternar entre os motoristas e ver os clientes de cada um.
- **Pesquisa dinâmica** — filtra enquanto digita, por empresa ou endereço, sem recarregar a página.
- **Copiar endereço** — botão em cada cliente copia `EMPRESA — ENDEREÇO` para a área de transferência.
- **Cadastro e edição de clientes** — adicionar novo ponto de coleta, corrigir endereço ou trocar o motorista responsável.
- **Coletas do dia** — registro do que foi coletado em cada data, com empresa, endereço e quantidade de pacotes, incluindo editar e excluir lançamentos.
- **Login** — acesso com e-mail e senha (Supabase Auth) quando ligado a um banco real.
- **Modo demonstração** — sem nenhuma configuração, roda com dados fictícios no próprio navegador (veja abaixo).
- **Layout responsivo** — pensado para consultar no celular durante a rota, e com impressão limpa da lista.

![Coletas do dia por motorista e data](docs/screenshot-coletas.png)

## Como rodar (modo demonstração)

Não precisa instalar nada nem criar conta:

1. Clone ou baixe este repositório.
2. Abra `pages/login.html` no navegador — ou sirva a pasta com qualquer servidor estático, por exemplo:

   ```bash
   python3 -m http.server 8000
   # depois acesse http://localhost:8000/pages/login.html
   ```

3. Na tela de login aparece o aviso de **modo demonstração**: entre com qualquer e-mail e senha.

Nesse modo, os clientes e as coletas são **dados fictícios de exemplo** (Padaria Exemplo, Farmácia Exemplo etc.), guardados no `localStorage` do navegador. Dá para cadastrar, editar e excluir à vontade: nada sai do seu computador. Para voltar aos dados de exemplo, limpe os dados do site no navegador.

## Como ligar um Supabase de verdade

Para usar com dados reais e login de verdade:

1. Crie um projeto no [Supabase](https://supabase.com).
2. No editor SQL do projeto, rode [`create_tables.sql`](create_tables.sql) — ele cria as tabelas `coletas` e `historico_coletas` com Row Level Security (só usuários autenticados acessam).
3. Opcional: rode [`seed_exemplo.sql`](seed_exemplo.sql) para começar com os clientes fictícios de exemplo.
4. Em **Authentication > Users**, crie o usuário (e-mail e senha) que vai entrar no sistema.
5. Copie [`config.example.js`](config.example.js) para `config.js` e preencha com a URL e a chave `anon` do seu projeto (**Settings > API**).
6. Abra `pages/login.html` e entre com o usuário criado.

O `config.js` já está no `.gitignore`: ele guarda as chaves do seu projeto e **não deve ir para o repositório**. Sem ele, o sistema volta automaticamente para o modo demonstração.

## Estrutura do projeto

```
.
├── pages/
│   ├── login.html       # tela de entrada
│   ├── rotas.html       # lista dinâmica de clientes por motorista (com pesquisa)
│   ├── coletas.html     # coletas realizadas no dia
│   ├── admin.html       # cadastro de novo cliente de coleta
│   └── edit.html        # edição de um cliente de coleta
├── js/
│   ├── supabase-client.js  # escolhe Supabase real ou modo demonstração
│   ├── auth.js             # verificação de sessão
│   ├── login.js            # login
│   ├── rotas.js            # lista, abas, pesquisa e copiar endereço
│   ├── coletas.js          # coletas do dia (histórico)
│   ├── admin.js            # cadastro
│   └── edit.js             # edição/exclusão
├── css/styles.css       # folha de estilos única (azul + amarelo)
├── assets/logo.svg      # marca do sistema
├── config.example.js    # modelo de configuração do Supabase
├── create_tables.sql    # criação das tabelas + RLS
└── seed_exemplo.sql     # dados fictícios de exemplo
```

## Tecnologias

- HTML, CSS e JavaScript puros — sem framework e sem etapa de build.
- [Supabase](https://supabase.com) (PostgreSQL + Auth) como backend opcional, via CDN.
- Modo demonstração local com a mesma API do cliente Supabase, sobre `localStorage`.

## Licença

Distribuído sob a licença [MIT](LICENSE).

---

Desenvolvido por [Douglas](https://www.linkedin.com/in/devdouglas97/)
