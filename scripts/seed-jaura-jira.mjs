import { readFile } from "node:fs/promises";

const APPLY = process.argv.includes("--apply");
const EXPECTED_BASE_URL = "https://jaura.atlassian.net";

const clientSeeds = [
  ["JA01", "CLIENT-AURORA", "Cliente Aurora", "Landing Zone AWS", 18, 15, 0, "High", "scrum"],
  ["JA02", "CLIENT-BOREAL", "Cliente Boreal", "FinOps e governanca", 14, 7, 1, "Medium", "kanban"],
  ["JA03", "CLIENT-CANDEIAS", "Cliente Candeias", "Migracao de workloads", 22, 9, 3, "Highest", "scrum"],
  ["JA04", "CLIENT-DIAMANTE", "Cliente Diamante", "Hardening de seguranca", 16, 13, 0, "High", "kanban"],
  ["JA05", "CLIENT-ESTRELA", "Cliente Estrela", "Backup e disaster recovery", 12, 3, 0, "Medium", "scrum"],
  ["JA06", "CLIENT-FAROL", "Cliente Farol", "Observabilidade cloud", 19, 14, 1, "High", "kanban"],
  ["JA07", "CLIENT-GUARARAPES", "Cliente Guararapes", "Modernizacao Kubernetes", 25, 21, 0, "Medium", "scrum"],
  ["JA08", "CLIENT-HORIZONTE", "Cliente Horizonte", "Esteira DevSecOps", 17, 6, 2, "Highest", "kanban"],
  ["JA09", "CLIENT-IGARASSU", "Cliente Igarassu", "Revisao de custos AWS", 11, 10, 0, "Low", "scrum"],
  ["JA10", "CLIENT-JANGADA", "Cliente Jangada", "Data lake operacional", 23, 15, 0, "High", "kanban"],
  ["JA11", "CLIENT-KAIROS", "Cliente Kairos", "Identity federation", 15, 5, 1, "Medium", "scrum"],
  ["JA12", "CLIENT-LITORAL", "Cliente Litoral", "Plano de continuidade", 20, 18, 0, "High", "kanban"],
  ["JA13", "CLIENT-MANGUE", "Cliente Mangue", "Refatoracao de redes VPC", 13, 4, 2, "Highest", "scrum"],
  ["JA14", "CLIENT-NORDESTE", "Cliente Nordeste", "Compliance LGPD cloud", 18, 12, 0, "Medium", "kanban"],
  ["JA15", "CLIENT-OCEANO", "Cliente Oceano", "Expansao multi-account", 26, 23, 0, "High", "scrum"],
  ["JA16", "CLIENT-PORTO", "Cliente Porto", "Automacao de provisionamento", 21, 8, 1, "Medium", "kanban"],
  ["JA17", "CLIENT-QUASAR", "Cliente Quasar", "Monitoramento 24x7", 10, 2, 0, "Low", "scrum"],
  ["JA18", "CLIENT-RECIFE", "Cliente Recife", "Migracao banco gerenciado", 24, 16, 2, "Highest", "kanban"],
  ["JA19", "CLIENT-SOLAR", "Cliente Solar", "Otimizacao de performance", 12, 11, 0, "Medium", "scrum"],
  ["JA20", "CLIENT-TECLA", "Cliente Tecla", "Sustentacao cloud mensal", 28, 19, 0, "High", "kanban"]
];

const epicNames = [
  "Diagnostico inicial",
  "Execucao tecnica",
  "Validacao e entrega",
  "Operacao assistida"
];

const taskSummaries = [
  "Mapear ambiente atual",
  "Validar acessos e permissoes",
  "Criar plano de execucao",
  "Provisionar recursos AWS",
  "Configurar seguranca base",
  "Executar testes tecnicos",
  "Revisar evidencias com cliente",
  "Atualizar documentacao",
  "Preparar handoff operacional",
  "Fechar aceite da entrega"
];

