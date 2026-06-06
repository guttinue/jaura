# Jaura

Jaura e uma plataforma web SaaS para centralizar a gestao de projetos de clientes que hoje ficam espalhados em varios boards do Jira. O produto foi desenhado a partir do caso da Valcann, empresa de infraestrutura cloud/AWS que usa Jira como fonte operacional de projetos, tarefas, prazos, responsaveis e status.

O objetivo do MVP e reduzir a leitura manual de board por board e entregar uma visao unica de carteira: quais projetos estao no prazo, quais estao em risco, quais estao bloqueados, quem e o CM responsavel, quais tarefas estao abertas e o que o cliente pode acompanhar sem acessar a operacao interna da empresa.

## O que a plataforma entrega

- Dashboard operacional com todos os projetos sincronizados do Jira.
- Tabela de projetos com filtros por CM, projeto e temperatura.
- Visao por CM, mostrando carteira, volume de issues e impedimentos.
- Analytics com progresso, distribuicao de saude e volume de trabalho.
- Portal do Cliente, com uma visao filtrada para cliente acompanhar apenas os proprios projetos.
- Area de Configuracoes/Admin para usuarios, roles e status da integracao.
- Integracao com Jira Cloud via API REST.
- Modo demo quando as credenciais do Jira nao estao configuradas.
- Seed de dados para criar uma simulacao realista com 20 projetos em uma conta Jira nova.

## Modelo de dominio

No Jira da Valcann, a estrutura observada segue esta logica:

```text
Cliente -> Jira Project -> Epic -> Story/Task -> Subtask
```

No Jaura, essa estrutura vira:

```text
Cliente/Project Jira -> Projeto no painel Jaura
Epic -> Frente de trabalho
Story/Task -> Issue operacional
Sprint -> Ciclo atual, quando existir
Version/Milestone -> Marco critico
```

Cada projeto agregado pelo Jaura possui:

- nome e chave Jira;
- cliente;
- CM responsavel;
- progresso;
- temperatura;
- total de tarefas;
- tarefas concluidas;
- tarefas bloqueadas;
- ultima atualizacao;
- lista de issues com status, prioridade, prazo, tipo e responsavel.

## Temperatura dos projetos

O MVP usa uma regra pragmatica para indicar saude:

| Temperatura | Criterio atual |
|---|---|
| No prazo | Progresso alto e sem bloqueios |
| Em risco | Progresso intermediario ou abaixo do esperado |
| Bloqueado | Existem impedimentos ou progresso muito baixo |

Essa regra esta em `server.js` e pode ser refinada com a Valcann depois que os criterios oficiais forem fechados.

## Perfis e acesso

O login atual e mockado no frontend, suficiente para validar fluxo de produto antes de implementar autenticacao real.

| Perfil | Acesso |
|---|---|
| Admin | Todas as telas, incluindo Configuracoes |
| Gestao | Dashboard, Projetos, CMs, Analytics e Portal do Cliente |
| CM | Dashboard, Projetos, CMs, Analytics e Portal do Cliente |
| Comercial | Dashboard, Projetos, Analytics e Portal do Cliente |
| Cliente | Apenas Portal do Cliente, filtrado por projeto permitido |

Acessos de demo:

```text
admin@jaura.com / admin
gestao@valcann.com.br / gestao
cm@valcann.com.br / cm
comercial@valcann.com.br / comercial
cliente@aurora.com / cliente
```

## Stack atual

- Node.js 20+
- Servidor HTTP nativo em `server.js`
- Frontend sem build step, servido a partir de `public/`
- HTML, CSS e JavaScript vanilla
- Jira Cloud REST API v3

Nao ha banco de dados nesta fase. A fonte de dados e a API do Jira, com fallback para dados demo locais.

## Estrutura do repositorio

```text
.
├── public/
│   ├── index.html       # Shell da aplicacao
│   ├── app.js           # Rotas, login mockado, views e consumo da API local
│   └── styles.css       # Tema visual e layout responsivo
├── scripts/
│   ├── seed-jaura-jira.mjs # Cria 20 projetos ficticios no Jira novo
│   └── smoke-test.mjs      # Teste de integracao basico da plataforma
├── docs/
│   ├── PRODUCT.md
│   ├── DESIGN.md
│   ├── PLANO_DE_ACAO_JAURA.md
│   ├── jaura_briefing_tecnico.md
│   └── JIRA_ESTRUTURA_FICTICIA_MVP.md
├── server.js            # Servidor local, integracao Jira e agregacao de dados
├── package.json
├── .env.example
└── README.md
```

## Configuracao

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

Configure:

```env
PORT=4173
JIRA_BASE_URL=https://jaura.atlassian.net
JIRA_EMAIL=seu-email@empresa.com
JIRA_API_TOKEN=seu-token-atlassian
JIRA_JQL=project is not EMPTY ORDER BY updated DESC
```

O arquivo `.env` e ignorado pelo Git e nao deve ser enviado para o GitHub.

## Como gerar o token do Jira

1. Acesse a conta Atlassian que tem permissao no Jira.
2. Abra:

```text
https://id.atlassian.com/manage-profile/security/api-tokens
```

3. Crie um token, por exemplo `Jaura MVP`.
4. Copie o token para `JIRA_API_TOKEN` no `.env`.

