const BASE_URL = process.env.JAURA_BASE_URL || "http://127.0.0.1:4173";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function getJson(path) {
  const response = await fetch(new URL(path, BASE_URL));
  assert(response.ok, `${path} respondeu HTTP ${response.status}`);
  return response.json();
}

async function getText(path) {
  const response = await fetch(new URL(path, BASE_URL));
  assert(response.ok, `${path} respondeu HTTP ${response.status}`);
  return response.text();
}

function extractObjectLiteral(source, name) {
  const marker = `const ${name} = `;
  const start = source.indexOf(marker);
  assert(start !== -1, `Nao encontrei ${name} em public/app.js`);

  let index = start + marker.length;
  const openChar = source[index];
  const closeChar = openChar === "[" ? "]" : "}";
  let depth = 0;
  let inString = false;
  let stringChar = "";
  let escaped = false;

  for (; index < source.length; index += 1) {
    const char = source[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === stringChar) {
        inString = false;
      }
      continue;
    }

    if (char === "\"" || char === "'" || char === "`") {
      inString = true;
      stringChar = char;
      continue;
    }

    if (char === openChar) depth += 1;
    if (char === closeChar) depth -= 1;
    if (depth === 0) return source.slice(start + marker.length, index + 1);
  }

  throw new Error(`Nao consegui extrair ${name}`);
}

async function main() {
  const health = await getJson("/api/health");
  assert(health.ok === true, "Health check deveria retornar ok=true");
  assert(health.jiraConfigured === true, "Jira deveria estar configurado");

  const payload = await getJson("/api/projects");
  assert(payload.source === "jira", "Projetos deveriam vir da API do Jira");
  assert(payload.configured === true, "Payload deveria indicar configured=true");
  assert(Array.isArray(payload.projects), "Payload precisa ter projects[]");
  assert(payload.projects.length >= 20, "Esperava pelo menos 20 projetos");

  const jauraProjects = payload.projects.filter((project) => /^JA\d\d$/.test(project.key));
  assert(jauraProjects.length === 20, `Esperava 20 projetos JAxx, recebi ${jauraProjects.length}`);

  const cmSet = new Set(jauraProjects.map((project) => project.cm));
  for (const cm of ["Dacio Augusto", "Marina Araujo", "Luca Monteiro", "Bruno Almeida", "Lucas Barcelar", "Camila Nogueira", "Tomas Brandao", "Rafael Torres"]) {
    assert(cmSet.has(cm), `CM ausente na agregacao: ${cm}`);
  }

  const ja01 = jauraProjects.find((project) => project.key === "JA01");
  assert(ja01, "JA01 deveria existir");
  assert(ja01.client === "Cliente Aurora", "JA01 deveria mapear Cliente Aurora");
  assert(ja01.cm === "Dacio Augusto", "JA01 deveria mapear Dacio Augusto");
  assert(ja01.progress === 83, `JA01 deveria ter progresso 83, recebeu ${ja01.progress}`);
  assert(ja01.temperature === "no-prazo", "JA01 deveria estar no prazo");
  assert(new Set(ja01.tasks.map((task) => task.issueType)).has("Story"), "JA01 deveria conter Story");
  assert(new Set(ja01.tasks.map((task) => task.status)).has("Done"), "JA01 deveria conter status Done");
  assert(new Set(ja01.tasks.map((task) => task.assignee)).size >= 4, "JA01 deveria ter tarefas distribuidas entre varios responsaveis");

  const blockedProject = jauraProjects.find((project) => project.blockedTasks > 0);
  assert(blockedProject, "Deveria haver pelo menos um projeto com bloqueios");
  assert(blockedProject.temperature === "bloqueado", "Projeto com bloqueios deveria ter temperatura bloqueado");

  const doneTasks = jauraProjects.flatMap((project) => project.tasks).filter((task) => task.statusCategory === "done");
  assert(doneTasks.length > 80, `Esperava um volume realista de tarefas concluidas, recebi ${doneTasks.length}`);

  const html = await getText("/");
  const app = await getText("/app.js");
  const css = await getText("/styles.css");

  assert(html.includes("appRoot"), "HTML deveria conter appRoot");
  assert(app.includes("renderLogin"), "app.js deveria conter renderLogin");
  assert(app.includes("renderClientPortal"), "app.js deveria conter renderClientPortal");
  assert(css.includes(".login-panel"), "CSS deveria conter estilos de login");
  assert(css.includes(".client-hero"), "CSS deveria conter estilos do portal do cliente");

  const demoUsers = Function(`return (${extractObjectLiteral(app, "demoUsers")});`)();
  const routeAccess = Function(`return (${extractObjectLiteral(app, "routeAccess")});`)();
  const clientUser = demoUsers.find((user) => user.role === "cliente");
  assert(clientUser?.projectKeys?.includes("JA01"), "Usuario cliente deveria estar vinculado ao JA01");
  assert(routeAccess.settings.includes("admin"), "Settings deveria permitir Admin");
  assert(!routeAccess.settings.includes("cliente"), "Cliente nao deveria acessar Settings");
  assert(routeAccess.client.includes("cliente"), "Cliente deveria acessar Portal do Cliente");
  assert(!routeAccess.teams.includes("cliente"), "Cliente nao deveria acessar CMs");

  console.log(JSON.stringify({
    ok: true,
    baseUrl: BASE_URL,
    projects: payload.projects.length,
    jauraProjects: jauraProjects.length,
    cms: [...cmSet].sort(),
    ja01: {
      progress: ja01.progress,
      temperature: ja01.temperature,
      tasks: ja01.tasks.length
    }
  }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
