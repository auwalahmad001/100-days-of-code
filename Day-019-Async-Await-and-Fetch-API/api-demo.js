/**
 * Beginner Practice: fetch() with async/await + Loading, Error & Success States
 * Environment: Browser (open index.html via a local server or browser)
 */

const API_URL = "https://jsonplaceholder.typicode.com/users";

const reloadBtn = document.getElementById("reload-btn");
const loadingEl = document.getElementById("loading-state");
const errorEl = document.getElementById("error-state");
const errorMessageEl = document.getElementById("error-message");
const successEl = document.getElementById("success-state");

// Helper to show ONLY one state at a time so UI states never clash
function showState(stateName) {
  loadingEl.classList.add("hidden");
  errorEl.classList.add("hidden");
  successEl.classList.add("hidden");

  if (stateName === "loading") {
    loadingEl.classList.remove("hidden");
  } else if (stateName === "error") {
    errorEl.classList.remove("hidden");
  } else if (stateName === "success") {
    successEl.classList.remove("hidden");
  }
}

function renderUsers(users) {
  let cardsHtml = "";

  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    cardsHtml += `
      <article class="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
        <h2 class="font-bold text-base text-slate-900">${user.name}</h2>
        <p class="text-xs text-slate-600">${user.email}</p>
        <p class="text-xs text-slate-700 pt-1">
          <strong>City:</strong> ${user.address.city} &bull; <strong>Org:</strong> ${user.company.name}
        </p>
      </article>
    `;
  }

  successEl.innerHTML = cardsHtml;
  showState("success");
}

async function loadPartnerDirectory() {
  // Step 1: Enter loading state before starting network request
  showState("loading");
  reloadBtn.disabled = true;

  try {
    // Step 2: Wait for HTTP response
    const response = await fetch(API_URL);

    // Step 3: Check HTTP status (404, 500, etc.)
    if (!response.ok) {
      throw new Error("Server returned status " + response.status);
    }

    // Step 4: Parse JSON body into a JavaScript array
    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("No records were returned by the API.");
    }

    // Step 5: Render success state
    renderUsers(data);
  } catch (err) {
    // Handles network drops, bad URLs, JSON parse issues, or thrown errors above
    console.error("API fetch error:", err);
    errorMessageEl.textContent =
      err.message || "Network error while contacting the API. Please try again.";
    showState("error");
  } finally {
    // Always re-enable the button whether the request succeeded or failed
    reloadBtn.disabled = false;
  }
}

reloadBtn.addEventListener("click", function () {
  loadPartnerDirectory();
});

// Fetch immediately when the page loads
loadPartnerDirectory();
