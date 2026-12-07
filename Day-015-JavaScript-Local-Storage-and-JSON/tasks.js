// Key name used inside localStorage
const STORAGE_KEY = "almasoft_tasks_v1";

// Select DOM elements
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const clearAllBtn = document.getElementById("clear-all-btn");

// Load saved tasks from localStorage when the page opens
let tasks = loadTasks();

function loadTasks() {
  const savedJson = localStorage.getItem(STORAGE_KEY);

  // First visit or cleared storage returns null
  if (savedJson === null) {
    return [];
  }

  try {
    const parsed = JSON.parse(savedJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    // If saved data is somehow corrupted, fall back to an empty array
    console.error("Could not read saved tasks:", error);
    return [];
  }
}

function saveTasks() {
  // Convert the JS array into a JSON string before saving
  const jsonString = JSON.stringify(tasks);
  localStorage.setItem(STORAGE_KEY, jsonString);
}

function updateCounter() {
  let remaining = 0;
  for (let i = 0; i < tasks.length; i++) {
    if (!tasks[i].completed) {
      remaining++;
    }
  }

  taskCount.textContent =
    remaining === 1 ? "1 task remaining" : remaining + " tasks remaining";
}

function renderTasks() {
  // Clear old list items before drawing the current state
  taskList.innerHTML = "";

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];

    const li = document.createElement("li");
    li.className =
      "flex items-center justify-between gap-3 bg-slate-50 px-3.5 py-2.5 rounded-lg border border-slate-200";

    const leftGroup = document.createElement("div");
    leftGroup.className = "flex items-center gap-2.5";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.className = "w-4 h-4 cursor-pointer";

    const span = document.createElement("span");
    span.textContent = task.text;
    span.className = task.completed ? "text-sm font-medium done-text" : "text-sm font-medium";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.className =
      "text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 rounded cursor-pointer";

    // Toggle completed state, save to localStorage, and update UI
    checkbox.addEventListener("change", function () {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    // Remove this task from the array, save to localStorage, and update UI
    deleteBtn.addEventListener("click", function () {
      tasks.splice(i, 1);
      saveTasks();
      renderTasks();
    });

    leftGroup.appendChild(checkbox);
    leftGroup.appendChild(span);
    li.appendChild(leftGroup);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  }

  updateCounter();
}

// Add a new task
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const text = taskInput.value.trim();
  if (text === "") {
    return;
  }

  const newTask = {
    id: Date.now(),
    text: text,
    completed: false
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
});

// Clear all tasks from the list and localStorage
clearAllBtn.addEventListener("click", function () {
  tasks = [];
  saveTasks();
  renderTasks();
});

// Render any tasks already saved in localStorage on initial load
renderTasks();
