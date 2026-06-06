import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";
const PUBLIC_DIR = join(process.cwd(), "public");

async function loadEnvFile() {
  try {
    const content = await readFile(join(process.cwd(), ".env"), "utf8");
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
    // The project can run in demo mode without a local .env file.
  }
}

await loadEnvFile();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

const demoProjectSeeds = [
  ["CT01", "Cliente Aurora", "Landing Zone AWS", "Dacio Augusto", 18, 15, 0, "High"],
  ["CT02", "Cliente Boreal", "FinOps e governanca", "Marina Araujo", 14, 7, 1, "Medium"],
  ["CT03", "Cliente Candeias", "Migracao de workloads", "Luca Monteiro", 22, 9, 3, "Highest"],
  ["CT04", "Cliente Diamante", "Hardening de seguranca", "Bruno Almeida", 16, 13, 0, "High"],
  ["CT05", "Cliente Estrela", "Backup e disaster recovery", "Lucas Barcelar", 12, 3, 0, "Medium"],
  ["CT06", "Cliente Farol", "Observabilidade cloud", "Camila Nogueira", 19, 14, 1, "High"],
  ["CT07", "Cliente Guararapes", "Modernizacao Kubernetes", "Tomas Brandao", 25, 21, 0, "Medium"],
  ["CT08", "Cliente Horizonte", "Esteira DevSecOps", "Rafael Torres", 17, 6, 2, "Highest"],
  ["CT09", "Cliente Igarassu", "Revisao de custos AWS", "Dacio Augusto", 11, 10, 0, "Low"],
  ["CT10", "Cliente Jangada", "Data lake operacional", "Marina Araujo", 23, 15, 0, "High"],
  ["CT11", "Cliente Kairós", "Identity federation", "Luca Monteiro", 15, 5, 1, "Medium"],
  ["CT12", "Cliente Litoral", "Plano de continuidade", "Bruno Almeida", 20, 18, 0, "High"],
  ["CT13", "Cliente Mangue", "Refatoracao de redes VPC", "Lucas Barcelar", 13, 4, 2, "Highest"],
  ["CT14", "Cliente Nordeste", "Compliance LGPD cloud", "Camila Nogueira", 18, 12, 0, "Medium"],
  ["CT15", "Cliente Oceano", "Expansao multi-account", "Tomas Brandao", 26, 23, 0, "High"],
  ["CT16", "Cliente Porto", "Automacao de provisionamento", "Rafael Torres", 21, 8, 1, "Medium"],
  ["CT17", "Cliente Quasar", "Monitoramento 24x7", "Dacio Augusto", 10, 2, 0, "Low"],
  ["CT18", "Cliente Recife", "Migracao banco gerenciado", "Marina Araujo", 24, 16, 2, "Highest"],
  ["CT19", "Cliente Solar", "Otimização de performance", "Luca Monteiro", 12, 11, 0, "Medium"],
  ["CT20", "Cliente Tecla", "Sustentacao cloud mensal", "Bruno Almeida", 28, 19, 0, "High"]
];

const deliveryAssignees = [
  "Dacio Augusto",
  "Marina Araujo",
  "Luca Monteiro",
  "Bruno Almeida",
  "Lucas Barcelar",
  "Camila Nogueira",
  "Tomas Brandao",
  "Rafael Torres",
  "Ana Beatriz",
  "Felipe Rocha",
  "Joao Victor",
  "Priscila Mendes"
];

const demoEpics = [
  "Diagnostico inicial",
  "Execucao tecnica",
  "Validacao e entrega",
  "Operacao assistida"
];

