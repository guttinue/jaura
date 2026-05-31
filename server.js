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

const demoProjects = [
  {
    key: "AWS-101",
    name: "Cloud Migration 2.0",
    client: "Valcann",
    cm: "Dacio Augusto",
    status: "Ativo",
    progress: 82,
    temperature: "no-prazo",
    totalTasks: 34,
    doneTasks: 28,
    blockedTasks: 0,
    updatedAt: "2026-05-22T14:20:00.000Z",
    tasks: [
      { key: "AWS-101", summary: "Mapear workloads AWS", status: "Done", statusCategory: "done", assignee: "Dacio Augusto", priority: "High", updatedAt: "2026-05-22T14:20:00.000Z" },
      { key: "AWS-102", summary: "Validar plano de migracao", status: "In Progress", statusCategory: "indeterminate", assignee: "Luca Monteiro", priority: "Medium", updatedAt: "2026-05-22T13:20:00.000Z" }
    ]
  },
  {
    key: "SEC-204",
    name: "Security Audit v4",
    client: "Cliente AWS Enterprise",
    cm: "Luca Monteiro",
    status: "Impedido",
    progress: 41,
    temperature: "bloqueado",
    totalTasks: 22,
    doneTasks: 9,
    blockedTasks: 3,
    updatedAt: "2026-05-22T13:05:00.000Z",
    tasks: [
      { key: "SEC-204", summary: "Revisar vulnerabilidades criticas", status: "Bloqueado", statusCategory: "indeterminate", assignee: "Luca Monteiro", priority: "Highest", updatedAt: "2026-05-22T13:05:00.000Z" }
    ]
  },
  {
    key: "CRM-317",
    name: "Enterprise CRM",
    client: "Grupo Piloto",
    cm: "Lucas Barcelar",
    status: "Em risco",
    progress: 58,
    temperature: "em-risco",
    totalTasks: 19,
    doneTasks: 11,
    blockedTasks: 1,
    updatedAt: "2026-05-21T20:15:00.000Z",
    tasks: [
      { key: "CRM-317", summary: "Integrar pipeline comercial", status: "In Progress", statusCategory: "indeterminate", assignee: "Lucas Barcelar", priority: "Medium", updatedAt: "2026-05-21T20:15:00.000Z" }
    ]
  },
  {
    key: "PAY-119",
    name: "Payment Gateway Migration",
    client: "Cliente Financeiro",
    cm: "Tomas Brandao",
    status: "Para iniciar",
    progress: 12,
    temperature: "em-risco",
    totalTasks: 16,
    doneTasks: 2,
    blockedTasks: 0,
    updatedAt: "2026-05-20T18:45:00.000Z",
    tasks: [
      { key: "PAY-119", summary: "Criar backlog de migracao", status: "To Do", statusCategory: "new", assignee: "Tomas Brandao", priority: "Low", updatedAt: "2026-05-20T18:45:00.000Z" }
    ]
  }
];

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
    const assignee = issue.fields?.assignee?.displayName || "Sem responsável";
    const statusCategory = issue.fields?.status?.statusCategory?.key || "indeterminate";
    const temperature = buildTemperature(issue);
    const task = {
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

    if (!projects.has(projectKey)) {
      projects.set(projectKey, {
        key: projectKey,
        name: projectName,
        client: projectName,
        cm: assignee,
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
    if (statusCategory === "done") project.doneTasks += 1;
    if (task.isImpediment) project.blockedTasks += 1;
    if (!project.updatedAt || issue.fields?.updated > project.updatedAt) {
      project.updatedAt = issue.fields?.updated;
    }
    project.tasks.push(task);
  }

  return [...projects.values()].map((project) => {
    const progress = project.totalTasks
      ? Math.round((project.doneTasks / project.totalTasks) * 100)
      : 0;

    let temperature = progress >= 70 ? "no-prazo" : "em-risco";
    if (project.blockedTasks > 0 || progress < 40) temperature = "bloqueado";

    return {
      ...project,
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
