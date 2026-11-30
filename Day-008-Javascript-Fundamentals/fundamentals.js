/**
 * Beginner JavaScript Practice: Values, Types, Operators & Coercion
 * Run with: node 01-beginner-basics.js
 */

// 1. VALUES & TYPES
// Store a name (string), age (number), and student status (boolean)
const studentName = "Amina";
const age = 20;
const isEnrolled = true;
let score; // undefined (no value assigned yet)
const coupon = null; // intentionally empty

console.log(typeof studentName); // "string"
console.log(typeof age);         // "number"
console.log(typeof isEnrolled);  // "boolean"
console.log(typeof score);       // "undefined"
console.log(typeof coupon);      // "object" (a famous JS quirk)


// 2. BASIC OPERATORS (+, -, *, /, %)
const price = 1500;
const quantity = 3;
const total = price * quantity;
const balance = 5000 - total;

console.log("Total:", total);     // 4500
console.log("Balance:", balance); // 500
console.log("10 % 3 =", 10 % 3);  // 1 (remainder after dividing 10 by 3)


// 3. COERCION (String + Number vs Math with Strings)
// "+" joins text if either side is a string
console.log("Price: " + 1500); // "Price: 1500"
console.log("5" + 2);          // "52" (joined as text, not added!)

// Number() converts text like "5" into the number 5
console.log(Number("5") + 2);  // 7

// "-", "*", "/" convert numeric strings to numbers automatically
console.log("10" - 4);         // 6
console.log("6" * 2);          // 12


// 4. STRICT (===) VS LOOSE (==) EQUALITY
// Prefer === because it checks both value and type
console.log("5" == 5);   // true  (coerces "5" to number 5)
console.log("5" === 5);  // false (string is not a number)
console.log(true === 1); // false (boolean is not a number)
