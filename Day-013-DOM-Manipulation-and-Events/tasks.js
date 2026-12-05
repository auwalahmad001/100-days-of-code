// 1. DOM SELECTION: Grab the elements we need from the HTML page
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");

// Helper to update the remaining task counter using DOM text manipulation
function updateCounter() {
  const allItems = taskList.querySelectorAll("li");
  let remaining = 0;

  for (let i = 0; i < allItems.length; i++) {
    const checkbox = allItems[i].querySelector("input[type='checkbox']");
    if (!checkbox.checked) {
      remaining++;
    }
  }

  taskCount.textContent =
    remaining === 1 ? "1 task remaining" : remaining + " tasks remaining";
}

// 2. ADD EVENT: Listen for form submission to create a new task row
taskForm.addEventListener("submit", function (event) {
  event.preventDefault(); // Stop the page from refreshing

  const text = taskInput.value.trim();
  if (text === "") {
    return; // Ignore empty tasks
  }

  // Create list item elements in memory
  const li = document.createElement("li");
  li.className =
    "flex items-center justify-between gap-3 bg-slate-50 px-3.5 py-2.5 rounded-lg border border-slate-200";

  const leftGroup = document.createElement("div");
  leftGroup.className = "flex items-center gap-2.5";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "w-4 h-4 cursor-pointer";

  const span = document.createElement("span");
  span.textContent = text;
  span.className = "text-sm font-medium";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.textContent = "Delete";
  deleteBtn.className =
    "text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 rounded cursor-pointer";

  // 3. COMPLETE EVENT: Toggle strikethrough style when checkbox changes
  checkbox.addEventListener("change", function () {
    span.classList.toggle("done-text", checkbox.checked);
    updateCounter();
  });

  // 4. DELETE EVENT: Remove the list item when Delete is clicked
  deleteBtn.addEventListener("click", function () {
    li.remove();
    updateCounter();
  });

  // Put the pieces together and add to the <ul> on screen
  leftGroup.appendChild(checkbox);
  leftGroup.appendChild(span);
  li.appendChild(leftGroup);
  li.appendChild(deleteBtn);
  taskList.appendChild(li);

  // Clear and refocus the input box
  taskInput.value = "";
  taskInput.focus();

  updateCounter();
});
