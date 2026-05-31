# Jaura — Briefing Técnico
**Documento para o líder técnico | Versão 1.0 | Maio 2026**

---

## 1. O que é o Jaura

O Jaura é uma **plataforma web SaaS** integrada à API do Jira que centraliza todos os projetos de todos os clientes de uma empresa em uma única interface. O produto nasceu de uma dor real identificada na Valcann, empresa de computação em nuvem e prestação de serviços de infraestrutura AWS.

**O problema que resolve:** o time da Valcann abria de 3 a 4 dashboards por reunião semanal para consolidar manualmente o status de cada projeto, consumindo ~1h40 de reunião. O comercial não tinha acesso autônomo a nenhuma informação — dependia inteiramente de repasse do CM.

**O que o Jaura entrega:** uma plataforma externa com visão unificada de todos os projetos, indicador de temperatura, percentual de avanço, tarefas por colaborador e analytics de progresso — tudo sincronizado via API do Jira, sem precisar abrir o Jira.

---

## 2. Stack e integração

### Integração
- **Fonte de dados:** 100% via [Atlassian REST API v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/)
- **Autenticação com o Jira:** OAuth 2.0 (Authorization Code Flow) ou API Token por instância
- **Endpoints principais que o Jaura precisa consumir:**

```
GET /rest/api/3/project                  → listar todos os projetos
GET /rest/api/3/issue/search             → buscar issues/tarefas (JQL)
GET /rest/api/3/project/{id}/versions    → milestones/versões
GET /rest/api/3/board/{id}/sprint        → sprints ativos
GET /rest/api/3/user/search              → colaboradores
GET /rest/api/3/myself                   → perfil do usuário autenticado
```

- **JQL base para agregar todos os projetos ativos:**
```
project in projectsWhereUserHasPermission("VIEW_ISSUES") AND statusCategory != Done ORDER BY updated DESC
```

### Pré-requisito no lado do cliente
Antes de conectar, o cliente (Valcann ou qualquer outro) precisa **padronizar os valores de status** nos projetos do Jira. Sem padronização, a API retorna dados inconsistentes. O Jaura pode exibir um alerta de onboarding caso detecte nomenclaturas divergentes.

---

## 3. Arquitetura esperada

```
┌─────────────────────────────────────┐
│           Jaura Web App             │
│  (React ou Next.js — dark theme)    │
└────────────────┬────────────────────┘
                 │ REST / GraphQL
┌────────────────▼────────────────────┐
│           Jaura Backend             │
│  (Node.js / Python — a definir)     │
│  - Autenticação (JWT + roles)       │
│  - Cache de dados do Jira           │
│  - Cálculo de métricas              │
│  - Gestão de usuários               │
└────────────────┬────────────────────┘
                 │ API REST v3
┌────────────────▼────────────────────┐
│         Atlassian Jira API          │
│  (instância do cliente)             │
└─────────────────────────────────────┘
```

**Observações:**
- O backend deve fazer cache dos dados do Jira (ex: Redis ou banco relacional) para evitar rate limiting e garantir performance
- A sincronização pode ser por polling (ex: a cada 5 min) ou via webhooks do Jira para atualizações em tempo real
- O Jaura é multi-tenant: cada empresa conecta sua própria instância do Jira

---

## 4. Módulos da plataforma

### 4.1 Autenticação e controle de acesso

- Login por email e senha (JWT)
- Roles: **Admin, Customer Manager (CM), Comercial, Gestão**
- Senha gerada automaticamente com base no prefixo do email (ex: `fulano@empresa.com` → senha inicial `fulano`)
- Apenas Admin acessa o painel de gestão de usuários
- Cada role vê o mesmo dado, mas com filtros pré-aplicados (ex: CM vê seus próprios projetos por padrão)

### 4.2 Dashboard Overview

Tela principal. Exibe:

| Componente | Descrição |
|---|---|
| Projects Overview | Total de projetos ativos com progresso de cada um (barra + %) |
| Team Productivity | Membros online / at capacity / overloaded |
| Analytics Pulse | Gráfico semanal de tarefas concluídas, a fazer e ativas |
| Critical Milestones | Próximos milestones com data, equipe, prioridade e tarefas restantes |
| Efficiency Recommendation | Sugestão automática de realocação quando equipe está subutilizada |

### 4.3 Projects Page

- Grid de cards, um por projeto
- Cada card exibe: nome, cliente, CM responsável, status, **badge de temperatura**, barra de progresso, contagem de tarefas
- Filtros: por status (Ativo, Impedido, Para Iniciar, Concluído), por cliente, por CM
- Busca por nome de projeto
- Clique no card abre o detalhe do projeto

