# Estrutura Jira para demo do Jaura

## Observacao feita no Jira da Valcann

Data da leitura: 5 de junho de 2026.

Projetos observados no menu lateral:

| Projeto Jira | Tipo | Observacao |
|---|---|---|
| CLIENT-TEST3 (CT3) | Scrum | Board agrupado por Epic, com sprint ativa e botao de completar sprint |
| CLIENT-TEST2 (CT2) | Kanban | Board agrupado por Epic, sem backlog/sprint visivel |
| CLIENT-TEST1 (CT1) | Scrum | Estrutura equivalente ao CT3 |
| Kanban 2 (K2) | Kanban | Projeto adicional de teste |
| Gerenciamento de documentos (GDD) | Jira Work Management | Projeto fora do padrao Scrum/Kanban principal |

Padrao visual encontrado:

- Cada cliente aparece como um projeto separado no Jira.
- A navegacao de cada projeto traz Summary, Timeline, Board, Calendar, List, Forms, Docs e abas complementares.
- O Board pode ser agrupado por Epic.
- Dentro de cada Epic existem colunas To Do, In Progress e Done.
- Cards exibem chave Jira, titulo, tipo de item, responsavel e prazo quando existe.
- A Summary nativa traz cards de atividade recente, status overview, prioridade, tipos de work item, workload e progresso dos epics.

Exemplo CT3:

- Projeto: CLIENT-TEST3 (SCR)
- Epics: Project-1, Project-2, No Epic
- Colunas: To Do, In Progress, Done
- Cards vistos: Task-1, Task-2, Story-1, Story-2
- Um card estava vencido desde 13 de maio de 2026

Exemplo CT2:

- Projeto: CLIENT-TEST2 (KBN)
- Epics: Projeto-1, Projeto-2, Projeto-3
- Status overview: 7 work items
- Distribuicao: 1 To Do, 2 In Progress, 4 Done
- Summary: 4 completed, 4 updated, 0 created, 0 due soon nos ultimos/proximos 7 dias

## Como o Jaura deve replicar

O Jaura nao precisa copiar o Jira visualmente. A melhor traducao para o MVP e:

```text
Cliente Jira -> Projeto Jaura
Project Jira -> Card/linha de projeto no Jaura
Epic Jira -> Frente de trabalho dentro do projeto
Story/Task/Subtask -> Issue operacional
Sprint -> Ciclo atual quando o board for Scrum
Version/Milestone -> Marco critico com data e prioridade
```

## Massa ficticia criada no modo demo

O modo demo do app agora simula 20 clientes/projetos, em vez de 4. Cada item tem:

- Cliente
- Projeto
- CM responsavel
- Tipo de board simulado: Scrum ou Kanban
- Epics
- Tasks/Stories com status, prioridade, responsavel, prazo e atualizacao
- Milestone principal
- Temperatura calculada: No prazo, Em risco ou Bloqueado

Distribuicao de saude proposital para demonstracao:

| Saude | Uso na demo |
|---|---|
| No prazo | Projetos com progresso alto e sem bloqueios |
| Em risco | Projetos com progresso intermediario |
| Bloqueado | Projetos com impedimentos ativos ou progresso muito baixo |

## Leitura esperada para apresentacao

A historia do MVP deve ser:

1. O Jira atual mostra cada cliente em uma tela separada.
2. O Jaura agrega esses projetos em uma unica carteira operacional.
3. O CM nao precisa abrir board por board para saber risco, prazo, progresso e responsavel.
4. O Comercial e a Gestao conseguem consultar o status sem depender de repasse manual.
5. A demo com 20 projetos evidencia escala melhor que os 3 ou 4 projetos de teste do Jira atual.

## Endpoints Jira usados como base

```text
GET /rest/api/3/project
GET /rest/api/3/issue/search ou /rest/api/3/search/jql
GET /rest/agile/1.0/board/{id}/sprint
GET /rest/api/3/project/{id}/versions
```

Observacao tecnica: no codigo atual, o endpoint local `/api/projects` usa dados demo quando `.env` nao esta configurado. Quando Jira real estiver configurado, a agregacao vem da busca de issues via JQL.