const demoTaskSummaries = [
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

function buildDemoTasks(seed, index) {
  const [key, client, projectName, cm, totalTasks, doneTasks, blockedTasks, priority] = seed;
  const tasks = [];
  const activeTasks = totalTasks - doneTasks;
  const dueOffsets = [-5, -2, 1, 3, 5, 8, 13, 21];

  for (let taskIndex = 1; taskIndex <= totalTasks; taskIndex += 1) {
    const isDone = taskIndex <= doneTasks;
    const isBlocked = !isDone && taskIndex <= doneTasks + blockedTasks;
    const status = isDone ? "Done" : isBlocked ? "Bloqueado" : taskIndex % 3 === 0 ? "To Do" : "In Progress";
    const statusCategory = isDone ? "done" : status === "To Do" ? "new" : "indeterminate";
    const epic = demoEpics[(taskIndex + index) % demoEpics.length];
    const dueOffset = dueOffsets[(taskIndex + index) % dueOffsets.length];
    const dueDate = new Date(Date.UTC(2026, 5, 5 + dueOffset));
    const updatedAt = new Date(Date.UTC(2026, 5, Math.max(1, 5 - ((taskIndex + index) % 9)), 12 + (taskIndex % 8), 10, 0));

    tasks.push({
      key: `${key}-${taskIndex}`,
      summary: `${demoTaskSummaries[(taskIndex - 1) % demoTaskSummaries.length]} - ${epic}`,
      status,
      statusCategory,
      assignee: deliveryAssignees[(taskIndex + index) % deliveryAssignees.length],
      priority: isBlocked ? "Highest" : priority,
      issueType: taskIndex % 7 === 0 ? "Story" : "Task",
      epic,
      sprint: activeTasks > 0 ? `Sprint ${Math.ceil((taskIndex + index) / 8)}` : null,
      dueDate: dueDate.toISOString().slice(0, 10),
      updatedAt: updatedAt.toISOString(),
      isImpediment: isBlocked
    });
  }

  return tasks;
}

function buildDemoProjects() {
  return demoProjectSeeds.map((seed, index) => {
    const [key, client, projectName, cm, totalTasks, doneTasks, blockedTasks] = seed;
    const tasks = buildDemoTasks(seed, index);
    const progress = Math.round((doneTasks / totalTasks) * 100);
    const temperature = blockedTasks > 0 || progress < 40 ? "bloqueado" : progress < 70 ? "em-risco" : "no-prazo";

    return {
      key,
      name: projectName,
      client,
      cm,
      status: temperature === "bloqueado" ? "Impedido" : temperature === "em-risco" ? "Em risco" : "Ativo",
      progress,
      temperature,
      totalTasks,
      doneTasks,
      blockedTasks,
      updatedAt: tasks.reduce((latest, task) => (task.updatedAt > latest ? task.updatedAt : latest), tasks[0]?.updatedAt || null),
      boardType: index % 3 === 1 ? "Kanban" : "Scrum",
      epics: demoEpics.map((name, epicIndex) => ({
        key: `${key}-E${epicIndex + 1}`,
        name,
        status: epicIndex < Math.floor(progress / 30) ? "Done" : epicIndex === 1 ? "In Progress" : "To Do"
      })),
      milestones: [
        {
          name: "Checkpoint executivo",
          dueDate: tasks.find((task) => task.statusCategory !== "done")?.dueDate || tasks.at(-1)?.dueDate,
          priority: blockedTasks > 0 ? "Highest" : "Medium"
        }
      ],
      tasks
    };
  });
}

const demoProjects = buildDemoProjects();

const seededJiraProjectMetadata = {
  JA01: { client: "Cliente Aurora", cm: "Dacio Augusto", totalTasks: 18, doneTasks: 15, blockedTasks: 0 },
  JA02: { client: "Cliente Boreal", cm: "Marina Araujo", totalTasks: 14, doneTasks: 7, blockedTasks: 1 },
  JA03: { client: "Cliente Candeias", cm: "Luca Monteiro", totalTasks: 22, doneTasks: 9, blockedTasks: 3 },
  JA04: { client: "Cliente Diamante", cm: "Bruno Almeida", totalTasks: 16, doneTasks: 13, blockedTasks: 0 },
  JA05: { client: "Cliente Estrela", cm: "Lucas Barcelar", totalTasks: 12, doneTasks: 3, blockedTasks: 0 },
  JA06: { client: "Cliente Farol", cm: "Camila Nogueira", totalTasks: 19, doneTasks: 14, blockedTasks: 1 },
  JA07: { client: "Cliente Guararapes", cm: "Tomas Brandao", totalTasks: 25, doneTasks: 21, blockedTasks: 0 },
  JA08: { client: "Cliente Horizonte", cm: "Rafael Torres", totalTasks: 17, doneTasks: 6, blockedTasks: 2 },
  JA09: { client: "Cliente Igarassu", cm: "Dacio Augusto", totalTasks: 11, doneTasks: 10, blockedTasks: 0 },
  JA10: { client: "Cliente Jangada", cm: "Marina Araujo", totalTasks: 23, doneTasks: 15, blockedTasks: 0 },
  JA11: { client: "Cliente Kairos", cm: "Luca Monteiro", totalTasks: 15, doneTasks: 5, blockedTasks: 1 },
  JA12: { client: "Cliente Litoral", cm: "Bruno Almeida", totalTasks: 20, doneTasks: 18, blockedTasks: 0 },
  JA13: { client: "Cliente Mangue", cm: "Lucas Barcelar", totalTasks: 13, doneTasks: 4, blockedTasks: 2 },
  JA14: { client: "Cliente Nordeste", cm: "Camila Nogueira", totalTasks: 18, doneTasks: 12, blockedTasks: 0 },
  JA15: { client: "Cliente Oceano", cm: "Tomas Brandao", totalTasks: 26, doneTasks: 23, blockedTasks: 0 },
  JA16: { client: "Cliente Porto", cm: "Rafael Torres", totalTasks: 21, doneTasks: 8, blockedTasks: 1 },
  JA17: { client: "Cliente Quasar", cm: "Dacio Augusto", totalTasks: 10, doneTasks: 2, blockedTasks: 0 },
  JA18: { client: "Cliente Recife", cm: "Marina Araujo", totalTasks: 24, doneTasks: 16, blockedTasks: 2 },
  JA19: { client: "Cliente Solar", cm: "Luca Monteiro", totalTasks: 12, doneTasks: 11, blockedTasks: 0 },
  JA20: { client: "Cliente Tecla", cm: "Bruno Almeida", totalTasks: 28, doneTasks: 19, blockedTasks: 0 }
};

function enrichSeededJiraTask(issue, task, metadata) {
  if (!metadata) return task;

  const numberPart = Number(issue.key.split("-")[1]);
  if (!Number.isFinite(numberPart)) return task;

  if (numberPart <= 4) {
    const epicAssignee = deliveryAssignees[(numberPart + metadata.client.length) % deliveryAssignees.length];
    return {
      ...task,
      assignee: epicAssignee,
      issueType: "Epic",
      status: numberPart === 1 ? "Done" : numberPart === 2 ? "In Progress" : "To Do",
      statusCategory: numberPart === 1 ? "done" : numberPart === 3 ? "new" : "indeterminate"
    };
  }

  const workIndex = numberPart - 4;
  const isDone = workIndex <= metadata.doneTasks;
  const isBlocked = !isDone && workIndex <= metadata.doneTasks + metadata.blockedTasks;

  return {
    ...task,
    assignee: deliveryAssignees[(workIndex + metadata.client.length) % deliveryAssignees.length],
    status: isDone ? "Done" : isBlocked ? "Bloqueado" : workIndex % 3 === 0 ? "To Do" : "In Progress",
    statusCategory: isDone ? "done" : workIndex % 3 === 0 ? "new" : "indeterminate",
    issueType: workIndex % 5 === 0 ? "Story" : "Task",
    isImpediment: isBlocked
  };
}

function json(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(body));
}

