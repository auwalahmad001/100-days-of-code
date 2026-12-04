/**
 * My Practice File: Objects, Destructuring, and Spread / Rest (`...`)
 * Written while learning how to model data and update objects cleanly.
 * Run with: node 03-objects-destructuring-spread-rest.js
 */

// ============================================================================
// PART 1: MODELING USERS AND PRODUCTS AS OBJECTS
// ============================================================================
// How I think about an object: it groups related key-value pairs into one thing,
// like a profile card for a user or a price tag for a product.

const customer = {
  id: "USR-101",
  fullName: "Amina Bello",
  city: "Kaduna",
  role: "customer",
  isActive: true
};

const routerProduct = {
  id: "PRD-204",
  name: "Dual-Band Wi-Fi Router",
  category: "networking",
  priceNaira: 34000,
  inStock: true
};

console.log("--- Part 1: Object Basics ---");
console.log(customer.fullName, "from", customer.city);
console.log(routerProduct.name, "- ₦" + routerProduct.priceNaira.toLocaleString("en-US"));


// ============================================================================
// PART 2: OBJECT DESTRUCTURING (Pulling properties into variables)
// ============================================================================
// Instead of writing customer.fullName and customer.city over and over,
// destructuring pulls those keys straight out into variables.

console.log("\n--- Part 2: Destructuring ---");

const { fullName, city } = customer;
console.log("Destructured user:", fullName, "|", city);

// Renaming while destructuring (helpful if two things have `name`)
const { name: productTitle, priceNaira } = routerProduct;
console.log("Product:", productTitle, "Price: ₦" + priceNaira);

// Default value if a property is missing (`undefined`)
const { plan = "standard" } = customer;
console.log("Default plan:", plan);


// ============================================================================
// PART 3: SPREAD (`...`) TO COPY AND UPDATE WITHOUT MUTATING
// ============================================================================
// What I learned: changing an object directly can surprise other code.
// Using `{ ...obj, key: newValue }` makes a new copy with updated fields!

console.log("\n--- Part 3: Spread Operator (`...`) ---");

// Update customer city while keeping everything else the same
const movedCustomer = {
  ...customer,
  city: "Abuja"
};

console.log("Original customer city still:", customer.city); // "Kaduna"
console.log("Updated customer copy city:", movedCustomer.city); // "Abuja"

// Apply a price update or add a badge to a product copy
const featuredRouter = {
  ...routerProduct,
  priceNaira: 31000,
  featured: true
};

console.log("Original router price:", routerProduct.priceNaira); // 34000
console.log("Featured router copy:", featuredRouter);


// ============================================================================
// PART 4: REST (`...`) TO SEPARATE SPECIFIC FIELDS FROM THE LEFTOVERS
// ============================================================================
// Same three dots (`...`), opposite job:
// In destructuring, `...rest` gathers the remaining properties into a new object.
// Useful when you want to strip out sensitive or internal fields!

console.log("\n--- Part 4: Rest Operator (`...rest`) ---");

const accountRecord = {
  id: "USR-102",
  username: "almasoft_admin",
  email: "admin@almasoft.ng",
  passwordHash: "xyz987secret",
  loginAttempts: 0
};

// Pull out `passwordHash` and collect all safe public fields into `publicProfile`
const { passwordHash, ...publicProfile } = accountRecord;

console.log("Public profile (no passwordHash):", publicProfile);
console.log("Excluded secret:", passwordHash);

// Strip `inStock` when building a simplified catalog summary object
const { inStock, ...catalogSummary } = routerProduct;
console.log("Catalog summary:", catalogSummary);


// ============================================================================
// PART 5: SMALL COMBINED EXAMPLE (Transforming a User + Product Order)
// ============================================================================
function createOrderReceipt(userObj, itemObj, qty) {
  const { fullName: buyerName, city: deliveryCity } = userObj;
  const { name: itemName, priceNaira: unitPrice, ...itemDetails } = itemObj;
  const subtotal = unitPrice * qty;

  return {
    buyerName,
    deliveryCity,
    itemName,
    qty,
    subtotal,
    itemDetails
  };
}

console.log("\n--- Part 5: Combined Transformation ---");
const receipt = createOrderReceipt(movedCustomer, routerProduct, 2);
console.log(receipt);
