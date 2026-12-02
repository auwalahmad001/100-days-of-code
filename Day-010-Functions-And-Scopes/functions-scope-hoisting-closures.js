/**
 * My Notes & Practice: Functions, Scope, Hoisting, and Closures
 * Written while learning these topics step by step (not pro-level yet!).
 * Run with: node 02-functions-scope-hoisting-closures.js
 */

// ============================================================================
// PART 1: WHAT IS SCOPE? (Where variables can be seen)
// ============================================================================
// How I think about scope: it is like rooms or boxes.
// Inner rooms can see things in outer rooms,
// but outer rooms CANNOT reach inside an inner room.

const shopName = "AlmaSoft"; // Global / outer scope: visible almost everywhere here

function showScopeExample() {
  const insideFunction = "I live inside showScopeExample";
  console.log("Inside function -> shopName:", shopName);          // Works! Outer variable is visible
  console.log("Inside function -> insideFunction:", insideFunction); // Works!

  if (true) {
    const blockConst = "Only inside this if block";
    let blockLet = "Also only inside this if block";
    var leakedVar = "var ignores block {} and stays in the function!";
    console.log("Inside if block -> blockConst:", blockConst);
    console.log("Inside if block -> blockLet:", blockLet);
  }

  // console.log(blockConst); // ReferenceError: blockConst is not defined outside the if block
  // console.log(blockLet);   // ReferenceError: blockLet is not defined outside the if block
  console.log("After if block -> leakedVar:", leakedVar); // Works because of `var` (a classic gotcha I noticed)
}

console.log("--- Part 1: Scope Examples ---");
showScopeExample();
// console.log(insideFunction); // ReferenceError: cannot access outside the function


// ============================================================================
// PART 2: HOISTING (Why some things work before their line, and some don't)
// ============================================================================
// What I learned about hoisting:
// Before running code line by line, JS sets aside memory spots.
// - Function declarations can be called BEFORE they appear in the file.
// - `var` starts as `undefined` (can cause weird bugs).
// - `let` and `const` are in the "Temporal Dead Zone" until the line runs (safer!).

console.log("\n--- Part 2: Hoisting Examples ---");

// 1. Function declaration hoisted: works even above the function!
sayHelloFromTop("Amina");

function sayHelloFromTop(person) {
  console.log("Hello, " + person + " (called before declaration)");
}

// 2. `var` hoisting quirk:
console.log("var before assignment:", myVar); // undefined (not a crash, which can confuse me)
var myVar = "Now I have a string";
console.log("var after assignment:", myVar);

// 3. `let` and `const` before their line:
// console.log(myLet); // ReferenceError! Better than getting silent undefined.
let myLet = "Ready now";
console.log("let after declaration:", myLet);


// ============================================================================
// PART 3: REUSABLE UTILITY FUNCTIONS
// ============================================================================
// Instead of writing the same logic over and over, I put it in a function,
// pass inputs (parameters), and `return` a result so I can reuse it.

console.log("\n--- Part 3: Reusable Utility Functions ---");

// Utility 1: Format a price in Naira cleanly
function formatNaira(amount) {
  const numericAmount = Number(amount);
  if (isNaN(numericAmount)) {
    return "Invalid amount";
  }
  return "₦" + numericAmount.toLocaleString("en-US");
}

console.log(formatNaira(75000));   // "₦75,000"
console.log(formatNaira("5000"));  // "₦5,000"
console.log(formatNaira("abc"));   // "Invalid amount"


// Utility 2: Calculate discount and final price
function applyDiscount(price, percentOff) {
  const discountAmount = (price * percentOff) / 100;
  const finalPrice = price - discountAmount;
  return finalPrice;
}

console.log("Discounted price:", applyDiscount(20000, 15)); // 17000


// Utility 3: Clean up extra spaces and capitalize first letter
function formatTitle(text) {
  const trimmed = String(text).trim();
  if (trimmed.length === 0) {
    return "";
  }
  return trimmed[0].toUpperCase() + trimmed.slice(1);
}

console.log(formatTitle("  hello world  ")); // "Hello world"


// ============================================================================
// PART 4: CLOSURES (Functions that "remember" outer variables)
// ============================================================================
// How I understand closures right now:
// When a function is created inside another function and returned,
// it keeps access to the outer function's variables even AFTER
// the outer function has finished running!

console.log("\n--- Part 4: Closure Examples ---");

// Example A: A simple counter with private state
function createCounter(startAt) {
  let count = startAt; // Private to this specific counter instance

  return function () {
    count = count + 1;
    return count;
  };
}

const counterA = createCounter(0);
const counterB = createCounter(10);

console.log("counterA:", counterA()); // 1
console.log("counterA:", counterA()); // 2
console.log("counterB:", counterB()); // 11 (has its own separate `count`!)
console.log("counterA:", counterA()); // 3


// Example B: Prefix logger (reusable helper made with a closure)
function createTagLogger(prefix) {
  return function (message) {
    console.log("[" + prefix + "] " + message);
  };
}

const infoLog = createTagLogger("INFO");
const warnLog = createTagLogger("WARN");

infoLog("App started");         // [INFO] App started
warnLog("Low battery on test"); // [WARN] Low battery on test
