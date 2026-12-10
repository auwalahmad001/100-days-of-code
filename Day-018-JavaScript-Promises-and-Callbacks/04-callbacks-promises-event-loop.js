/**
 * My Notes & Practice: Callbacks to Promises + Event Loop Basics
 * Written while learning asynchronous JavaScript (beginner level).
 * Run with: node 04-callbacks-promises-event-loop.js
 */

// ============================================================================
// PART 1: EVENT LOOP ORDER DEMO (Synchronous vs Promise vs setTimeout)
// ============================================================================
// What surprised me first: `setTimeout(..., 0)` does NOT run immediately.
// 1. Synchronous code runs first.
// 2. Promise microtasks (`.then`) run next once the stack is empty.
// 3. `setTimeout` callback runs after that.

console.log("--- Part 1: Event Loop Order ---");
console.log("1. Start (synchronous)");

setTimeout(() => {
  console.log("4. setTimeout callback (macrotask queue)");
}, 0);

Promise.resolve().then(() => {
  console.log("3. Promise .then (microtask queue)");
});

console.log("2. End (synchronous)");


// ============================================================================
// PART 2: CALLBACK STYLE vs PROMISE STYLE (AlmaSoft Repair Ticket Flow)
// ============================================================================
// Imagine a 3-step repair check:
// Step 1: Look up customer ticket
// Step 2: Run diagnostic check
// Step 3: Build repair quote

// --- Version A: Callback Style (nested callbacks) ---
function lookupTicketWithCallback(ticketId, onSuccess, onError) {
  setTimeout(() => {
    if (!ticketId) {
      onError("Missing ticket ID.");
      return;
    }
    onSuccess({ ticketId, device: "Laptop", issue: "Slow boot & overheating" });
  }, 300);
}

function runDiagnosticWithCallback(ticket, onSuccess, onError) {
  setTimeout(() => {
    if (ticket.device === "Unknown") {
      onError("Cannot diagnose unknown device.");
      return;
    }
    onSuccess({ ...ticket, needsSsdUpgrade: true, estimatedCost: 58000 });
  }, 300);
}

function createQuoteWithCallback(diagResult, onSuccess) {
  setTimeout(() => {
    onSuccess({
      ticketId: diagResult.ticketId,
      summary: `${diagResult.device} (${diagResult.issue}) — ₦${diagResult.estimatedCost.toLocaleString("en-US")}`
    });
  }, 300);
}

setTimeout(() => {
  console.log("\n--- Part 2A: Callback Chain ---");
  lookupTicketWithCallback("TCK-101", (ticket) => {
    runDiagnosticWithCallback(ticket, (diagResult) => {
      createQuoteWithCallback(diagResult, (quote) => {
        console.log("Callback quote ready:", quote.summary);
      });
    }, (diagErr) => {
      console.error("Diagnostic error:", diagErr);
    });
  }, (lookupErr) => {
    console.error("Lookup error:", lookupErr);
  });
}, 100);


// --- Version B: Converted to Promises (flat chain + single .catch()) ---
function lookupTicketPromise(ticketId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!ticketId) {
        reject(new Error("Missing ticket ID."));
        return;
      }
      resolve({ ticketId, device: "Laptop", issue: "Slow boot & overheating" });
    }, 300);
  });
}

function runDiagnosticPromise(ticket) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!ticket || ticket.device === "Unknown") {
        reject(new Error("Cannot diagnose unknown device."));
        return;
      }
      resolve({ ...ticket, needsSsdUpgrade: true, estimatedCost: 58000 });
    }, 300);
  });
}

function createQuotePromise(diagResult) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ticketId: diagResult.ticketId,
        summary: `${diagResult.device} (${diagResult.issue}) — ₦${diagResult.estimatedCost.toLocaleString("en-US")}`
      });
    }, 300);
  });
}

setTimeout(() => {
  console.log("\n--- Part 2B: Promise Chain ---");
  lookupTicketPromise("TCK-102")
    .then((ticket) => runDiagnosticPromise(ticket))
    .then((diagResult) => createQuotePromise(diagResult))
    .then((quote) => {
      console.log("Promise quote ready:", quote.summary);
    })
    .catch((err) => {
      console.error("Promise flow failed:", err.message);
    })
    .finally(() => {
      console.log("Promise flow finished checking.");
    });
}, 1200);
