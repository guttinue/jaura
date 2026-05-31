# Plano de Ação — Projeto Jaura

Versão 1.0 — Maio de 2026

## 1. Objetivo do projeto

Construir o MVP do Jaura, uma plataforma web integrada à API do Jira para centralizar a visão dos projetos da Valcann, reduzindo o tempo de consolidação semanal de aproximadamente 1h40 para menos de 20 minutos e dando autonomia ao time Comercial, CMs e Gestão para acompanhar status, progresso e bloqueios sem abrir múltiplos dashboards.

## 2. Documentos analisados

- `Requisitos – Grupo 5 (1).docx`: análise de domínio, atores, processos, técnicas de coleta, achados, histórias de usuário, objetivos SMART, critérios de aceitação e priorização MoSCoW.
- `jaura_briefing_tecnico.md`: visão técnica do produto, integração Jira, arquitetura esperada, módulos da plataforma, escopo MVP, restrições e cliente-piloto.
- `DESIGN.md`: direção visual, paleta, tipografia, componentes, regras de UI e tom do design system.
- `valcann_enterprise_identity_gateway.html`: protótipo navegável com telas de Login, Admin, Dashboard, Projects, Teams e Analytics.

## 3. Escopo do MVP

O MVP deve entregar a dor central identificada: eliminar a navegação manual entre dashboards do Jira e disponibilizar uma visão unificada, objetiva e filtrável dos projetos.

Funcionalidades obrigatórias:

- Autenticação por email e senha.
- Controle de acesso por roles: Admin, CM, Comercial e Gestão.
- Dashboard com todos os projetos ativos.
- Tela de projetos com filtros por status e CM.
- Indicador de temperatura por projeto: no prazo, em risco, bloqueado.
- Percentual de avanço calculado automaticamente.
- Destaque imediato para projetos bloqueados.
- Detalhe de projeto acessível por clique.
- Painel Admin para cadastrar, editar, suspender e reativar usuários.
- Provisionamento de usuário com senha inicial baseada no prefixo do email.

Fora do MVP:

- SSO e login com Google.
- Alertas por email ou Slack.
- Histórico de status.
- Recomendações de eficiência por IA.
- Integrações com Asana, Monday, Linear ou outras ferramentas.
- Dashboard personalizado por perfil.

## 4. Decisões pendentes

1. Confirmar arquitetura final do backend: Node.js ou Python.
2. Confirmar estratégia de autenticação com Jira: OAuth 2.0 ou API Token por instância.
3. Definir se a primeira entrega será multi-tenant real ou preparada para multi-tenant com apenas a Valcann como tenant inicial.
4. Resolver inconsistência documental: o documento de requisitos menciona, em um trecho, solução "nativa no Jira", enquanto o briefing técnico e a análise de sistemas apontam para plataforma externa integrada via API. A decisão recomendada é manter a plataforma externa, pois essa é a arquitetura detalhada no briefing técnico.
5. Validar com Dácio Augusto a fórmula inicial de temperatura e os limites de risco.

## 5. Plano por fases

### Fase 0 — Alinhamento e preparação

Prazo sugerido: 2 a 3 dias.

Entregáveis:

- Reunião de kickoff com Product, líder técnico e squad.
- Confirmação do escopo Must Have.
- Documento curto de decisão técnica: stack, autenticação Jira, banco, cache e hospedagem.
- Checklist de padronização mínima dos status no Jira da Valcann.

Ações:

- Validar a lista de status equivalentes entre boards, por exemplo: "Em andamento" e "In Progress".
- Mapear quais projetos e boards entram no piloto.
- Definir usuário técnico ou app OAuth para conexão com Atlassian.
- Confirmar quais roles terão acesso a quais telas.

Critério de conclusão:

- Time consegue acessar a instância Jira piloto e listar projetos, issues e usuários via API.

### Fase 1 — Fundação técnica e integração Jira

Prazo sugerido: Sprint 1.

Entregáveis:

- Backend inicial com autenticação interna.
- Modelo de dados base: Tenant, Usuario, Cliente, Projeto, Tarefa, Sprint, Milestone.
- Conector Jira com leitura de projetos e tarefas.
- Cache inicial para evitar rate limit.
- Cálculo de progresso por projeto.
- Primeira tela de login funcional.

Ações:

- Criar endpoints internos para projetos, usuários e autenticação.
- Implementar sincronização por polling inicial, sugerido a cada 5 minutos.
- Salvar dados sincronizados com isolamento por tenant.
- Implementar cálculo: tarefas concluídas / total de tarefas x 100.
- Criar tratamento para status não padronizados e alertar no onboarding.

