

// js/script.js
const API = "tasks.php";
let currentFilter = "all";
let allTasks = [];

// ─── DOM Refs ───────────────────────────────
const taskList    = document.getElementById("task-list");
const titleInput  = document.getElementById("new-title");
const descInput   = document.getElementById("new-desc");
const addBtn      = document.getElementById("add-btn");
const totalEl     = document.getElementById("total-count");
const doneEl      = document.getElementById("done-count");

// ─── Fetch all tasks (READ) ──────────────────
async function fetchTasks() {
  taskList.innerHTML = `<div class="loading">LOADING TASKS...</div>`;
  try {
    const res  = await fetch(API);
    const data = await res.json();
    if (data.success) {
      allTasks = data.tasks;
      updateStats();
      renderTasks();
    }
  } catch (err) {
    taskList.innerHTML = `<div class="empty-state"><div class="icon">⚠️</div><p>Could not connect. Is XAMPP running?</p></div>`;
  }
}

// ─── Create task (CREATE) ────────────────────
async function createTask() {
  const title = titleInput.value.trim();
  const desc  = descInput.value.trim();

  if (!title) { showToast("⚠️ Please enter a task title"); titleInput.focus(); return; }

  addBtn.disabled = true;
  addBtn.textContent = "Adding...";

  try {
    const res  = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description: desc })
    });
    const data = await res.json();

    if (data.success) {
      titleInput.value = "";
      descInput.value  = "";
      showToast("✅ Task added!");
      fetchTasks();
    } else {
      showToast("❌ " + data.message);
    }
  } catch (err) {
    showToast("❌ Error connecting to server");
  }

  addBtn.disabled = false;
  addBtn.textContent = "+ Add Task";
}

// ─── Toggle complete (UPDATE) ────────────────
async function toggleTask(task) {
  const newStatus = task.status === "completed" ? "pending" : "completed";
  try {
    const res  = await fetch(API, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, title: task.title, description: task.description, status: newStatus })
    });
    const data = await res.json();
    if (data.success) fetchTasks();
  } catch (err) {
    showToast("❌ Error updating task");
  }
}

// ─── Save edited task (UPDATE) ───────────────
async function saveEdit(id) {
  const card  = document.querySelector(`.task-card[data-id="${id}"]`);
  const title = card.querySelector(".edit-title").value.trim();
  const desc  = card.querySelector(".edit-desc").value.trim();
  const task  = allTasks.find(t => t.id == id);

  if (!title) { showToast("⚠️ Title cannot be empty"); return; }

  try {
    const res  = await fetch(API, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, title, description: desc, status: task.status })
    });
    const data = await res.json();
    if (data.success) { showToast("✏️ Task updated!"); fetchTasks(); }
    else showToast("❌ " + data.message);
  } catch (err) {
    showToast("❌ Error updating task");
  }
}

// ─── Delete task (DELETE) ────────────────────
async function deleteTask(id) {
  if (!confirm("Delete this task? This cannot be undone.")) return;

  try {
    const res  = await fetch(API, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });
    const data = await res.json();
    if (data.success) { showToast("🗑️ Task deleted"); fetchTasks(); }
    else showToast("❌ " + data.message);
  } catch (err) {
    showToast("❌ Error deleting task");
  }
}

// ─── Render tasks ────────────────────────────
function renderTasks() {
  const filtered = allTasks.filter(t => {
    if (currentFilter === "pending")   return t.status === "pending";
    if (currentFilter === "completed") return t.status === "completed";
    return true;
  });

  if (filtered.length === 0) {
    taskList.innerHTML = `
      <div class="empty-state">
        <div class="icon">📋</div>
        <p>No tasks here. Add one above!</p>
      </div>`;
    return;
  }

  taskList.innerHTML = filtered.map(task => `
    <div class="task-card ${task.status === 'completed' ? 'completed' : ''}" data-id="${task.id}">

      <div class="check-wrap">
        <input type="checkbox" id="chk-${task.id}" ${task.status === 'completed' ? 'checked' : ''}
               onchange="toggleTask(${JSON.stringify(task).replace(/"/g, '&quot;')})">
        <label for="chk-${task.id}"></label>
      </div>

      <div class="task-content">
        <!-- View mode -->
        <div class="view-mode">
          <div class="task-title">${escapeHtml(task.title)}</div>
          ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
          <div class="task-meta">${formatDate(task.created_at)}</div>
        </div>
        <!-- Edit mode -->
        <div class="edit-mode" id="edit-${task.id}">
          <input type="text" class="edit-title" value="${escapeHtml(task.title)}" placeholder="Task title">
          <textarea class="edit-desc" rows="2" placeholder="Description (optional)">${escapeHtml(task.description || '')}</textarea>
          <div class="btn-row">
            <button class="btn btn-save"   onclick="saveEdit(${task.id})">Save</button>
            <button class="btn btn-cancel" onclick="cancelEdit(${task.id})">Cancel</button>
          </div>
        </div>
      </div>

      <div class="task-actions">
        <button class="btn btn-edit"   onclick="startEdit(${task.id})">✏️</button>
        <button class="btn btn-danger" onclick="deleteTask(${task.id})">🗑️</button>
      </div>
    </div>
  `).join("");
}

// ─── Edit helpers ────────────────────────────
function startEdit(id) {
  document.getElementById(`edit-${id}`).classList.add("active");
  document.querySelector(`.task-card[data-id="${id}"] .view-mode`).style.display = "none";
  document.querySelector(`.task-card[data-id="${id}"] .task-actions`).style.display = "none";
}

function cancelEdit(id) {
  document.getElementById(`edit-${id}`).classList.remove("active");
  document.querySelector(`.task-card[data-id="${id}"] .view-mode`).style.display = "block";
  document.querySelector(`.task-card[data-id="${id}"] .task-actions`).style.display = "flex";
}

// ─── Filter ──────────────────────────────────
function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  document.querySelector(`[data-filter="${filter}"]`).classList.add("active");
  renderTasks();
}

// ─── Stats ───────────────────────────────────
function updateStats() {
  totalEl.textContent = allTasks.length;
  doneEl.textContent  = allTasks.filter(t => t.status === "completed").length;
}

// ─── Utils ───────────────────────────────────
function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

// ─── Event Listeners ─────────────────────────
addBtn.addEventListener("click", createTask);
titleInput.addEventListener("keydown", e => {
  if (e.key === "Enter") createTask();
});

// ─── Init ────────────────────────────────────
fetchTasks();