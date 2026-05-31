let projects = [];
let payloadState = { source: "loading", message: "Sincronizando..." };
let activeFilter = "todos";
let activeOpsTab = "recent";
let activeCmFilter = "todos";
let activeProjectFilter = "todos";

const temperatureLabels = {
  "no-prazo": "No prazo",
  "em-risco": "Em risco",
  bloqueado: "Bloqueado"
};

const routeMeta = {
  dashboard: {
    eyebrow: "Operação",
    title: "Visão Geral",
    summary: "Leitura compacta para muitos projetos: saúde, impedimentos, última atualização, progresso e prazos."
  },
  projects: {
    eyebrow: "Portfólio",
    title: "Projetos",
    summary: "Tabela densa para acompanhar dezenas de projetos sem depender de cards grandes."
  },
  teams: {
    eyebrow: "Customer Managers",
    title: "Visão por CM",
    summary: "Resumo da carteira de cada CM: quantidade de projetos, issues, impedimentos e progresso médio."
  },
  analytics: {
    eyebrow: "Indicadores",
    title: "Analytics",
    summary: "Métricas consolidadas de progresso, distribuição de saúde e volume de issues por projeto."
  },
  admin: {
    eyebrow: "Acesso",
    title: "Admin",
    summary: "Base inicial para provisionar usuários, roles e status de acesso do Jaura."
  }
};

let activeRoute = getRoute();

