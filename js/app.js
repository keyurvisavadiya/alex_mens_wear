/* ==========================================
   GLOBAL CONSTANTS & INITIALIZATION
========================================== */
const catalogGrid = document.getElementById("catalog-grid");
const categoryButtons = document.querySelectorAll(".category-btn");
const searchInput = document.getElementById("catalog-search-input");
const sortSelect = document.getElementById("sort-select");
const resultsCounter = document.getElementById("results-counter");
const emptyState = document.getElementById("catalog-empty-state");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const loadMoreBtn = document.getElementById("load-more-btn");

const modal = document.getElementById("product-detail-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalBackdrop = document.getElementById("modal-backdrop");

const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileSidebar = document.getElementById("mobile-sidebar");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");
const mobileMenuClose = document.getElementById("mobile-menu-close");

const searchToggleBtn = document.getElementById("search-toggle-btn");
const inlineSearchBar = document.getElementById("inline-search-bar");
const searchClearBtn = document.getElementById("search-clear-btn");

let activeCategory = "all";
let filteredProducts = [...products];
let visibleProducts = 6;

/* ==========================================
   UTILITY: DEBOUNCE (Prevents search lag)
========================================== */
function debounce(func, delay) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
}

/* ==========================================
   UI: CATEGORY BUTTON ENGINE
========================================== */
function setActiveCategoryButton(activeBtn) {
  document.querySelectorAll(".category-btn").forEach((btn) => btn.classList.remove("active"));
  if (activeBtn) activeBtn.classList.add("active");
}

function updateCounters() {
  document.getElementById("badge-all").innerText = products.length;
  document.getElementById("badge-tshirts").innerText = products.filter(p => p.category === "tshirts").length;
  document.getElementById("badge-shirts").innerText = products.filter(p => p.category === "shirts").length;
  document.getElementById("badge-jeans").innerText = products.filter(p => p.category === "jeans").length;
  document.getElementById("badge-winter").innerText = products.filter(p => p.category === "winter").length;
}

/* ==========================================
   RENDER ENGINE (OPTIMIZED)
========================================== */
function renderProducts(items) {
  if (items.length === 0) {
    catalogGrid.innerHTML = "";
    emptyState.classList.remove("hidden");
    document.getElementById("load-more-container").classList.add("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  // Auto-scroll logic
  if (searchInput.value !== "" || activeCategory !== "all") {
    document.getElementById("collection").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const visibleItems = items.slice(0, visibleProducts);
  let html = "";
  visibleItems.forEach((product) => {
    html += `
      <div class="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 group hover:-translate-y-1 border border-transparent hover:border-luxury-gold/20">
        <div class="relative overflow-hidden h-80">
          <img src="${product.image}" alt="${product.title}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700">
          <div class="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div class="absolute top-3 left-3 bg-luxury-charcoal text-white text-[10px] uppercase tracking-wider px-3 py-1 rounded-full shadow">${product.category}</div>
          <button class="view-btn absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 px-5 py-2.5 bg-luxury-gold hover:bg-luxury-goldHover text-luxury-charcoal rounded-full text-xs font-bold tracking-wider uppercase shadow-xl" data-id="${product.id}">Quick View</button>
        </div>
        <div class="p-5 space-y-3">
          <div><h3 class="font-serif text-xl font-bold">${product.title}</h3><p class="text-sm text-gray-600 mt-1 leading-relaxed">${product.description}</p></div>
          <div class="flex items-center justify-between pt-3"><span class="text-xl font-bold text-luxury-charcoal">₹${product.price}</span><span class="text-xs uppercase tracking-wider text-luxury-gold font-semibold">Premium Wear</span></div>
        </div>
      </div>`;
  });
  
  catalogGrid.innerHTML = html;
  resultsCounter.innerHTML = `Showing <span class="font-bold text-luxury-charcoal">${visibleItems.length}</span> of <span class="font-bold text-luxury-charcoal">${items.length}</span> items`;
  document.getElementById("load-more-container").classList.toggle("hidden", visibleProducts >= items.length);
  attachModalEvents();
}

/* ==========================================
   FILTER & SORT LOGIC
========================================== */
function filterProducts() {
  const searchValue = searchInput.value.toLowerCase();
  filteredProducts = products.filter((p) => {
    const matchesCat = activeCategory === "all" || p.category === activeCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchValue) || p.description.toLowerCase().includes(searchValue);
    return matchesCat && matchesSearch;
  });
  visibleProducts = 6;
  sortProducts();
}

// Attach debounced filter
searchInput.addEventListener("input", debounce(filterProducts, 300));

function sortProducts() {
  const val = sortSelect.value;
  filteredProducts.sort((a, b) => {
    if (val === "price-asc") return a.price - b.price;
    if (val === "price-desc") return b.price - a.price;
    if (val === "alpha-asc") return a.title.localeCompare(b.title);
    if (val === "alpha-desc") return b.title.localeCompare(a.title);
    return 0;
  });
  renderProducts(filteredProducts);
}

/* ==========================================
   EVENT LISTENERS
========================================== */
categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category;
    setActiveCategoryButton(btn);
    filterProducts();
  });
});

loadMoreBtn.addEventListener("click", () => {
  visibleProducts += 6;
  renderProducts(filteredProducts);
});

resetFiltersBtn.addEventListener("click", () => {
  activeCategory = "all";
  visibleProducts = 6;
  searchInput.value = "";
  filteredProducts = [...products];
  setActiveCategoryButton(document.querySelector('[data-category="all"]'));
  renderProducts(filteredProducts);
});

/* ==========================================
   MODAL & UI TOGGLES
========================================== */
function attachModalEvents() {
  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const product = products.find((p) => p.id === parseInt(btn.dataset.id));
      openModal(product);
    });
  });
}

function openModal(product) {
  document.getElementById("modal-product-img").src = product.image;
  document.getElementById("modal-product-title").innerText = product.title;
  document.getElementById("modal-product-description").innerText = product.description;
  document.getElementById("modal-product-category").innerText = product.category;
  document.getElementById("modal-product-fabric").innerText = product.fabric;
  document.getElementById("modal-product-season").innerText = product.season;
  document.getElementById("modal-product-colors").innerText = product.sizes;
  document.getElementById("modal-product-tips").innerText = product.tips;
  document.getElementById("modal-whatsapp-inquiry").href = `https://wa.me/919876543210?text=Hello! I'm interested in ${product.title}`;
  modal.classList.remove("hidden");
}

modalCloseBtn.addEventListener("click", () => modal.classList.add("hidden"));
modalBackdrop.addEventListener("click", () => modal.classList.add("hidden"));

mobileMenuBtn.addEventListener("click", () => { mobileSidebar.classList.remove("-translate-x-full"); sidebarBackdrop.classList.remove("hidden"); });
mobileMenuClose.addEventListener("click", () => { mobileSidebar.classList.add("-translate-x-full"); sidebarBackdrop.classList.add("hidden"); });
sidebarBackdrop.addEventListener("click", () => { mobileSidebar.classList.add("-translate-x-full"); sidebarBackdrop.classList.add("hidden"); });

searchToggleBtn.addEventListener("click", () => inlineSearchBar.classList.toggle("hidden"));
searchClearBtn.addEventListener("click", () => { searchInput.value = ""; filterProducts(); inlineSearchBar.classList.add("hidden"); });

/* ==========================================
   INIT
========================================== */
updateCounters();
setActiveCategoryButton(document.querySelector('[data-category="all"]'));
renderProducts(products);