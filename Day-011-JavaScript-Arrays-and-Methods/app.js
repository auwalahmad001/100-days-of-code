const products = [
  { id: 1, name: "512GB NVMe SSD Upgrade", category: "hardware", price: 58000 },
  { id: 2, name: "Dual-Band Wi-Fi Router", category: "networking", price: 34000 },
  { id: 3, name: "A4 Laser Print & Bind Pack", category: "ict", price: 6500 },
  { id: 4, name: "16GB DDR4 Laptop RAM", category: "hardware", price: 42000 },
  { id: 5, name: "Cat6 Ethernet Patch Cable (10m)", category: "networking", price: 8500 },
  { id: 6, name: "USB-C Multi-Port Hub", category: "hardware", price: 21000 }
];

const searchInput = document.getElementById("search-input");
const categorySelect = document.getElementById("category-select");
const productList = document.getElementById("product-list");
const summary = document.getElementById("summary");

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCategory = categorySelect.value;

  const matchingProducts = [];
  let totalValue = 0;

  // Step 1: Loop through every product and keep only matches
  for (let i = 0; i < products.length; i++) {
    const item = products[i];
    const matchesCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    if (matchesCategory && matchesSearch) {
      matchingProducts.push(item);
      totalValue = totalValue + item.price;
    }
  }

  // Step 2: Update the count and total price text
  summary.textContent =
    "Showing " +
    matchingProducts.length +
    " of " +
    products.length +
    " items — Total value: ₦" +
    totalValue.toLocaleString("en-US");

  // Step 3: Show a message if nothing matched
  if (matchingProducts.length === 0) {
    productList.innerHTML =
      '<p class="col-span-full bg-white p-6 rounded-xl border border-slate-200 text-center text-slate-500">No matching products found.</p>';
    return;
  }

  // Step 4: Build HTML cards for each matching item
  let html = "";
  for (let i = 0; i < matchingProducts.length; i++) {
    const item = matchingProducts[i];
    html =
      html +
      '<article class="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between gap-3">' +
      "<div>" +
      '<span class="inline-block text-xs font-semibold uppercase tracking-wide text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full mb-2">' +
      item.category +
      "</span>" +
      '<h2 class="font-bold text-base text-slate-900">' +
      item.name +
      "</h2>" +
      "</div>" +
      '<p class="font-bold text-slate-800">₦' +
      item.price.toLocaleString("en-US") +
      "</p>" +
      "</article>";
  }

  productList.innerHTML = html;
}

searchInput.addEventListener("input", renderProducts);
categorySelect.addEventListener("change", renderProducts);

renderProducts();
