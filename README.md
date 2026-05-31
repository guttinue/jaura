# Jaura

Primeira base funcional do Jaura: painel operacional com visão geral, tabela de projetos, visão por CM, analytics e um servidor local preparado para consultar a API do Jira.

## Como rodar

```bash
npm run dev
```

Abra:

```text
http://localhost:4173
```

## Usar API do Jira

Crie um arquivo `.env` ou exporte as variáveis antes de iniciar o servidor. O arquivo `.env.example` é apenas um modelo; o servidor lê somente `.env`.

```bash
export JIRA_BASE_URL="https://sua-empresa.atlassian.net"
export JIRA_EMAIL="seu-email@empresa.com"
export JIRA_API_TOKEN="seu-token-atlassian"
npm run dev
```

Também pode copiar o modelo:

```bash
cp .env.example .env
```

Depois edite o `.env` com os dados reais.

Sem essas variáveis, a página roda em modo demo para validar o fluxo visual.

## Estrutura

```text
public/      Interface web
server.js    Servidor local e integração com Jira
docs/        Documentos de apoio, requisitos, briefing e protótipo antigo
```

O arquivo `.env` não deve ser enviado para o GitHub.

## API local

- `GET /api/health`: mostra se o Jira está configurado.
- `GET /api/projects`: retorna projetos agregados a partir das issues do Jira, ou dados demo quando a conexão ainda não está configurada.

## Próxima etapa

- Adicionar tela de login.
- Persistir usuários e roles.
- Implementar detalhe de projeto.
- Refinar o cálculo de temperatura com as regras validadas pela Valcann.
