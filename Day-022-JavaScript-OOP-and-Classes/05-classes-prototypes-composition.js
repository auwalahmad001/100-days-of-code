/**
 * Beginner Practice: Classes, Prototypes & Composition (AlmaSoft Inventory)
 * Environment: Node.js (run with: node 05-classes-prototypes-composition.js)
 */

// 1. Item class: models a single stock item and its quantity/price rules
class InventoryItem {
  constructor(sku, name, priceNaira, quantity = 0) {
    this.sku = String(sku).trim();
    this.name = String(name).trim();
    this.priceNaira = Math.max(0, Number(priceNaira) || 0);
    this.quantity = Math.max(0, Math.floor(Number(quantity) || 0));
  }

  restock(amount) {
    const addQty = Math.floor(Number(amount) || 0);
    if (addQty <= 0) {
      throw new Error(`Restock amount for ${this.name} must be greater than 0.`);
    }
    this.quantity += addQty;
    return this.quantity;
  }

  sell(amount) {
    const sellQty = Math.floor(Number(amount) || 0);
    if (sellQty <= 0) {
      throw new Error(`Sale quantity for ${this.name} must be greater than 0.`);
    }
    if (sellQty > this.quantity) {
      throw new Error(
        `Not enough stock for ${this.name}: requested ${sellQty}, available ${this.quantity}.`
      );
    }
    this.quantity -= sellQty;
    return this.quantity;
  }

  getStockValue() {
    return this.priceNaira * this.quantity;
  }

  describe() {
    return `[${this.sku}] ${this.name} — Qty: ${this.quantity} @ ₦${this.priceNaira.toLocaleString("en-US")}`;
  }
}

// 2. Ledger class: composed inside InventoryManager to track stock movements
class StockLedger {
  constructor() {
    this.entries = [];
  }

  record(type, sku, qty, note = "") {
    this.entries.push({
      type,
      sku,
      qty,
      note,
      timestamp: new Date().toISOString()
    });
  }

  getRecent(limit = 5) {
    return this.entries.slice(-limit);
  }
}

// 3. InventoryManager class: composes InventoryItem objects + a StockLedger
class InventoryManager {
  constructor(storeName) {
    this.storeName = storeName;
    this.items = new Map(); // sku -> InventoryItem
    this.ledger = new StockLedger(); // Composition: manager "has a" ledger
  }

  addItem(item) {
    if (!(item instanceof InventoryItem)) {
      throw new Error("addItem expects an InventoryItem instance.");
    }
    this.items.set(item.sku, item);
    this.ledger.record("INIT", item.sku, item.quantity, `Added ${item.name}`);
  }

  getItem(sku) {
    const item = this.items.get(sku);
    if (!item) {
      throw new Error(`Item with SKU "${sku}" not found.`);
    }
    return item;
  }

  restockItem(sku, qty) {
    const item = this.getItem(sku);
    item.restock(qty);
    this.ledger.record("RESTOCK", sku, qty, `Restocked ${item.name}`);
    return item;
  }

  sellItem(sku, qty) {
    const item = this.getItem(sku);
    item.sell(qty);
    this.ledger.record("SALE", sku, qty, `Sold ${item.name}`);
    return item;
  }

  getTotalInventoryValue() {
    let total = 0;
    for (const item of this.items.values()) {
      total += item.getStockValue();
    }
    return total;
  }

  printReport() {
    console.log(`\n=== ${this.storeName} Inventory Report ===`);
    for (const item of this.items.values()) {
      console.log(
        `${item.describe()} | Value: ₦${item.getStockValue().toLocaleString("en-US")}`
      );
    }
    console.log(
      `Total Stock Value: ₦${this.getTotalInventoryValue().toLocaleString("en-US")}`
    );
  }
}

// --- Demo Run ---
const almaStock = new InventoryManager("AlmaSoft — Sabon Gari");

almaStock.addItem(new InventoryItem("SSD-512", "512GB NVMe SSD", 58000, 6));
almaStock.addItem(new InventoryItem("RTR-DB", "Dual-Band Wi-Fi Router", 34000, 4));
almaStock.addItem(new InventoryItem("CBL-CAT6", "Cat6 Cable (10m)", 8500, 15));

almaStock.sellItem("SSD-512", 2);
almaStock.restockItem("RTR-DB", 3);

try {
  // Attempt to sell more routers than currently in stock
  almaStock.sellItem("RTR-DB", 20);
} catch (err) {
  console.warn("\nCaught expected stock error:", err.message);
}

almaStock.printReport();
console.log("\nRecent Ledger Movements:", almaStock.ledger.getRecent(5));

// Prototype check: methods live on InventoryItem.prototype
const sampleItem = almaStock.getItem("CBL-CAT6");
console.log("\nPrototype check:", typeof sampleItem.sell === "function");
console.log(
  "Same method on prototype:",
  sampleItem.sell === InventoryItem.prototype.sell
);
