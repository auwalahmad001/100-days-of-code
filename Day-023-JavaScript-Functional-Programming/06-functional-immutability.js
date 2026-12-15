/**
 * Beginner Practice: Functional Patterns & Immutability (AlmaSoft Catalog)
 * Environment: Node.js (run with: node 06-functional-immutability.js)
 */

const sourceCatalog = Object.freeze([
  { id: 1, name: "512GB NVMe SSD", category: "hardware", priceNaira: 58000, featured: false },
  { id: 2, name: "Dual-Band Wi-Fi Router", category: "networking", priceNaira: 34000, featured: true },
  { id: 3, name: "A4 Laser Print Pack", category: "ict", priceNaira: 6500, featured: false },
  { id: 4, name: "Cat6 Ethernet Cable", category: "networking", priceNaira: 8500, featured: false }
]);

// 1. Add a product without mutating the source array
function addProductImmutable(items, newProduct) {
  return [...items, { ...newProduct }];
}

// 2. Remove a product by id without mutating the source array
function removeProductImmutable(items, productId) {
  return items.filter((item) => item.id !== productId);
}

// 3. Update one item's fields by returning a new object inside a new array
function applyDiscountImmutable(items, productId, discountPercent) {
  const safeRate = Math.min(100, Math.max(0, Number(discountPercent) || 0));

  return items.map((item) => {
    if (item.id !== productId) {
      return item;
    }
    const discountedPrice = Math.round(item.priceNaira * (1 - safeRate / 100));
    return {
      ...item,
      priceNaira: discountedPrice
    };
  });
}

// 4. Sort a shallow copy so the source order stays untouched
function sortByPriceAscImmutable(items) {
  return [...items].sort((a, b) => a.priceNaira - b.priceNaira);
}

// 5. Compose small transformations into a readable pipeline
function buildDiscountedNetworkingList(items, discountPercent) {
  const onlyNetworking = items.filter((item) => item.category === "networking");
  const discounted = onlyNetworking.map((item) => {
    const rate = Math.min(100, Math.max(0, Number(discountPercent) || 0));
    return {
      ...item,
      priceNaira: Math.round(item.priceNaira * (1 - rate / 100))
    };
  });
  return [...discounted].sort((a, b) => b.priceNaira - a.priceNaira);
}

// --- Verification Run ---
const added = addProductImmutable(sourceCatalog, {
  id: 5,
  name: "USB-C Multi-Port Hub",
  category: "hardware",
  priceNaira: 21000,
  featured: false
});

const withoutPrint = removeProductImmutable(sourceCatalog, 3);
const discountedSsd = applyDiscountImmutable(sourceCatalog, 1, 10);
const sortedAsc = sortByPriceAscImmutable(sourceCatalog);
const promoNetworking = buildDiscountedNetworkingList(sourceCatalog, 15);

console.log("Original catalog length:", sourceCatalog.length);
console.log("Original first item price:", sourceCatalog[0].priceNaira);
console.log("After add length:", added.length);
console.log("After remove length:", withoutPrint.length);
console.log("Discounted SSD price:", discountedSsd[0].priceNaira);
console.log(
  "Sorted ascending names:",
  sortedAsc.map((item) => `${item.name} (₦${item.priceNaira.toLocaleString("en-US")})`)
);
console.log("Promo networking list:", promoNetworking);
