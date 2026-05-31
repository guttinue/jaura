# Product

## Register

product

## Users

Jaura atende times internos da Valcann que precisam acompanhar projetos sem abrir varias visoes do Jira: Customer Managers, Comercial, Gestao e Admins.

Customer Managers precisam enxergar rapidamente progresso, bloqueios, responsaveis e tarefas ativas para conduzir reunioes e acompanhar execucao. O Comercial precisa consultar status de projetos com autonomia, sem depender de repasse manual dos CMs. Gestao precisa identificar risco, projetos bloqueados e tendencia de entrega. Admins precisam provisionar usuarios, controlar roles e manter o acesso seguro.

O contexto de uso e operacional e recorrente: pessoas consultando informacoes de projeto durante reunioes, preparacoes comerciais, acompanhamento semanal e decisoes de priorizacao.

## Product Purpose

Jaura e uma plataforma web SaaS integrada a API do Jira que centraliza os projetos dos clientes da Valcann em uma unica interface. O produto existe para reduzir a consolidacao semanal manual de aproximadamente 1h40 para menos de 20 minutos e para dar autonomia a CM, Comercial e Gestao na leitura de status, progresso, bloqueios e responsabilidades.

O MVP deve cumprir os requisitos do cliente: autenticacao, roles, dashboard unificado, filtros por status e CM, temperatura por projeto, percentual de avanco, destaque para bloqueios, detalhe de projeto e painel administrativo para usuarios.

Sucesso significa que a Valcann consegue ver 100% dos projetos ativos do piloto em uma tela confiavel, identificar bloqueios sem filtro manual, consultar status sem repasse entre areas e carregar a tela principal em menos de 3 segundos com ate 50 projetos.

## Brand Personality

Confiavel, simples e executivo.

O produto deve transmitir controle e criterio, sem parecer burocratico. A interface deve falar com clareza, priorizar dados acionaveis e passar seguranca para usuarios que tomam decisoes com base no painel.

## Anti-references

Nao deve parecer um dashboard SaaS generico cheio de cards intercambiaveis, nem um clone visual do Jira. Tambem nao deve parecer uma ferramenta gamer, excessivamente neon, decorativa ou orientada a efeitos.

Nao deve sacrificar requisitos do cliente por escolhas visuais. O design deve servir a leitura operacional, ao controle de acesso, a seguranca dos dados e a clareza dos estados de projeto.

## Design Principles

1. Mostrar risco antes de detalhe: projetos bloqueados, em risco e atrasados devem aparecer sem exigir busca, filtro ou interpretacao longa.

2. Fazer o dado parecer confiavel: cada metrica importante deve ter origem, estado, ultima sincronizacao ou contexto suficiente para sustentar decisao.

3. Reduzir repasse manual: CM, Comercial e Gestao devem conseguir responder perguntas comuns de status sem abrir o Jira e sem depender de outra area.

4. Manter simplicidade executiva: telas densas sao aceitaveis quando ajudam a operacao, mas cada controle, grafico e painel deve ter uma funcao clara.

5. Proteger por padrao: roles, tenant, dados sensiveis, LGPD e auditoria devem aparecer nas decisoes de produto sempre que houver acesso, usuario ou informacao de cliente.

## Accessibility & Inclusion

Aplicar o necessario para uma interface operacional confiavel: contraste adequado no dark theme, estados de foco visiveis, navegacao por teclado nos fluxos principais, textos legiveis, indicadores que nao dependam apenas de cor e respeito a reducao de movimento quando houver animacoes.

O alvo pratico e WCAG AA nas superficies principais do MVP, sem adicionar complexidade visual ou funcional que atrapalhe a entrega dos requisitos do cliente.