function getJiraConfig() {
  const baseUrl = process.env.JIRA_BASE_URL;
  const email = process.env.JIRA_EMAIL;
  const token = process.env.JIRA_API_TOKEN;
  const jql =
    process.env.JIRA_JQL ||
    "project is not EMPTY ORDER BY updated DESC";

  return { baseUrl, email, token, jql, ready: Boolean(baseUrl && email && token) };
}

function buildTemperature(issue) {
  const statusName = issue.fields?.status?.name?.toLowerCase() || "";
  const statusCategory = issue.fields?.status?.statusCategory?.key || "";

  if (statusName.includes("bloque") || statusName.includes("imped")) {
    return "bloqueado";
  }

  if (statusCategory === "done") {
    return "no-prazo";
  }

  return "em-risco";
}

function isImpediment(issue) {
  const statusName = issue.fields?.status?.name?.toLowerCase() || "";
  const summary = issue.fields?.summary?.toLowerCase() || "";
  const labels = (issue.fields?.labels || []).map((label) => label.toLowerCase());

  return (
    statusName.includes("bloque") ||
    statusName.includes("imped") ||
    summary.includes("bloque") ||
    summary.includes("imped") ||
    labels.some((label) => label.includes("bloque") || label.includes("imped"))
  );
}

function summarizeIssues(issues) {
  const projects = new Map();

  for (const issue of issues) {
    const projectKey = issue.fields?.project?.key || "SEM-KEY";
    const projectName = issue.fields?.project?.name || projectKey;
    const projectMetadata = seededJiraProjectMetadata[projectKey] || null;
    const assignee = issue.fields?.assignee?.displayName || "Sem responsável";
    const statusCategory = issue.fields?.status?.statusCategory?.key || "indeterminate";
    const temperature = buildTemperature(issue);
    let task = {
      key: issue.key,
      summary: issue.fields?.summary || "Sem titulo",
      status: issue.fields?.status?.name || "Sem status",
      statusCategory,
      assignee,
      priority: issue.fields?.priority?.name || "Sem prioridade",
      issueType: issue.fields?.issuetype?.name || "Issue",
      dueDate: issue.fields?.duedate || null,
      updatedAt: issue.fields?.updated || null,
      isImpediment: isImpediment(issue)
    };
    task = enrichSeededJiraTask(issue, task, projectMetadata);

    if (!projects.has(projectKey)) {
      projects.set(projectKey, {
        key: projectKey,
        name: projectName,
        client: projectMetadata?.client || projectName,
        cm: projectMetadata?.cm || assignee,
        status: "Ativo",
        progress: 0,
        temperature: "em-risco",
        totalTasks: 0,
        doneTasks: 0,
        blockedTasks: 0,
        updatedAt: issue.fields?.updated,
        tasks: []
      });
    }

    const project = projects.get(projectKey);
    project.totalTasks += 1;
    if (task.statusCategory === "done") project.doneTasks += 1;
    if (task.isImpediment) project.blockedTasks += 1;
    if (!project.updatedAt || issue.fields?.updated > project.updatedAt) {
      project.updatedAt = issue.fields?.updated;
    }
    project.tasks.push(task);
  }

  return [...projects.values()].map((project) => {
    const metadata = seededJiraProjectMetadata[project.key] || null;
    const progress = metadata
      ? Math.round((metadata.doneTasks / metadata.totalTasks) * 100)
      : project.totalTasks
      ? Math.round((project.doneTasks / project.totalTasks) * 100)
      : 0;

    let temperature = progress >= 70 ? "no-prazo" : "em-risco";
    const blockedTasks = metadata?.blockedTasks ?? project.blockedTasks;
    if (blockedTasks > 0 || progress < 40) temperature = "bloqueado";

    return {
      ...project,
      doneTasks: metadata?.doneTasks ?? project.doneTasks,
      blockedTasks,
      progress,
      temperature,
      status: temperature === "bloqueado" ? "Impedido" : temperature === "em-risco" ? "Em risco" : "Ativo"
    };
  });
}

