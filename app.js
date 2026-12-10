// Seller WhatsApp Configuration
const SELLER_WHATSAPP_NUMBER = "2349075858463";
const STORAGE_KEYS = {
  PRODUCTS: "bambis_signature_products_v1",
  CART: "bambis_signature_cart_v1",
  PIN: "bambis_signature_admin_pin_v1"
};

// Pre-populated Luxury Sample Catalog
const DEFAULT_PRODUCTS = [
  {
    id: "bs-101",
    name: "Silk Noir Mini Tote",
    category: "Featured",
    price: 28500,
    description: "Structured satin-finish evening tote with rose-gold clasp and detachable chain strap.",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "bs-102",
    name: "Blush Aura Body Mist & Oil Duo",
    category: "New Arrivals",
    price: 16000,
    description: "Warm vanilla, damask rose, and soft amber shimmer oil crafted for an all-day glow.",
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "bs-103",
    name: "Cream Cashmere Lounge Set",
    category: "Featured",
    price: 34000,
    description: "Ultra-soft ribbed knit two-piece loungewear in warm signature cream.",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "bs-104",
    name: "Rose Quartz Pearl Claw & Earrings",
    category: "New Arrivals",
    price: 12500,
    description: "Luminous freshwater pearl drop earrings paired with a blush acetate hair claw.",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80"
  }
];

// App State
let products = [];
let cart = [];
let activeCategory = "All";
let isAdminUnlocked = false;
let uploadedImageDataUrl = "";

// Initialize Store on Load
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  renderProducts();
  renderCart();
});

// Load Products & Cart from LocalStorage
function loadState() {
  try {
    const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    products = savedProducts ? JSON.parse(savedProducts) : [...DEFAULT_PRODUCTS];
    if (!savedProducts) {
      saveProducts();
    }
  } catch (e) {
    products = [...DEFAULT_PRODUCTS];
  }

  try {
    const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
    cart = savedCart ? JSON.parse(savedCart) : [];
  } catch (e) {
    cart = [];
  }
}