const elements = {
  appRoot: document.querySelector("#appRoot"),
  connectionStatus: document.querySelector("#connectionStatus"),
  connectionMessage: document.querySelector("#connectionMessage"),
  navLinks: [...document.querySelectorAll("[data-route]")]
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getRoute() {
  const route = window.location.hash.replace("#", "") || "dashboard";
  return routeMeta[route] ? route : "dashboard";
}

function formatDate(value) {
  if (!value) return "Sem data";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function isDueSoon(value) {
  if (!value) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${value}T00:00:00`);
  const days = (due.getTime() - today.getTime()) / 864e5;
  return days >= 0 && days <= 5;
}

function getLatestUpdate(projectList = getFilteredProjects()) {
  const timestamps = projectList
    .flatMap((project) => [project.updatedAt, ...(project.tasks || []).map((task) => task.updatedAt)])
    .filter(Boolean)
    .map((value) => new Date(value).getTime())
    .filter((value) => Number.isFinite(value));

  return timestamps.length ? new Date(Math.max(...timestamps)).toISOString() : null;
}

function getAllTasks() {
  return getFilteredProjects().flatMap((project) =>
    (project.tasks || []).map((task) => ({
      ...task,
      projectKey: project.key,
      projectName: project.name,
      projectTemperature: project.temperature
    }))
  );
}

function getMetrics() {
  const tasks = getAllTasks();
  const doneTasks = tasks.filter((task) => task.statusCategory === "done").length;
  const activeTasks = tasks.length - doneTasks;
  const impediments = tasks.filter((task) => task.isImpediment).length;
  const dueSoon = tasks.filter((task) => isDueSoon(task.dueDate)).length;
  const average = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const filteredProjects = getFilteredProjects();
  const blockedProjects = filteredProjects.filter((project) => project.temperature === "bloqueado").length;
  const riskProjects = filteredProjects.filter((project) => project.temperature === "em-risco").length;
  const latestUpdate = getLatestUpdate(filteredProjects);

  return {
    tasks,
    totalProjects: filteredProjects.length,
    totalTasks: tasks.length,
    doneTasks,
    activeTasks,
    impediments,
    latestUpdate,
    dueSoon,
    average,
    blockedProjects,
    riskProjects
  };
}

function getVisibleProjects() {
  const filteredProjects = getFilteredProjects();
  return activeFilter === "todos"
    ? filteredProjects
    : filteredProjects.filter((project) => project.temperature === activeFilter);
}

function getFilteredProjects() {
  return projects.filter((project) => {
    const cmMatch = activeCmFilter === "todos" || project.cm === activeCmFilter;
    const projectMatch = activeProjectFilter === "todos" || project.key === activeProjectFilter;
    return cmMatch && projectMatch;
  });
}

function getFilteredProjectsByCm() {
  return projects.filter((project) => activeCmFilter === "todos" || project.cm === activeCmFilter);
}

function uniqueOptions(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

function getCmGroups() {
  const groups = new Map();

  for (const project of getFilteredProjects()) {
    const cm = project.cm || "Sem responsável";
    if (!groups.has(cm)) {
      groups.set(cm, {
        name: cm,
        projects: [],
        totalTasks: 0,
        doneTasks: 0,
        impediments: 0
      });
    }

    const group = groups.get(cm);
    group.projects.push(project);
    group.totalTasks += project.totalTasks;
    group.doneTasks += project.doneTasks;
    group.impediments += project.blockedTasks;
  }

  return [...groups.values()]
    .map((group) => ({
      ...group,
      progress: group.totalTasks ? Math.round((group.doneTasks / group.totalTasks) * 100) : 0
    }))
    .sort((a, b) => b.impediments - a.impediments || b.projects.length - a.projects.length);
}

function topbarTemplate() {
  const meta = routeMeta[activeRoute];
  return `
    <header class="topbar compact-topbar">
      <div>
        <p class="eyebrow">${meta.eyebrow}</p>
        <h1>${meta.title}</h1>
        <p class="summary">${meta.summary}</p>
      </div>
      <div class="topbar-actions">
        <button class="ghost-button" id="refreshButton" type="button">Sincronizar</button>
        <a class="primary-button button-link" href="#projects">Tabela de projetos</a>
      </div>
    </header>
  `;
}

function scoreCardsTemplate() {
  const metrics = getMetrics();
  return `
    <section class="score-grid" aria-label="Resumo operacional">
      <article class="score-card blue">
        <strong class="date-score">${formatDate(metrics.latestUpdate)}</strong>
        <span>Última atualização</span>
      </article>
      <article class="score-card red">
        <strong>${metrics.impediments}</strong>
        <span>Impedimentos ativos</span>
      </article>
      <article class="score-card amber">
        <strong>${metrics.dueSoon}</strong>
        <span>Vencem em 5 dias</span>
      </article>
      <article class="score-card green">
        <strong>${metrics.average}%</strong>
        <span>Progresso geral</span>
      </article>
    </section>
  `;
}

function opsTabsTemplate() {
  const tabs = [
    ["recent", "Atividade recente"],
    ["impediments", "Impedimentos"],
    ["progress", "Progresso por projeto"],
    ["deadlines", "Prazos próximos"]
  ];

  return `
    <nav class="ops-tabs" aria-label="Análises operacionais">
      ${tabs
        .map(
          ([value, label]) =>
            `<button class="${activeOpsTab === value ? "active" : ""}" type="button" data-ops-tab="${value}">${label}</button>`
        )
        .join("")}
    </nav>
  `;
}

function filtersTemplate() {
  const items = [
    ["todos", "Todos"],
    ["bloqueado", "Bloqueados"],
    ["em-risco", "Em risco"],
    ["no-prazo", "No prazo"]
  ];

  return `
    <div class="filters dense-filters" aria-label="Filtros">
      ${items
        .map(
          ([value, label]) =>
            `<button class="filter ${activeFilter === value ? "active" : ""}" type="button" data-filter="${value}">${label}</button>`
        )
        .join("")}
    </div>
  `;
}

function globalFiltersTemplate() {
  const cms = uniqueOptions(projects.map((project) => project.cm || "Sem responsável"));
  const projectOptions = getFilteredProjectsByCm().sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  return `
    <section class="global-filters" aria-label="Filtros globais">
      <label>
        Filtrar por CM
        <select id="cmFilter">
          <option value="todos">Todos</option>
          ${cms.map((cm) => `<option value="${escapeHtml(cm)}" ${activeCmFilter === cm ? "selected" : ""}>${escapeHtml(cm)}</option>`).join("")}
        </select>
      </label>
      <label>
        Filtrar por projeto
        <select id="projectFilter">
          <option value="todos">Todos</option>
          ${projectOptions.map((project) => `<option value="${escapeHtml(project.key)}" ${activeProjectFilter === project.key ? "selected" : ""}>${escapeHtml(project.name)}</option>`).join("")}
        </select>
      </label>
    </section>
  `;
}

function taskItemTemplate(task) {
  const statusClass = task.statusCategory === "done" ? "done" : "active";
  return `
    <article class="issue-item ${task.isImpediment ? "impediment" : ""}">
      <div>
        <div class="issue-line">
          <strong>${escapeHtml(task.key)}</strong>
          <span class="pill ${statusClass}">${escapeHtml(task.status)}</span>
          <span class="pill muted">${escapeHtml(task.priority || "Sem prioridade")}</span>
          ${task.isImpediment ? '<span class="pill danger">Impedimento</span>' : ""}
        </div>
        <h3>${escapeHtml(task.summary)}</h3>
        <p>${escapeHtml(task.projectName)} · ${escapeHtml(task.issueType || "Issue")} · ${escapeHtml(task.assignee || "Não atribuído")}</p>
      </div>
      <time>${formatDate(task.updatedAt || task.dueDate)}</time>
    </article>
  `;
}

function renderOpsPanel() {
  const metrics = getMetrics();

  if (activeOpsTab === "recent") {
    const recent = metrics.tasks
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    return `
      <h2>${recent.length} issues desde a última sincronização</h2>
      <div class="issue-list">${recent.length ? recent.slice(0, 80).map(taskItemTemplate).join("") : '<article class="empty-state">Nenhuma issue encontrada na última sincronização.</article>'}</div>
    `;
  }

  if (activeOpsTab === "impediments") {
    const impediments = metrics.tasks.filter((task) => task.isImpediment);
    const byProject = new Map();
    for (const task of impediments) {
      if (!byProject.has(task.projectName)) byProject.set(task.projectName, []);
      byProject.get(task.projectName).push(task);
    }

    return `
      <h2>${impediments.length} tarefa(s) com impedimento ativo</h2>
      <div class="accordion-list">
        ${
          impediments.length
            ? [...byProject.entries()].map(([projectName, tasks]) => `
                <section class="accordion-card">
                  <h3>${escapeHtml(projectName)} · ${tasks.length} impedimento(s)</h3>
                  <div class="issue-list">${tasks.map(taskItemTemplate).join("")}</div>
                </section>
              `).join("")
            : '<article class="empty-state success">Nenhum impedimento ativo identificado pelos status, labels ou título das issues.</article>'
        }
      </div>
    `;
  }

  if (activeOpsTab === "progress") {
    return `
      <div class="progress-summary">
        <div><span>Total de issues</span><strong>${metrics.totalTasks}</strong></div>
        <div><span>Concluídas</span><strong>${metrics.doneTasks}</strong></div>
        <div><span>Progresso geral</span><strong>${metrics.average}%</strong></div>
      </div>
      <div class="progress-list">
        ${getFilteredProjects().map(progressRowTemplate).join("")}
      </div>
    `;
  }

  const dueSoon = metrics.tasks
    .filter((task) => isDueSoon(task.dueDate))
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return `
    <h2>Hoje até os próximos 5 dias</h2>
    <div class="issue-list">${dueSoon.length ? dueSoon.map(taskItemTemplate).join("") : '<article class="empty-state success">Nenhuma tarefa vencendo nos próximos 5 dias.</article>'}</div>
  `;
}

function progressRowTemplate(project) {
  const open = Math.max(0, project.totalTasks - project.doneTasks);
  return `
    <article class="progress-row-card">
      <div class="row-title">
        <strong>${escapeHtml(project.name)}</strong>
        <span>${project.totalTasks} issues · ${project.doneTasks} concluídas · ${open} abertas · ${project.blockedTasks} impedimentos</span>
      </div>
      <div class="stacked-track">
        <div class="done" style="width: ${project.progress}%"></div>
        <div class="open" style="width: ${100 - project.progress}%"></div>
      </div>
      <strong>${project.progress}% concluído</strong>
    </article>
  `;
}

function projectTableTemplate(list) {
  return `
    <div class="table-shell">
      <table class="project-table">
        <thead>
          <tr>
            <th>Projeto</th>
            <th>CM</th>
            <th>Saúde</th>
            <th>Issues</th>
            <th>Imped.</th>
            <th>Progresso</th>
            <th>Última atualização</th>
          </tr>
        </thead>
        <tbody>
          ${list.map((project) => `
            <tr>
              <td><strong>${escapeHtml(project.name)}</strong><small>${escapeHtml(project.key)}</small></td>
              <td>${escapeHtml(project.cm)}</td>
              <td><span class="badge ${project.temperature}">${temperatureLabels[project.temperature]}</span></td>
              <td>${project.totalTasks}</td>
              <td>${project.blockedTasks}</td>
              <td>
                <div class="mini-progress"><div style="width: ${project.progress}%"></div></div>
                <small>${project.progress}%</small>
              </td>
              <td>${formatDate(project.updatedAt)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderDashboard() {
  return `
    ${topbarTemplate()}
    ${globalFiltersTemplate()}
    ${scoreCardsTemplate()}
    <section class="workspace dense-workspace">
      ${opsTabsTemplate()}
      <div class="ops-panel">${renderOpsPanel()}</div>
    </section>
  `;
}

function renderProjects() {
  const list = getVisibleProjects();
  return `
    ${topbarTemplate()}
    ${globalFiltersTemplate()}
    ${scoreCardsTemplate()}
    <section class="workspace dense-workspace">
      <div class="workspace-header">
        <div>
          <p class="eyebrow">50+ ready</p>
          <h2>${list.length} projeto(s) exibidos</h2>
        </div>
        ${filtersTemplate()}
      </div>
      ${projectTableTemplate(list)}
    </section>
  `;
}

function renderTeams() {
  const groups = getCmGroups();
  return `
    ${topbarTemplate()}
    ${globalFiltersTemplate()}
    <section class="workspace dense-workspace">
      <div class="workspace-header">
        <div>
          <p class="eyebrow">Carteiras</p>
          <h2>${groups.length} CM(s) com projetos sincronizados</h2>
        </div>
      </div>
      <div class="cm-grid">
        ${groups.map((group) => `
          <article class="cm-card">
            <div class="cm-head">
              <span class="avatar">${escapeHtml(group.name.slice(0, 1).toUpperCase())}</span>
              <div>
                <h3>${escapeHtml(group.name)}</h3>
                <p>${group.projects.length} projetos · ${group.totalTasks} issues · ${group.impediments} impedimentos</p>
              </div>
              <strong>${group.progress}%</strong>
            </div>
            <div class="cm-projects">
              ${group.projects.slice(0, 12).map((project) => `
                <div>
                  <span>${escapeHtml(project.key)} · ${escapeHtml(project.name)}</span>
                  <small>${project.progress}% · ${project.totalTasks} issues · ${project.blockedTasks} imped.</small>
                </div>
              `).join("")}
            </div>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderAnalytics() {
  const metrics = getMetrics();
  const filteredProjects = getFilteredProjects();
  const health = {
    ok: filteredProjects.filter((project) => project.temperature === "no-prazo").length,
    risk: filteredProjects.filter((project) => project.temperature === "em-risco").length,
    blocked: filteredProjects.filter((project) => project.temperature === "bloqueado").length
  };

  return `
    ${topbarTemplate()}
    ${globalFiltersTemplate()}
    <section class="metrics-grid analytics-metrics" aria-label="Métricas de analytics">
      <article class="metric-card">
        <span>Total de issues</span>
        <strong>${metrics.totalTasks}</strong>
        <small>${metrics.activeTasks} abertas</small>
      </article>
      <article class="metric-card">
        <span>Concluídas</span>
        <strong>${metrics.doneTasks}</strong>
        <small>${metrics.average}% do escopo filtrado</small>
      </article>
      <article class="metric-card warning">
        <span>Projetos em risco</span>
        <strong>${health.risk}</strong>
        <small>${health.blocked} bloqueados</small>
      </article>
      <article class="metric-card">
        <span>Última atualização</span>
        <strong class="metric-date">${formatDate(metrics.latestUpdate)}</strong>
        <small>Base sincronizada</small>
      </article>
    </section>
    <section class="workspace dense-workspace">
      <div class="workspace-header">
        <div>
          <p class="eyebrow">Distribuição</p>
          <h2>Progresso e saúde por projeto</h2>
        </div>
      </div>
      <div class="analytics-split">
        <div class="health-stack">
          <article><span>No prazo</span><strong>${health.ok}</strong></article>
          <article><span>Em risco</span><strong>${health.risk}</strong></article>
          <article><span>Bloqueados</span><strong>${health.blocked}</strong></article>
        </div>
        <div class="progress-list">
          ${filteredProjects.map(progressRowTemplate).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderAdmin() {
  const users = [
    { name: "Admin Jaura", email: "admin@valcann.com.br", role: "Admin", status: "ACTIVE" },
    { name: "Comercial Valcann", email: "comercial@valcann.com.br", role: "Comercial", status: "ACTIVE" },
    { name: "Gestao Valcann", email: "gestao@valcann.com.br", role: "Gestao", status: "ACTIVE" }
  ];

  return `
    ${topbarTemplate()}
    <section class="workspace admin-layout">
      <article class="form-panel">
        <p class="eyebrow">Provisionamento</p>
        <h2>Novo usuário</h2>
        <form class="admin-form">
          <label>Nome<input type="text" placeholder="Nome completo" /></label>
          <label>Email<input type="email" placeholder="usuario@valcann.com.br" /></label>
          <label>Role
            <select>
              <option>Admin</option>
              <option>CM</option>
              <option>Comercial</option>
              <option>Gestao</option>
            </select>
          </label>
          <button class="primary-button" type="button">Provisionar acesso</button>
        </form>
      </article>
      <article class="directory-panel">
        <p class="eyebrow">Access directory</p>
        <h2>Usuários</h2>
        <div class="user-table">
          ${users.map((user) => `
            <div class="user-row">
              <div>
                <strong>${escapeHtml(user.name)}</strong>
                <small>${escapeHtml(user.email)}</small>
              </div>
              <span>${escapeHtml(user.role)}</span>
              <span class="badge no-prazo">${escapeHtml(user.status)}</span>
            </div>
          `).join("")}
        </div>
      </article>
    </section>
  `;
}

function updateConnection(payload) {
  if (payload.source === "jira") {
    elements.connectionStatus.textContent = "Jira conectado";
    elements.connectionMessage.textContent = payload.message;
  } else if (payload.source === "error") {
    elements.connectionStatus.textContent = "Erro na API";
    elements.connectionMessage.textContent = payload.message;
  } else {
    elements.connectionStatus.textContent = "Modo demo";
    elements.connectionMessage.textContent = payload.message;
  }
}

function updateNav() {
  elements.navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.route === activeRoute);
  });
}

function attachEvents() {
  document.querySelector("#refreshButton")?.addEventListener("click", loadProjects);
  document.querySelectorAll("[data-filter]").forEach((filter) => {
    filter.addEventListener("click", () => {
      activeFilter = filter.dataset.filter || "todos";
      render();
    });
  });
  document.querySelectorAll("[data-ops-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeOpsTab = tab.dataset.opsTab || "recent";
      render();
    });
  });
  document.querySelector("#cmFilter")?.addEventListener("change", (event) => {
    activeCmFilter = event.target.value;
    activeProjectFilter = "todos";
    render();
  });
  document.querySelector("#projectFilter")?.addEventListener("change", (event) => {
    activeProjectFilter = event.target.value;
    render();
  });
}

function render() {
  updateNav();

  if (payloadState.source === "loading") {
    elements.appRoot.innerHTML = `
      ${topbarTemplate()}
      <section class="workspace"><article class="loading-card">Carregando projetos...</article></section>
    `;
    attachEvents();
    return;
  }

  const views = {
    dashboard: renderDashboard,
    projects: renderProjects,
    teams: renderTeams,
    analytics: renderAnalytics,
    admin: renderAdmin
  };

  elements.appRoot.innerHTML = views[activeRoute]();
  attachEvents();
}

async function loadProjects() {
  const button = document.querySelector("#refreshButton");
  if (button) {
    button.disabled = true;
    button.textContent = "Sincronizando";
  }

  try {
    const response = await fetch("/api/projects");
    const payload = await response.json();
    payloadState = payload;
    projects = payload.projects || [];
    updateConnection(payload);
  } catch (error) {
    payloadState = {
      source: "error",
      message: error instanceof Error ? error.message : "Não foi possível carregar os projetos."
    };
    projects = [];
    updateConnection(payloadState);
  } finally {
    render();
  }
}

window.addEventListener("hashchange", () => {
  activeRoute = getRoute();
  render();
});

render();
loadProjects();
