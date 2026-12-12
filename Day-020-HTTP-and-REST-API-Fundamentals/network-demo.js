/**
 * Beginner Practice: REST APIs, HTTP Methods, JSON & DevTools Network Inspection
 * Environment: Browser (open index.html and watch F12 -> Network -> Fetch/XHR)
 */

const BASE_URL = "https://jsonplaceholder.typicode.com/posts";

const form = document.getElementById("notice-form");
const titleInput = document.getElementById("notice-title");
const bodyInput = document.getElementById("notice-body");
const refreshBtn = document.getElementById("refresh-btn");
const statusBanner = document.getElementById("status-banner");
const httpMeta = document.getElementById("http-meta");
const jsonPreview = document.getElementById("json-preview");
const noticesList = document.getElementById("notices-list");

function setBanner(type, message) {
  statusBanner.classList.remove(
    "hidden",
    "bg-blue-50",
    "text-blue-800",
    "border-blue-200",
    "bg-rose-50",
    "text-rose-700",
    "border-rose-200",
    "bg-emerald-50",
    "text-emerald-800",
    "border-emerald-200"
  );

  if (type === "loading") {
    statusBanner.classList.add("bg-blue-50", "text-blue-800", "border", "border-blue-200");
  } else if (type === "error") {
    statusBanner.classList.add("bg-rose-50", "text-rose-700", "border", "border-rose-200");
  } else {
    statusBanner.classList.add("bg-emerald-50", "text-emerald-800", "border", "border-emerald-200");
  }

  statusBanner.textContent = message;
}

function showExchange(method, url, statusCode, payloadObj) {
  httpMeta.textContent = `${method} ${url} -> Status ${statusCode}`;
  jsonPreview.textContent = JSON.stringify(payloadObj, null, 2);
}

function renderNotices(items) {
  noticesList.innerHTML = "";

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const card = document.createElement("article");
    card.className = "p-4 rounded-lg border border-slate-200 bg-slate-50";
    card.innerHTML = `
      <div class="flex items-center justify-between gap-2 mb-1">
        <span class="text-xs font-semibold text-blue-700">Notice #${item.id}</span>
        <span class="text-xs text-slate-500">userId: ${item.userId}</span>
      </div>
      <h3 class="font-bold text-base text-slate-900">${item.title}</h3>
      <p class="text-sm text-slate-700 mt-1">${item.body}</p>
    `;
    noticesList.prepend(card);
  }
}

// GET request: fetch recent items from the REST endpoint
async function loadNotices() {
  setBanner("loading", "Sending GET request to load notices...");

  try {
    const url = `${BASE_URL}?_limit=4`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`GET failed with HTTP status ${response.status}`);
    }

    const data = await response.json();
    noticesList.innerHTML = "";

    // Render in original order (1..4)
    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      const card = document.createElement("article");
      card.className = "p-4 rounded-lg border border-slate-200 bg-slate-50";
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-xs font-semibold text-blue-700">Notice #${item.id}</span>
          <span class="text-xs text-slate-500">userId: ${item.userId}</span>
        </div>
        <h3 class="font-bold text-base text-slate-900">${item.title}</h3>
        <p class="text-sm text-slate-700 mt-1">${item.body}</p>
      `;
      noticesList.appendChild(card);
    }

    showExchange("GET", url, response.status, data[0]);
    setBanner("success", `Loaded ${data.length} notices via HTTP ${response.status}.`);
  } catch (err) {
    console.error("GET error:", err);
    setBanner("error", err.message || "Could not load notices.");
  }
}

// POST request: send JSON data in the request body
form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();

  if (title === "" || body === "") {
    setBanner("error", "Please fill in both a title and details before sending POST.");
    return;
  }

  const newNotice = {
    title: title,
    body: body,
    userId: 1
  };

  setBanner("loading", "Sending POST request with JSON payload...");

  try {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8"
      },
      body: JSON.stringify(newNotice)
    });

    if (!response.ok) {
      throw new Error(`POST failed with HTTP status ${response.status}`);
    }

    const created = await response.json();
    renderNotices([created]);
    showExchange("POST", BASE_URL, response.status, created);
    setBanner("success", `Created notice #${created.id} (HTTP ${response.status}).`);
    form.reset();
  } catch (err) {
    console.error("POST error:", err);
    setBanner("error", err.message || "Failed to send POST request.");
  }
});

refreshBtn.addEventListener("click", loadNotices);

loadNotices();