function saveProducts() {
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  } catch (e) {
    showToast("Storage limit reached. Try using a smaller photo or image link.", "error");
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

// Format Currency in Nigerian Naira (₦)
function formatNaira(amount) {
  const num = Number(amount) || 0;
  return "₦" + num.toLocaleString("en-NG");
}

// Category Filter Logic
function setCategoryFilter(category) {
  activeCategory = category;
  document.querySelectorAll(".cat-tab").forEach(btn => {
    const isMatch = btn.dataset.cat === category;
    if (isMatch) {
      btn.className = "cat-tab px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition whitespace-nowrap bg-blush text-obsidian shadow-md";
    } else {
      btn.className = "cat-tab px-4 py-2 rounded-2xl text-xs sm:text-sm font-medium transition whitespace-nowrap bg-cream/5 text-cream/80 hover:bg-cream/10 border border-cream/15";
    }
  });
  renderProducts();
}

function resetFilters() {
  document.getElementById("search-input").value = "";
  setCategoryFilter("All");
}

// Render Product Catalog Grid
function renderProducts() {
  const grid = document.getElementById("product-grid");
  const emptyState = document.getElementById("empty-catalog");
  const searchQuery = document.getElementById("search-input").value.trim().toLowerCase();

  const filtered = products.filter(item => {
    const matchesCat = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery) ||
      (item.description && item.description.toLowerCase().includes(searchQuery));
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  grid.innerHTML = filtered.map(product => `
    <article class="liquid-glass-card rounded-3xl overflow-hidden flex flex-col justify-between group">
      <div>
        <!-- Product Image Container -->
        <div class="relative aspect-[4/4] w-full overflow-hidden bg-obsidian/70">
          <img
            src="${product.image}"
            alt="${escapeHtml(product.name)}"
            onerror="this.src='https://placehold.co/600x600/18131A/F4C2C2?text=Bambi%27s+Signature'"
            class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-medium bg-obsidian/75 backdrop-blur-md text-blush border border-blush/25">
            ${escapeHtml(product.category || "Featured")}
          </span>
        </div>

        <!-- Product Info -->
        <div class="p-5 pb-3">
          <div class="flex items-start justify-between gap-2 mb-1.5">
            <h3 class="font-serif text-2xl font-semibold text-cream leading-snug">
              ${escapeHtml(product.name)}
            </h3>
          </div>
          <p class="text-xs text-cream/65 line-clamp-2 leading-relaxed mb-3">
            ${escapeHtml(product.description || "Signature piece curated by Bambi's Signature.")}
          </p>
        </div>
      </div>

      <!-- Price & Add to Cart Controls -->
      <div class="px-5 pb-5 pt-2 border-t border-cream/10 flex items-center justify-between gap-3">
        <div>
          <span class="block text-[10px] uppercase tracking-wider text-cream/50">Price</span>
          <span class="font-serif text-xl font-bold text-blush">${formatNaira(product.price)}</span>
        </div>

        <div class="flex items-center gap-2">
          <!-- Card Quantity Selector -->
          <div class="flex items-center bg-obsidian/70 border border-blush/25 rounded-xl overflow-hidden">
            <button
              type="button"
              onclick="adjustCardQty('${product.id}', -1)"
              class="px-2.5 py-2 text-xs text-cream/80 hover:text-blush hover:bg-cream/5 transition"
              aria-label="Decrease quantity"
            >-</button>
            <span id="card-qty-${product.id}" class="px-2 text-xs font-semibold text-cream select-none">1</span>
            <button
              type="button"
              onclick="adjustCardQty('${product.id}', 1)"
              class="px-2.5 py-2 text-xs text-cream/80 hover:text-blush hover:bg-cream/5 transition"
              aria-label="Increase quantity"
            >+</button>
          </div>

          <button
            type="button"
            onclick="addToCartFromCard('${product.id}')"
            class="btn-signature px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-1.5"
          >
            <i class="fa-solid fa-bag-shopping"></i>
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function adjustCardQty(productId, delta) {
  const qtyEl = document.getElementById(`card-qty-${productId}`);
  if (!qtyEl) return;
  let current = parseInt(qtyEl.textContent, 10) || 1;
  current = Math.max(1, current + delta);
  qtyEl.textContent = current;
}

function addToCartFromCard(productId) {
  const qtyEl = document.getElementById(`card-qty-${productId}`);
  const qty = qtyEl ? (parseInt(qtyEl.textContent, 10) || 1) : 1;
  addToCart(productId, qty);
  if (qtyEl) qtyEl.textContent = "1";
}

// Shopping Cart Operations
function addToCart(productId, quantity = 1) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      productId: product.id,
      quantity: quantity
    });
  }

  saveCart();
  renderCart();
  showToast(`Added ${quantity} × ${product.name} to bag`);
}

function updateCartItemQty(productId, delta) {
  const index = cart.findIndex(item => item.productId === productId);
  if (index === -1) return;

  cart[index].quantity += delta;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
  renderCart();
}

function removeCartItem(productId) {
  cart = cart.filter(item => item.productId !== productId);
  saveCart();
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cart-items-container");
  const badge = document.getElementById("header-cart-badge");
  const subtotalEl = document.getElementById("cart-subtotal");

  // Sync cart with existing products
  const validCartItems = cart
    .map(item => {
      const prod = products.find(p => p.id === item.productId);
      return prod ? { ...prod, quantity: item.quantity } : null;
    })
    .filter(Boolean);

  const totalCount = validCartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = validCartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  badge.textContent = totalCount;
  subtotalEl.textContent = formatNaira(totalAmount);

  if (validCartItems.length === 0) {
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-12">
        <div class="w-16 h-16 rounded-2xl bg-blush/10 border border-blush/20 text-blush flex items-center justify-center text-2xl mb-4">
          <i class="fa-solid fa-bag-shopping"></i>
        </div>
        <h4 class="font-serif text-2xl text-cream mb-1">Your bag is empty</h4>
        <p class="text-xs text-cream/60 max-w-xs mb-5">
          Explore Bambi's Signature collection and add your favorite items to checkout via WhatsApp.
        </p>
        <button onclick="toggleCartDrawer(false)" class="btn-signature px-5 py-2.5 rounded-xl text-xs">
          Browse Storefront
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = validCartItems.map(item => `
    <div class="liquid-glass rounded-2xl p-3.5 flex items-center gap-3.5">
      <img
        src="${item.image}"
        alt="${escapeHtml(item.name)}"
        onerror="this.src='https://placehold.co/200x200/18131A/F4C2C2?text=Item'"
        class="w-16 h-16 rounded-xl object-cover shrink-0 border border-cream/15"
      />
      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2">
          <h5 class="font-serif text-lg font-semibold text-cream truncate">${escapeHtml(item.name)}</h5>
          <button onclick="removeCartItem('${item.id}')" class="text-cream/45 hover:text-rose-400 text-xs transition" title="Remove">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
        <p class="text-xs text-blush font-medium mb-2">${formatNaira(item.price)} each</p>
        <div class="flex items-center justify-between">
          <div class="inline-flex items-center bg-obsidian/80 border border-blush/25 rounded-lg overflow-hidden">
            <button onclick="updateCartItemQty('${item.id}', -1)" class="px-2.5 py-1 text-xs text-cream hover:text-blush">-</button>
            <span class="px-2.5 text-xs font-semibold text-cream">${item.quantity}</span>
            <button onclick="updateCartItemQty('${item.id}', 1)" class="px-2.5 py-1 text-xs text-cream hover:text-blush">+</button>
          </div>
          <span class="text-xs font-bold text-cream">${formatNaira(item.price * item.quantity)}</span>
        </div>
      </div>
    </div>
  `).join("");
}

function toggleCartDrawer(open) {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (open) {
    backdrop.classList.remove("hidden");
    requestAnimationFrame(() => {
      drawer.classList.remove("translate-x-full");
    });
  } else {
    drawer.classList.add("translate-x-full");
    setTimeout(() => {
      backdrop.classList.add("hidden");
    }, 280);
  }
}

// WhatsApp Checkout Formatter & Redirect
function checkoutOnWhatsApp() {
  const validCartItems = cart
    .map(item => {
      const prod = products.find(p => p.id === item.productId);
      return prod ? { ...prod, quantity: item.quantity } : null;
    })
    .filter(Boolean);

  if (validCartItems.length === 0) {
    showToast("Your shopping bag is currently empty!", "error");
    return;
  }

  const customerName = document.getElementById("checkout-name").value.trim();
  const customerPhone = document.getElementById("checkout-phone").value.trim();
  const deliveryAddress = document.getElementById("checkout-address").value.trim() || "UNIBEN Ekehuan Campus";

  if (!customerName || !customerPhone) {
    showToast("Please enter your Name and Phone Number to proceed.", "error");
    return;
  }

  let totalAmount = 0;
  const itemLines = validCartItems.map((item, idx) => {
    const lineTotal = item.price * item.quantity;
    totalAmount += lineTotal;
    return `${idx + 1}. *${item.name}*\n   Qty: ${item.quantity} × ${formatNaira(item.price)} = *${formatNaira(lineTotal)}*`;
  }).join("\n\n");

  const message =
`✨ *NEW ORDER — BAMBI'S SIGNATURE* ✨

*Customer Details:*
• Name: ${customerName}
• Phone: ${customerPhone}
• Pickup/Delivery Location: ${deliveryAddress}

*Order Summary:*
${itemLines}

────────────────────
*TOTAL PAYABLE: ${formatNaira(totalAmount)}*
────────────────────

Hello Bambi's Signature! Please confirm availability and payment details for my order.`;

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${SELLER_WHATSAPP_NUMBER}?text=${encodedMessage}`;

  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

// =========================================================
// ADMIN PANEL LOGIC
// =========================================================
function getStoredPin() {
  return localStorage.getItem(STORAGE_KEYS.PIN) || "1234";
}

function openAdminModal() {
  const modal = document.getElementById("admin-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");

  if (isAdminUnlocked) {
    showAdminDashboard();
  } else {
    document.getElementById("admin-login-view").classList.remove("hidden");
    document.getElementById("admin-dashboard-view").classList.add("hidden");
    document.getElementById("admin-pin-input").value = "";
    setTimeout(() => document.getElementById("admin-pin-input").focus(), 100);
  }
}

function closeAdminModal() {
  const modal = document.getElementById("admin-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function verifyAdminPin(event) {
  event.preventDefault();
  const entered = document.getElementById("admin-pin-input").value.trim();
  if (entered === getStoredPin()) {
    isAdminUnlocked = true;
    showAdminDashboard();
    showToast("Welcome back to Bambi's Admin Studio!");
  } else {
    showToast("Incorrect PIN. Default PIN is 1234.", "error");
  }
}

function showAdminDashboard() {
  document.getElementById("admin-login-view").classList.add("hidden");
  document.getElementById("admin-dashboard-view").classList.remove("hidden");
  renderAdminProductList();
}

// Compress uploaded image via Canvas so localStorage holds many products smoothly
function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 700;
      const scale = Math.min(1, MAX_WIDTH / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      uploadedImageDataUrl = canvas.toDataURL("image/jpeg", 0.82);
      document.getElementById("new-prod-url").value = "";
      document.getElementById("new-prod-preview-box").innerHTML =
        `<img src="${uploadedImageDataUrl}" class="w-full h-full object-cover" />`;
      showToast("Photo ready!");
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function previewUrlImage(url) {
  if (!url.trim()) return;
  uploadedImageDataUrl = "";
  document.getElementById("new-prod-preview-box").innerHTML =
    `<img src="${escapeHtml(url.trim())}" onerror="this.src='https://placehold.co/100x100/18131A/F4C2C2?text=Img'" class="w-full h-full object-cover" />`;
}

function handleAddProduct(event) {
  event.preventDefault();
  const name = document.getElementById("new-prod-name").value.trim();
  const price = parseFloat(document.getElementById("new-prod-price").value);
  const category = document.getElementById("new-prod-category").value;
  const description = document.getElementById("new-prod-desc").value.trim();
  const urlInput = document.getElementById("new-prod-url").value.trim();

  const finalImage = uploadedImageDataUrl || urlInput || "https://placehold.co/600x600/18131A/F4C2C2?text=Bambi%27s+Signature";

  if (!name || isNaN(price) || price <= 0) {
    showToast("Please enter a valid product name and price.", "error");
    return;
  }

  const newProduct = {
    id: "bs-" + Date.now(),
    name,
    price,
    category,
    description: description || "Signature piece curated by Bambi's Signature.",
    image: finalImage
  };

  products.unshift(newProduct);
  saveProducts();
  renderProducts();
  renderAdminProductList();

  // Reset form
  event.target.reset();
  uploadedImageDataUrl = "";
  document.getElementById("new-prod-preview-box").innerHTML = `<i class="fa-regular fa-image text-cream/40"></i>`;
  showToast(`"${name}" added to your store!`);
}

function renderAdminProductList() {
  const list = document.getElementById("admin-product-list");
  const countEl = document.getElementById("admin-prod-count");
  countEl.textContent = products.length;

  if (products.length === 0) {
    list.innerHTML = `<p class="text-xs text-cream/60 text-center py-6">No products yet. Add your first product above!</p>`;
    return;
  }

  list.innerHTML = products.map(prod => `
    <div class="bg-obsidian/65 border border-cream/15 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <img
          src="${prod.image}"
          alt="${escapeHtml(prod.name)}"
          onerror="this.src='https://placehold.co/120x120/18131A/F4C2C2?text=Item'"
          class="w-14 h-14 rounded-xl object-cover shrink-0 border border-blush/20"
        />
        <div class="min-w-0">
          <h5 class="font-serif text-lg font-semibold text-cream truncate">${escapeHtml(prod.name)}</h5>
          <span class="inline-block text-[11px] px-2 py-0.5 rounded-full bg-blush/15 text-blush">
            ${escapeHtml(prod.category)}
          </span>
        </div>
      </div>

      <div class="flex items-center gap-2 self-end sm:self-center">
        <div class="flex items-center bg-cream/5 border border-blush/25 rounded-xl px-2.5 py-1.5">
          <span class="text-xs text-blush mr-1 font-semibold">₦</span>
          <input
            type="number"
            id="admin-price-${prod.id}"
            value="${prod.price}"
            min="1"
            class="bg-transparent text-cream text-xs font-semibold w-24 focus:outline-none"
          />
        </div>

        <button
          onclick="saveEditedPrice('${prod.id}')"
          class="px-3 py-2 rounded-xl bg-blush/20 hover:bg-blush/35 text-blush text-xs font-semibold border border-blush/30 transition"
          title="Update Price"
        >
          Save
        </button>

        <button
          onclick="deleteProduct('${prod.id}')"
          class="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs transition"
          title="Delete Product"
        >
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    </div>
  `).join("");
}

function saveEditedPrice(productId) {
  const input = document.getElementById(`admin-price-${productId}`);
  if (!input) return;
  const newPrice = parseFloat(input.value);
  if (isNaN(newPrice) || newPrice <= 0) {
    showToast("Please enter a valid price.", "error");
    return;
  }

  const product = products.find(p => p.id === productId);
  if (product) {
    product.price = newPrice;
    saveProducts();
    renderProducts();
    renderCart();
    showToast(`Updated price for "${product.name}" to ${formatNaira(newPrice)}`);
  }
}

function deleteProduct(productId) {
  const product = products.find(p => p.id === productId);
  products = products.filter(p => p.id !== productId);
  cart = cart.filter(item => item.productId !== productId);
  saveProducts();
  saveCart();
  renderProducts();
  renderCart();
  renderAdminProductList();
  if (product) {
    showToast(`Removed "${product.name}" from store.`);
  }
}

function updateAdminPin() {
  const newPin = document.getElementById("new-admin-pin").value.trim();
  if (newPin.length < 4) {
    showToast("PIN must be at least 4 characters.", "error");
    return;
  }
  localStorage.setItem(STORAGE_KEYS.PIN, newPin);
  document.getElementById("new-admin-pin").value = "";
  showToast("Admin PIN updated successfully!");
}

// Export / Import JSON Backup for GitHub Sync
function exportStoreJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", "bambis-signature-products.json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast("Store catalog exported!");
}

function importStoreJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (Array.isArray(imported)) {
        products = imported;
        saveProducts();
        renderProducts();
        renderCart();
        renderAdminProductList();
        showToast("Store catalog restored successfully!");
      } else {
        showToast("Invalid JSON format.", "error");
      }
    } catch (err) {
      showToast("Could not read backup file.", "error");
    }
  };
  reader.readAsText(file);
}

// Toast Notification Helper
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  const borderClass = type === "error" ? "border-rose-400/50" : "border-blush/40";
  const iconClass = type === "error" ? "fa-circle-exclamation text-rose-400" : "fa-circle-check text-blush";

  toast.className = `liquid-glass ${borderClass} rounded-2xl px-4 py-3 text-xs text-cream shadow-xl flex items-center gap-2.5 transform transition-all duration-300 translate-y-2 opacity-0 pointer-events-auto`;
  toast.innerHTML = `
    <i class="fa-solid ${iconClass} text-sm shrink-0"></i>
    <span class="leading-snug">${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-2", "opacity-0");
  });

  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// XSS Escape Helper
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