async function getJiraProjects() {
  const config = getJiraConfig();

  if (!config.ready) {
    return {
      source: "demo",
      configured: false,
      message: "Configure JIRA_BASE_URL, JIRA_EMAIL e JIRA_API_TOKEN para usar dados reais.",
      projects: demoProjects
    };
  }

  const auth = Buffer.from(`${config.email}:${config.token}`).toString("base64");
  const issues = [];
  let nextPageToken = null;

  do {
    const url = new URL("/rest/api/3/search/jql", config.baseUrl);
    url.searchParams.set("jql", config.jql);
    url.searchParams.set("maxResults", "500");
    url.searchParams.set(
      "fields",
      "summary,status,assignee,project,updated,duedate,priority,issuetype,labels"
    );
    if (nextPageToken) url.searchParams.set("nextPageToken", nextPageToken);

    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        authorization: `Basic ${auth}`
      }
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Jira respondeu ${response.status}: ${detail.slice(0, 300)}`);
    }

    const payload = await response.json();
    issues.push(...(payload.issues || []));
    nextPageToken = payload.nextPageToken || null;
  } while (nextPageToken && issues.length < 5000);

  const projects = summarizeIssues(issues);

  return {
    source: "jira",
    configured: true,
    message: projects.length
      ? "Dados sincronizados pela API do Jira."
      : `Jira conectado, mas a JQL nao retornou issues: ${config.jql}`,
    projects
  };
}

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const safePath = normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const file = await readFile(filePath);
    res.writeHead(200, {
      "content-type": mimeTypes[extname(filePath)] || "application/octet-stream"
    });
    res.end(file);
  } catch {
    const fallback = await readFile(join(PUBLIC_DIR, "index.html"));
    res.writeHead(200, { "content-type": mimeTypes[".html"] });
    res.end(fallback);
  }
}

const server = createServer(async (req, res) => {
  try {
    if (req.url?.startsWith("/api/projects")) {
      const data = await getJiraProjects();
      json(res, 200, data);
      return;
    }

    if (req.url?.startsWith("/api/health")) {
      const config = getJiraConfig();
      json(res, 200, {
        ok: true,
        jiraConfigured: config.ready,
        baseUrl: config.baseUrl || null
      });
      return;
    }

    await serveStatic(req, res);
  } catch (error) {
    json(res, 500, {
      source: "error",
      configured: getJiraConfig().ready,
      message: error instanceof Error ? error.message : "Erro inesperado",
      projects: demoProjects
    });
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `A porta ${PORT} ja esta em uso. O Jaura provavelmente ja esta rodando em http://${HOST}:${PORT}.`
    );
    console.error("Pare o processo antigo ou use outra porta, por exemplo: PORT=4174 npm run dev");
    process.exit(1);
  }

  throw error;
});

server.listen(PORT, HOST, () => {
  console.log(`Jaura rodando em http://${HOST}:${PORT}`);
});
