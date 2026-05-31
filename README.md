# Jaura

Primeira base funcional do Jaura: uma pagina inicial operacional com resumo de projetos, filtros de temperatura e um servidor local preparado para consultar a API do Jira.

## Como rodar

```bash
npm run dev
```

Abra:

```text
http://localhost:4173
```

## Usar API do Jira

Crie um arquivo `.env` ou exporte as variaveis antes de iniciar o servidor. O arquivo `.env.example` e apenas um modelo; o servidor le somente `.env`.

```bash
export JIRA_BASE_URL="https://sua-empresa.atlassian.net"
export JIRA_EMAIL="seu-email@empresa.com"
export JIRA_API_TOKEN="seu-token-atlassian"
npm run dev
```

Tambem pode copiar o modelo:

```bash
cp .env.example .env
```

Depois edite o `.env` com os dados reais.

Sem essas variaveis, a pagina roda em modo demo para validar o fluxo visual.

## API local

- `GET /api/health`: mostra se o Jira esta configurado.
- `GET /api/projects`: retorna projetos agregados a partir das issues do Jira, ou dados demo quando a conexao ainda nao esta configurada.

## Proxima etapa

- Adicionar tela de login.
- Persistir usuarios e roles.
- Implementar detalhe de projeto.
- Refinar o calculo de temperatura com as regras validadas pela Valcann.