async function loadEnvFile() {
  try {
    const content = await readFile(new URL("../.env", import.meta.url), "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const separator = trimmed.indexOf("=");
      if (separator === -1) continue;

      const key = trimmed.slice(0, separator).trim();
      const rawValue = trimmed.slice(separator + 1).trim();
      const value = rawValue.replace(/^["']|["']$/g, "");
      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch {
    // Environment variables can also be provided by the shell.
  }
}

function getConfig() {
  const baseUrl = process.env.JIRA_BASE_URL?.replace(/\/$/, "");
  const email = process.env.JIRA_EMAIL;
  const token = process.env.JIRA_API_TOKEN;

  if (!baseUrl || !email || !token) {
    throw new Error("Configure JIRA_BASE_URL, JIRA_EMAIL e JIRA_API_TOKEN no .env.");
  }

  if (baseUrl !== EXPECTED_BASE_URL) {
    throw new Error(`Este seed so roda em ${EXPECTED_BASE_URL}. Atual: ${baseUrl}`);
  }

  return {
    baseUrl,
    auth: Buffer.from(`${email}:${token}`).toString("base64")
  };
}

async function jiraFetch(config, path, options = {}) {
  const response = await fetch(new URL(path, config.baseUrl), {
    ...options,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      authorization: `Basic ${config.auth}`,
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${options.method || "GET"} ${path} -> ${response.status}: ${detail.slice(0, 500)}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

function templateFor(boardType) {
  return boardType === "scrum"
    ? "com.pyxis.greenhopper.jira:gh-simplified-scrum-classic"
    : "com.pyxis.greenhopper.jira:gh-simplified-kanban-classic";
}

function dueDateFor(seedIndex, taskIndex) {
  const offsets = [-6, -2, 1, 3, 5, 8, 13, 21];
  const dueDate = new Date(Date.UTC(2026, 5, 5 + offsets[(seedIndex + taskIndex) % offsets.length]));
  return dueDate.toISOString().slice(0, 10);
}

function fieldsForIssue(projectKey, summary, issueTypeName, priority, extra = {}) {
  return {
    project: { key: projectKey },
    summary,
    issuetype: { name: issueTypeName },
    priority: { name: priority },
    ...extra
  };
}

async function getIssueTypes(config, projectKey) {
  const metadata = await jiraFetch(config, `/rest/api/3/issue/createmeta/${projectKey}/issuetypes`);
  return new Set((metadata.issueTypes || []).map((type) => type.name));
}

async function transitionIssue(config, issueKey, targetStatusName) {
  const payload = await jiraFetch(config, `/rest/api/3/issue/${issueKey}/transitions`);
  const transition = (payload.transitions || []).find((item) =>
    item.name.toLowerCase() === targetStatusName.toLowerCase() ||
    item.to?.name?.toLowerCase() === targetStatusName.toLowerCase()
  );

  if (!transition) return false;

  await jiraFetch(config, `/rest/api/3/issue/${issueKey}/transitions`, {
    method: "POST",
    body: JSON.stringify({ transition: { id: transition.id } })
  });
  return true;
}

async function ensureProject(config, leadAccountId, seed) {
  const [projectKey, projectName, clientName, initiativeName, , , , , boardType] = seed;

  try {
    const existing = await jiraFetch(config, `/rest/api/3/project/${projectKey}`);
    return { project: existing, created: false };
  } catch (error) {
    if (!String(error.message).includes("-> 404:")) throw error;
  }

  const project = await jiraFetch(config, "/rest/api/3/project", {
    method: "POST",
    body: JSON.stringify({
      key: projectKey,
      name: `${clientName} (${boardType.toUpperCase()})`,
      projectTypeKey: "software",
      projectTemplateKey: templateFor(boardType),
      leadAccountId,
      description: `Projeto ficticio Jaura para ${clientName}: ${initiativeName}.`
    })
  });

  return { project, created: true };
}

async function createIssue(config, fields) {
  return jiraFetch(config, "/rest/api/3/issue", {
    method: "POST",
    body: JSON.stringify({ fields })
  });
}

async function seedProject(config, seed, seedIndex, leadAccountId) {
  const [projectKey, , clientName, initiativeName, totalTasks, doneTasks, blockedTasks, priority] = seed;
  const { created } = await ensureProject(config, leadAccountId, seed);
  const issueTypes = await getIssueTypes(config, projectKey);
  const epicType = issueTypes.has("Epic") ? "Epic" : null;
  const taskType = issueTypes.has("Task") ? "Task" : [...issueTypes][0];
  const storyType = issueTypes.has("Story") ? "Story" : taskType;
  const epicKeys = [];

  for (const epicName of epicNames) {
    if (!epicType) break;
    const issue = await createIssue(config, fieldsForIssue(projectKey, `${initiativeName} - ${epicName}`, epicType, priority));
    epicKeys.push(issue.key);
  }

  for (let taskIndex = 1; taskIndex <= totalTasks; taskIndex += 1) {
    const isDone = taskIndex <= doneTasks;
    const isBlocked = !isDone && taskIndex <= doneTasks + blockedTasks;
    const issueType = taskIndex % 5 === 0 ? storyType : taskType;
    const epicName = epicNames[(taskIndex + seedIndex) % epicNames.length];
    const fields = fieldsForIssue(
      projectKey,
      `${taskSummaries[(taskIndex - 1) % taskSummaries.length]} - ${clientName}`,
      issueType,
      isBlocked ? "Highest" : priority,
      {
        duedate: dueDateFor(seedIndex, taskIndex),
        description: {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: `Item ficticio do MVP Jaura. Frente: ${epicName}. Cliente: ${clientName}.`
                }
              ]
            }
          ]
        }
      }
    );

    const issue = await createIssue(config, fields);
    if (isDone) await transitionIssue(config, issue.key, "Done");
    if (isBlocked) await transitionIssue(config, issue.key, "In Progress");
  }

  return {
    projectKey,
    created,
    epics: epicKeys.length,
    issues: totalTasks
  };
}

await loadEnvFile();

const planned = clientSeeds.map(([key, name, client, initiative, totalTasks, doneTasks, blockedTasks, priority, boardType]) => ({
  key,
  name,
  client,
  initiative,
  boardType,
  totalTasks,
  doneTasks,
  blockedTasks,
  priority
}));

if (!APPLY) {
  console.log(JSON.stringify({
    mode: "dry-run",
    target: EXPECTED_BASE_URL,
    projects: planned.length,
    totalIssues: planned.reduce((sum, item) => sum + item.totalTasks + epicNames.length, 0),
    planned
  }, null, 2));
  process.exit(0);
}

const config = getConfig();
const me = await jiraFetch(config, "/rest/api/3/myself");
const results = [];

for (let index = 0; index < clientSeeds.length; index += 1) {
  const result = await seedProject(config, clientSeeds[index], index, me.accountId);
  results.push(result);
  console.log(`${result.projectKey}: ${result.created ? "projeto criado" : "projeto existente"}, ${result.epics} epics, ${result.issues} issues`);
}

console.log(JSON.stringify({ mode: "applied", target: EXPECTED_BASE_URL, results }, null, 2));