Histórias cobertas:

- US017: autenticação.
- US001: visualização de todos os projetos.
- US012: percentual de avanço.

Critérios de aceite principais:

- Login válido redireciona para o Dashboard.
- Todos os projetos ativos do Jira piloto aparecem no sistema.
- Cada projeto exibe nome, cliente, CM responsável, status e percentual.
- Tela carrega em menos de 3 segundos com até 50 projetos.

### Fase 2 — Dashboard e Projetos MVP

Prazo sugerido: Sprint 1.

Entregáveis:

- Dashboard Overview com projetos ativos e bloqueados em destaque.
- Projects Page com grid de cards.
- Filtros por status e CM.
- Temperatura visual por projeto.
- Detalhe de projeto com tarefas, progresso, sprint atual e responsáveis.

Ações:

- Implementar os estados de temperatura:
  - No prazo: progresso maior ou igual ao esperado para a data atual.
  - Em risco: progresso entre 70% e 99% do esperado.
  - Bloqueado: tarefa bloqueada ou progresso abaixo de 70% do esperado.
- Exibir badge colorido por temperatura.
- Garantir destaque visual para bloqueados no dashboard e na tela de projetos.
- Implementar abertura do detalhe ao clicar no card.
- Criar botão de retorno ao painel preservando filtros.

Histórias cobertas:

- US001: tela única de projetos.
- US002: filtro por status.
- US003: Comercial visualiza projetos por CM.
- US004: temperatura do projeto.
- US005: identificação de bloqueados.
- US006: detalhe do projeto.

Critérios de aceite principais:

- Projetos bloqueados aparecem sem necessidade de filtro.
- Cada card tem badge de temperatura e barra de progresso.
- Comercial consegue filtrar por CM.
- Clique no card abre detalhe sem sair da plataforma.

### Fase 3 — Admin e controle de acesso

Prazo sugerido: Sprint 2.

Entregáveis:

- Admin Panel funcional.
- CRUD de usuários.
- Roles Admin, CM, Comercial e Gestão.
- Suspensão e reativação de usuários.
- Provisão de novos acessos com senha inicial.
- Restrição de acesso ao Admin Panel apenas para Admin.

Ações:

- Implementar middleware de autorização por role.
- Criar formulário com nome, email e role.
- Gerar senha inicial pelo prefixo do email.
- Definir status ACTIVE e SUSPENDED.
- Registrar auditoria básica de criação e suspensão de usuários.

Histórias cobertas:

- US011: gestão de acessos e permissões.
- US016: provisionamento de acesso.

Critérios de aceite principais:

- Apenas Admin acessa o painel.
- Admin cadastra, edita, suspende e reativa usuários.
- Usuário criado recebe status ACTIVE e consegue autenticar.

### Fase 4 — Features Should Have

Prazo sugerido: Sprint 2.

Entregáveis:

- Team Productivity no Dashboard.
- Teams / Tasks por colaborador.
- Filtro por cliente.
- Critical Milestones.

Ações:

- Consumir responsáveis das issues no Jira.
- Agrupar tarefas ativas por colaborador.
- Calcular carga simples por quantidade de tarefas ativas e bloqueadas.
- Exibir milestones próximos com data, prioridade, equipe e tarefas restantes.
- Implementar filtro por cliente na tela de projetos.

Histórias cobertas:

- US007: métricas de produtividade.
- US008: tarefas por colaborador.
- US009: filtro por cliente.
- US013: milestones críticos.

Critérios de aceite principais:

- Cards por colaborador exibem ID Jira, título e status da tarefa.
- Filtro por cliente combina com filtro por status.
- Milestones de alta prioridade aparecem destacados.

### Fase 5 — Analytics e exportação

Prazo sugerido: Sprint 3.

Entregáveis:

- Tela de Analytics com sprint atual, progresso global, dias restantes e total de stories.
- Gráfico de épicos concluídos realizado vs. meta.
- Métricas: throughput, cycle time, lead time e quality score.
- Exportação em PDF ou CSV.

Ações:

- Definir fórmula operacional de cada métrica com o Product.
- Validar quais dados necessários existem no Jira.
- Criar camada de agregação para métricas históricas.
- Implementar botão de exportação.

Histórias cobertas:

- US010: analytics de progresso.
- US015: exportar relatório.

Critérios de aceite principais:

- Analytics mostra sprint atual e métricas calculadas automaticamente.
- Relatório exportado contém projetos ativos, progresso, métricas e status.