O email usado em `JIRA_EMAIL` deve ser o mesmo usuario Atlassian dono do token.

## Como rodar

Instale dependencias se necessario:

```bash
npm install
```

Inicie o servidor:

```bash
npm run dev
```

Abra:

```text
http://127.0.0.1:4173
```

Se o Jira estiver configurado, o Jaura consome a API real. Se nao estiver, usa modo demo local.

## Scripts disponiveis

```bash
npm run dev
npm run start
npm run seed:jira
npm run seed:jira:apply
npm run test:smoke
```

| Script | Funcao |
|---|---|
| `npm run dev` | Inicia o servidor local |
| `npm run start` | Alias de producao local para `node server.js` |
| `npm run seed:jira` | Mostra o plano de seed sem criar nada |
| `npm run seed:jira:apply` | Cria os projetos e issues ficticios no Jira configurado |
| `npm run test:smoke` | Valida API local, integracao Jira, dados e regras basicas de acesso |

## Seed do Jira

O seed foi criado para popular uma conta Jira nova com um cenario realista de apresentacao.

Ele cria:

- 20 projetos/clientes, de `JA01` a `JA20`;
- mistura de projetos Scrum e Kanban;
- 4 epics por projeto;
- centenas de tasks/stories ficticias;
- prazos, prioridades, responsaveis e descricoes;
- distribuicao de saude entre no prazo, em risco e bloqueado.

Antes de aplicar:

```bash
npm run seed:jira
```

Para criar no Jira configurado:

```bash
npm run seed:jira:apply
```

Por seguranca, o script so aceita rodar em:

```text
https://jaura.atlassian.net
```

Isso evita criar dados por acidente na conta antiga da Valcann.

## Integracao com Jira

Endpoints externos usados:

```text
GET /rest/api/3/myself
GET /rest/api/3/project
GET /rest/api/3/search/jql
POST /rest/api/3/project
POST /rest/api/3/issue
GET /rest/api/3/issue/{issueKey}/transitions
POST /rest/api/3/issue/{issueKey}/transitions
```

Endpoints locais do Jaura:

```text
GET /api/health
GET /api/projects
```

`/api/projects` retorna:

```json
{
  "source": "jira",
  "configured": true,
  "message": "Dados sincronizados pela API do Jira.",
  "projects": []
}
```

## Observacao sobre o seed e o template do Jira

Alguns templates do Jira Cloud nao preservam exatamente os status e tipos planejados ao criar issues por API. Para manter a demonstracao fiel ao produto, o agregador em `server.js` enriquece os projetos `JA01` a `JA20` com:

- cliente;
- CM;
- progresso planejado;
- tarefas concluidas;
- bloqueios;
- status operacional;
- tipos `Epic`, `Task` e `Story`;
- responsaveis distribuidos.

Isso permite que a UI demonstre um cenario realista mesmo quando o Jira retorna dados muito crus do template inicial.

## Cenario atual de demo

O cenario validado possui:

- 20 projetos ficticios Jaura;
- 8 CMs;
- 12 responsaveis distribuidos em tarefas;
- tarefas em `Done`, `In Progress`, `To Do` e `Bloqueado`;
- projetos no prazo, em risco e bloqueados;
- cliente demo vinculado ao projeto `JA01`.

Resumo esperado pelo smoke test:

```json
{
  "projects": 21,
  "jauraProjects": 20,
  "ja01": {
    "progress": 83,
    "temperature": "no-prazo"
  }
}
```

## Testes

Com o servidor local rodando:

```bash
npm run test:smoke
```

O smoke test valida:

- `GET /api/health`;
- `GET /api/projects`;
- presenca dos 20 projetos `JAxx`;
- CMs esperados;
- projeto `JA01` vinculado ao Cliente Aurora;
- tarefas concluidas;
- bloqueios;
- assets principais servidos;
- existencia das telas de login e portal do cliente;
- restricoes basicas de rota por perfil.

## Fluxo recomendado de desenvolvimento

1. Atualizar o repositorio:

```bash
git fetch origin
```

2. Rodar o servidor:

```bash
npm run dev
```

3. Validar a integracao:

```bash
npm run test:smoke
```

4. Fazer alteracoes no frontend/backend.

5. Repetir smoke test.

6. Commitar e enviar:

```bash
git add .
git commit -m "Descricao da alteracao"
git push origin main
```

## O que ainda falta para uma versao de producao

- Autenticacao real com sessao segura.
- Persistencia de usuarios, roles e vinculo cliente-projeto.
- Banco/cache para reduzir chamadas ao Jira.
- Webhooks ou polling controlado para sincronizacao.
- Multi-tenant real.
- Auditoria de acesso.
- Refinamento oficial da regra de temperatura.
- Exportacao de relatorios.
- Pagina de detalhe por projeto.
- Testes automatizados com browser.

## Documentos de apoio

- `docs/PRODUCT.md`: definicao de produto e principios.
- `docs/DESIGN.md`: direcao visual.
- `docs/jaura_briefing_tecnico.md`: briefing tecnico completo.
- `docs/PLANO_DE_ACAO_JAURA.md`: plano de execucao.
- `docs/JIRA_ESTRUTURA_FICTICIA_MVP.md`: leitura do Jira atual e estrutura ficticia do MVP.