**Lógica do indicador de temperatura:**

| Estado | Critério sugerido |
|---|---|
| 🟢 No prazo | Progresso ≥ esperado para a data atual |
| 🟡 Em risco | Progresso entre 70% e 99% do esperado |
| 🔴 Bloqueado | Há tarefas com status "bloqueado" OU progresso < 70% do esperado |

> O cálculo exato pode ser refinado com o cliente na fase de onboarding.

### 4.4 Teams / Tasks por Colaborador

- Cards por colaborador com foto, cargo e status de disponibilidade
- Cada card lista as tarefas ativas do colaborador com: ID Jira, título, status
- Painel lateral: Team Health (tarefas ativas, itens bloqueados, % de utilização de capacidade)
- Filtro por projeto

### 4.5 Analytics

- Sprint atual: nome, status, progresso global, dias restantes, total de stories
- Gráfico de épicos concluídos (realizado vs. meta) por mês
- Desempenho por colaborador: barra de tarefas (concluídas / ativas / para iniciar / impedidas)
- Backlog dividido por grupos: Atenção, Ativos, Pendentes
- Métricas no rodapé: **Throughput, Cycle Time, Lead Time, Quality Score**
- Botão "Exportar Relatório" (PDF ou CSV)

### 4.6 Admin Panel

- Formulário de provisão de novo usuário (nome, email, role)
- Access Directory: lista paginada de usuários com nome, email, role, status (Active/Suspended)
- Ações: editar usuário, suspender/reativar acesso
- Node Security Status: status da conexão com a instância do Jira do cliente

---

## 5. Telas do protótipo (referência visual)

O protótipo foi construído no Google Stitch. As 6 telas existentes são:

1. **Login** — autenticação por email/senha, opção SSO (futuro)
2. **Admin Panel** — gestão de usuários e status da conexão com o Jira
3. **Dashboard Overview** — visão macro com projetos, produtividade e milestones
4. **Projects Page** — grid de cards com filtros e badges de status
5. **Teams / Tasks por Colaborador** — visão granular de carga por pessoa
6. **Analytics / Visão Geral de Progresso** — métricas e gráficos de sprint

> **Design:** dark theme, paleta azul escuro + ciano como accent, tipografia sans-serif, cards com bordas sutis e badges coloridos para status.

---

## 6. Histórias de usuário prioritárias (MVP)

As histórias classificadas como **Must Have** definem o escopo mínimo do MVP:

| ID | História resumida |
|---|---|
| US001 | CM visualiza todos os projetos em uma única tela |
| US002 | CM filtra projetos por status |
| US003 | Comercial vê projetos de qualquer CM sem repasse |
| US004 | CM vê temperatura (saúde) de cada projeto |
| US005 | Head identifica projetos bloqueados imediatamente |
| US006 | CM acessa detalhes do projeto com um clique |
| US011 | Admin gerencia acessos e permissões |
| US012 | CM vê percentual de avanço calculado automaticamente |
| US016 | Admin provisiona novo usuário |
| US017 | Qualquer usuário autentica no sistema |

---

## 7. Restrições e dependências críticas

| Item | Detalhe |
|---|---|
| API Atlassian | O produto depende 100% da API do Jira. Mudanças de política da Atlassian impactam diretamente |
| Padronização de status | O cliente precisa padronizar os valores de status no Jira antes do onboarding |
| Multi-tenant | Cada empresa conecta sua própria instância — o backend precisa isolar os dados por tenant |
| LGPD | Dados de projetos e usuários são sensíveis — controle de acesso e criptografia são obrigatórios |
| Rate limit Jira | A API do Jira tem limite de requisições — cache no backend é obrigatório |

---

## 8. O que está fora do MVP (próximas ondas)

- Visão personalizada por perfil (dashboard diferente por role)
- Histórico de status de projetos
- Alertas automáticos por email/Slack quando projeto entra em risco
- Recomendações de eficiência por IA
- Integração com outros gestores de tarefas (Asana, Monday, Linear)
- SSO / login com Google

---

## 9. Cliente-piloto

**Valcann** — empresa de computação em nuvem, Recife. Presta serviços de infraestrutura AWS para múltiplos clientes. Usa o Jira como ferramenta central de gestão de projetos. É o caso de uso real que originou o produto e será o primeiro cliente a validar o MVP.

---

## 10. Contato do produto

Qualquer dúvida sobre escopo, regras de negócio ou priorização — falar com **Dácio Augusto** (Product / Comercial).

---

*Documento vivo. Atualizar conforme decisões técnicas forem tomadas.*