## 6. Backlog priorizado

### Must Have

- US017 — Autenticar no sistema.
- US001 — Visualizar todos os projetos em uma única tela.
- US012 — Ver percentual de avanço calculado automaticamente.
- US004 — Ver temperatura de cada projeto.
- US005 — Identificar projetos bloqueados imediatamente.
- US002 — Filtrar projetos por status.
- US003 — Comercial visualizar projetos de qualquer CM.
- US006 — Acessar detalhes do projeto.
- US011 — Gerenciar acessos e permissões.
- US016 — Provisionar novos usuários.

### Should Have

- US007 — Métricas de produtividade.
- US008 — Tarefas por colaborador.
- US009 — Filtro por cliente.
- US010 — Analytics de progresso.
- US013 — Milestones críticos.

### Could Have

- US014 — Busca por nome de projeto ou cliente.
- US015 — Exportação de relatório.

### Won't Have no MVP

- US018 — Recomendações automatizadas de eficiência.

## 7. Arquitetura recomendada

Frontend:

- React ou Next.js.
- Dark theme seguindo o design system "The Sovereign Deep".
- Telas baseadas no protótipo existente: Login, Dashboard, Projects, Teams, Analytics e Admin.

Backend:

- API própria em Node.js ou Python.
- Autenticação interna com JWT.
- Controle de roles no backend.
- Camada de integração com Atlassian REST API v3.
- Cache obrigatório para reduzir rate limit.
- Banco relacional para usuários, tenants, cache operacional e auditoria.

Integração Jira:

- Endpoints prioritários:
  - `GET /rest/api/3/project`
  - `GET /rest/api/3/issue/search`
  - `GET /rest/api/3/project/{id}/versions`
  - `GET /rest/api/3/board/{id}/sprint`
  - `GET /rest/api/3/user/search`
  - `GET /rest/api/3/myself`
- JQL inicial:

```text
project in projectsWhereUserHasPermission("VIEW_ISSUES") AND statusCategory != Done ORDER BY updated DESC
```

## 8. Riscos e mitigação

| Risco | Impacto | Mitigação |
|---|---|---|
| Status inconsistentes entre boards do Jira | Temperatura e filtros incorretos | Criar checklist de padronização e alerta de onboarding |
| Rate limit da Atlassian API | Lentidão e falhas de sincronização | Cache, polling controlado e paginação |
| Falta de campos de risco/temperatura no Jira | Cálculo subjetivo ou incompleto | Derivar temperatura de progresso, prazo e bloqueios |
| Permissões do Jira não refletem roles de negócio | Comercial/Gestão sem regra adequada | Implementar RBAC dentro do Jaura |
| Dados desatualizados pelos CMs | Painel não reflete realidade | Mostrar horário da última sincronização e incentivar padronização |
| Escopo avançar para analytics cedo demais | MVP atrasado | Tratar analytics completo como Sprint 3 |
| LGPD e dados sensíveis | Risco jurídico e reputacional | Criptografia, isolamento por tenant, menor privilégio e auditoria |

## 9. Indicadores de sucesso

- Reduzir o tempo de consolidação semanal de aproximadamente 1h40 para menos de 20 minutos.
- Exibir 100% dos projetos ativos da Valcann em uma única tela.
- Exibir temperatura em 100% dos projetos do piloto.
- Permitir que o Comercial consulte status sem solicitar repasse ao CM.
- Carregar a tela principal em menos de 3 segundos com até 50 projetos.
- Identificar projetos bloqueados sem necessidade de filtro manual.

## 10. Próximos passos imediatos

1. Validar com Dácio Augusto o escopo Must Have e a fórmula de temperatura.
2. Confirmar stack backend e estratégia de autenticação com Jira.
3. Mapear e padronizar status dos boards piloto no Jira.
4. Criar esqueleto técnico do frontend, backend, banco e cache.
5. Implementar login e sincronização inicial com Jira.
6. Entregar Dashboard e Projects Page com dados reais do piloto.
7. Validar com CM e Comercial se a tela única substitui a rotina atual de reunião.

## 11. Ordem recomendada de entrega

1. Acesso técnico ao Jira e prova de leitura via API.
2. Login interno e roles.
3. Sincronização e cache dos projetos.
4. Dashboard com lista unificada.
5. Cards de projeto com progresso e temperatura.
6. Filtros por status e CM.
7. Detalhe do projeto.
8. Admin Panel.
9. Tarefas por colaborador e milestones.
10. Analytics e exportação.

