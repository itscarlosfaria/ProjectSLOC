(() => {
  const STORAGE_KEY = "emergency-tracker.incidents.v1";

  const form = document.getElementById("incident-form");
  const listEl = document.getElementById("incident-list");
  const emptyEl = document.getElementById("empty-state");
  const summaryEl = document.getElementById("summary");
  const searchEl = document.getElementById("search");
  const formHint = document.getElementById("form-hint");
  const filterButtons = [...document.querySelectorAll("[data-filter]")];

  /** @type {{ id: string, title: string, type: string, severity: string, location: string, notes: string, status: string, createdAt: string, updatedAt: string }[]} */
  let incidents = loadIncidents();
  let activeFilter = "all";
  let searchQuery = "";

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const title = String(data.get("title") || "").trim();
    if (!title) {
      formHint.textContent = "Title is required.";
      formHint.style.color = "#ffb3b4";
      document.getElementById("title").focus();
      return;
    }

    const now = new Date().toISOString();
    incidents = [
      {
        id: crypto.randomUUID(),
        title,
        type: String(data.get("type") || "other"),
        severity: String(data.get("severity") || "high"),
        location: String(data.get("location") || "").trim(),
        notes: String(data.get("notes") || "").trim(),
        status: "open",
        createdAt: now,
        updatedAt: now,
      },
      ...incidents,
    ];

    saveIncidents();
    form.reset();
    document.getElementById("severity").value = "high";
    document.getElementById("type").value = "other";
    formHint.style.color = "";
    formHint.textContent = "Incident added to the board.";
    render();
    window.setTimeout(() => {
      if (formHint.textContent === "Incident added to the board.") {
        formHint.textContent = "";
      }
    }, 2200);
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter || "all";
      filterButtons.forEach((item) => {
        item.classList.toggle("is-active", item === button);
      });
      render();
    });
  });

  searchEl.addEventListener("input", () => {
    searchQuery = searchEl.value.trim().toLowerCase();
    render();
  });

  listEl.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.dataset.action;
    const id = target.dataset.id;
    if (!action || !id) return;

    if (action === "status") {
      const nextStatus = target.dataset.status;
      if (!nextStatus) return;
      incidents = incidents.map((item) =>
        item.id === id
          ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
          : item
      );
      saveIncidents();
      render();
      return;
    }

    if (action === "delete") {
      const item = incidents.find((entry) => entry.id === id);
      const label = item ? `"${item.title}"` : "this incident";
      if (!window.confirm(`Remove ${label} from the board?`)) return;
      incidents = incidents.filter((entry) => entry.id !== id);
      saveIncidents();
      render();
    }
  });

  function loadIncidents() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seedIncidents();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : seedIncidents();
    } catch {
      return seedIncidents();
    }
  }

  function seedIncidents() {
    const now = Date.now();
    return [
      {
        id: crypto.randomUUID(),
        title: "Sample: Elevator stalled on Floor 4",
        type: "utility",
        severity: "high",
        location: "Tower A / Elevator 2",
        notes: "Replace this sample with a real incident. Two people waiting for tech.",
        status: "open",
        createdAt: new Date(now - 1000 * 60 * 18).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 18).toISOString(),
      },
    ];
  }

  function saveIncidents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
  }

  function visibleIncidents() {
    return incidents.filter((item) => {
      const statusOk = activeFilter === "all" || item.status === activeFilter;
      if (!statusOk) return false;
      if (!searchQuery) return true;
      const haystack = [item.title, item.location, item.notes, item.type]
        .join(" ")
        .toLowerCase();
      return haystack.includes(searchQuery);
    });
  }

  function formatWhen(iso) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function renderSummary() {
    const open = incidents.filter((item) => item.status === "open").length;
    const monitoring = incidents.filter((item) => item.status === "monitoring").length;
    const resolved = incidents.filter((item) => item.status === "resolved").length;

    summaryEl.innerHTML = `
      <div class="stat"><strong>${open}</strong><span>Open</span></div>
      <div class="stat"><strong>${monitoring}</strong><span>Watch</span></div>
      <div class="stat"><strong>${resolved}</strong><span>Resolved</span></div>
    `;
  }

  function renderList() {
    const items = visibleIncidents();
    emptyEl.hidden = items.length > 0;
    listEl.innerHTML = items
      .map((item) => {
        const location = item.location
          ? `<div class="meta">${escapeHtml(item.location)} · ${escapeHtml(item.type)} · ${formatWhen(item.createdAt)}</div>`
          : `<div class="meta">${escapeHtml(item.type)} · ${formatWhen(item.createdAt)}</div>`;
        const notes = item.notes
          ? `<p class="notes">${escapeHtml(item.notes)}</p>`
          : "";

        return `
          <li class="incident" data-severity="${escapeHtml(item.severity)}">
            <div class="incident-top">
              <div>
                <h3>${escapeHtml(item.title)}</h3>
                ${location}
              </div>
              <div class="badges">
                <span class="badge severity-${escapeHtml(item.severity)}">${escapeHtml(item.severity)}</span>
                <span class="badge status-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span>
              </div>
            </div>
            ${notes}
            <div class="actions">
              <button type="button" class="action" data-action="status" data-status="open" data-id="${item.id}">Open</button>
              <button type="button" class="action" data-action="status" data-status="monitoring" data-id="${item.id}">Monitoring</button>
              <button type="button" class="action" data-action="status" data-status="resolved" data-id="${item.id}">Resolved</button>
              <button type="button" class="action danger" data-action="delete" data-id="${item.id}">Delete</button>
            </div>
          </li>
        `;
      })
      .join("");
  }

  function render() {
    renderSummary();
    renderList();
  }

  render();
})();
