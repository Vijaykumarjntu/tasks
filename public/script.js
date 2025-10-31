const API = "http://localhost:3000";

const form = document.getElementById("taskForm");
const list = document.getElementById("taskList");
const statusFilter = document.getElementById("filterStatus");
const priorityFilter = document.getElementById("filterPriority");
const refreshBtn = document.getElementById("refreshBtn");
const insightsPanel = document.getElementById("insightsPanel");

// Add new task
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  await fetch(`${API}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  form.reset();
  loadTasks();
  loadInsights();
});

// Load tasks with filters
async function loadTasks() {
  const status = statusFilter.value;
  const priority = priorityFilter.value;
  const query = new URLSearchParams({ status, priority }).toString();
  const res = await fetch(`${API}/tasks?${query}`);
  const tasks = await res.json();

  list.innerHTML = tasks
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .map(
      (t) => `
      <div class="bg-white p-3 rounded shadow flex justify-between items-center">
        <div>
          <h3 class="font-semibold">${t.title}</h3>
          <p class="text-sm text-gray-600">${t.description || ""}</p>
          <p class="text-xs text-gray-500">Due: ${t.dueDate || "—"} | ${t.priority || ""} | ${t.status || ""}</p>
        </div>
        <select onchange="updateTask(${t.Id}, this.value)" class="border p-1 rounded">
          <option value="">Change Status</option>
          <option value="Pending">Pending</option>
          <option value="Done">Done</option>
        </select>
      </div>
    `
    )
    .join("");
}

// Update only status (PATCH)
async function updateTask(id, status) {
  if (!status) return;
  await fetch(`${API}/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  loadTasks();
  loadInsights();
}

// Load insights
async function loadInsights() {
  const res = await fetch(`${API}/insights`);
  const data = await res.json();
  insightsPanel.innerHTML = `
    <p>🧩 Tasks by Priority:</p>
    <pre>${JSON.stringify(data.byPriority, null, 2)}</pre>
    <p>📅 Due soon: ${data.dueSoon}</p>
  `;
}

// Refresh filters
refreshBtn.addEventListener("click", () => {
  loadTasks();
  loadInsights();
});

loadTasks();
loadInsights();
