/* =========================================================
   BLUNTZ Collection — Shared Storefront Logic
   ========================================================= */

const PRODUCTS = [
  {
    id: 1,
    name: "Dream Big Graffiti Crewneck — Noir",
    category: "Crewnecks",
    price: 18500,
    img: "img%201.jpeg",
    badge: "Bestseller",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Heavyweight black & oatmeal fleece crewneck featuring bold hand-drawn graffiti graphics and contrast paneled sleeves. Built for relaxed everyday comfort."
  },
  {
    id: 2,
    name: "Dream Big Graffiti Crewneck — Cream",
    category: "Crewnecks",
    price: 18500,
    img: "img%202.jpeg",
    badge: "New Drop",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Inverted cream & obsidian colorway of our signature graffiti sweatshirt. Soft brushed interior with ribbed cuffs and hem for a structured streetwear drape."
  },
  {
    id: 3,
    name: "Couture 417 Racing Polo Sweat — Rust",
    category: "Polo Sweats",
    price: 22000,
    img: "img%203.jpeg",
    badge: "Limited",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Vintage-inspired rust brown collared polo sweatshirt with contrast black stripe panel, button placket, and bold front-and-back Racing Club graphics."
  },
  {
    id: 4,
    name: "Saint Graphic Raglan Crewneck",
    category: "Crewnecks",
    price: 19500,
    img: "img%204.jpeg",
    badge: "Trending",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Crisp white & heather-grey raglan crewneck with gothic front and back statement prints. Easy to pair with cargos, denim, or relaxed joggers."
  },
  {
    id: 5,
    name: "Couture 417 Racing Polo Sweat — Ivory",
    category: "Polo Sweats",
    price: 22000,
    img: "img%205.jpeg",
    badge: "New Drop",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Clean ivory and jet-black edition of the Couture 417 Racing Club collared sweat. Sharp contrast collar, heavyweight knit, and standout back print."
  }
];

const FREE_SHIPPING_THRESHOLD = 35000;
const FLAT_SHIPPING_FEE = 2500;
const CART_KEY = "bluntz_cart_v2";

function formatNaira(amount) {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

/* ===== CART STORAGE ===== */
function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw) return JSON.parse(raw);
    // Migrate legacy cart items if present
    const legacy = JSON.parse(localStorage.getItem("cart") || "[]");
    if (Array.isArray(legacy) && legacy.length > 0) {
      const migrated = legacy
        .map((item) => {
          const match = PRODUCTS.find((p) => p.id === item.id);
          return match ? { id: match.id, size: item.size || "L", qty: item.qty || 1 } : null;
        })
        .filter(Boolean);
      localStorage.setItem(CART_KEY, JSON.stringify(migrated));
      return migrated;
    }
    return [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadges();
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function updateCartBadges() {
  const count = getCartCount();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = count;
  });
}

function addToCart(productId, size = "L") {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find((item) => item.id === productId && item.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, size, qty: 1 });
  }
  saveCart(cart);
  showToast(`Added ${product.name} (${size}) to your bag`);
}

function showToast(message) {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 2600);
}

/* ===== MOBILE MENU ===== */
function initMenu() {
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("navMenu");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("show");
    toggle.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("show");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ===== HERO SLIDESHOW ===== */
function initHeroSlideshow() {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const slides = [
    "https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1600&q=80"
  ];

  const dotsWrap = document.getElementById("heroDots");
  let current = 0;
  let timer = null;

  function setSlide(idx) {
    current = idx % slides.length;
    hero.style.backgroundImage = `url("${slides[current]}")`;
    if (dotsWrap) {
      dotsWrap.querySelectorAll(".hero-dot").forEach((dot, i) => {
        dot.classList.toggle("active", i === current);
      });
    }
  }

  if (dotsWrap) {
    dotsWrap.innerHTML = slides
      .map(
        (_, i) =>
          `<button class="hero-dot${i === 0 ? " active" : ""}" type="button" aria-label="Slide ${i + 1}" data-slide="${i}"></button>`
      )
      .join("");
    dotsWrap.querySelectorAll(".hero-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        setSlide(Number(dot.dataset.slide));
        clearInterval(timer);
        timer = setInterval(() => setSlide(current + 1), 5000);
      });
    });
  }

  // Render first image immediately (no blank wait)
  setSlide(0);
  timer = setInterval(() => setSlide(current + 1), 5000);
}

/* ===== READ MORE ===== */
function initReadMore() {
  const btn = document.getElementById("readBtn");
  const moreText = document.getElementById("moreText");
  if (!btn || !moreText) return;

  btn.addEventListener("click", () => {
    const isOpen = moreText.classList.toggle("open");
    btn.textContent = isOpen ? "Read Less" : "Read More";
  });
}

/* ===== PRODUCT CARD RENDERING ===== */
const selectedSizes = {};

function renderProductCards(targetEl, list) {
  if (!targetEl) return;
  if (!list.length) {
    targetEl.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">🔍</div>
        <h3>No pieces match your filter</h3>
        <p>Try clearing your search or switching to another category.</p>
      </div>
    `;
    return;
  }

  targetEl.innerHTML = list
    .map((p) => {
      const activeSize = selectedSizes[p.id] || "L";
      const badgeClass = p.badge === "Bestseller" || p.badge === "Limited" ? "product-tag accent" : "product-tag";
      return `
        <article class="product-card" data-product-id="${p.id}">
          <div class="product-media" data-quickview="${p.id}">
            <img src="${p.img}" alt="${p.name}" loading="lazy">
            <span class="${badgeClass}">${p.badge}</span>
            <span class="quick-view-pill">Quick View</span>
          </div>
          <div class="product-body">
            <div class="product-meta">
              <span class="product-category">${p.category}</span>
              <span class="product-price">${formatNaira(p.price)}</span>
            </div>
            <h3 class="product-title" data-quickview="${p.id}">${p.name}</h3>
            <div class="size-row" role="group" aria-label="Select size for ${p.name}">
              ${p.sizes
                .map(
                  (sz) =>
                    `<button type="button" class="size-pill${sz === activeSize ? " active" : ""}" data-size-for="${p.id}" data-size="${sz}">${sz}</button>`
                )
                .join("")}
            </div>
            <button type="button" class="btn btn-primary btn-block btn-sm" data-add-to-cart="${p.id}">
              Add to Bag
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  targetEl.querySelectorAll("[data-size-for]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.sizeFor);
      selectedSizes[id] = btn.dataset.size;
      const row = btn.closest(".size-row");
      row.querySelectorAll(".size-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  targetEl.querySelectorAll("[data-add-to-cart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.addToCart);
      addToCart(id, selectedSizes[id] || "L");
    });
  });

  targetEl.querySelectorAll("[data-quickview]").forEach((el) => {
    el.addEventListener("click", () => openQuickView(Number(el.dataset.quickview)));
  });
}

/* ===== QUICK VIEW MODAL ===== */
function ensureQuickViewModal() {
  let backdrop = document.getElementById("quickViewModal");
  if (backdrop) return backdrop;

  backdrop = document.createElement("div");
  backdrop.id = "quickViewModal";
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="qvTitle">
      <button class="modal-close" type="button" aria-label="Close quick view">&times;</button>
      <div class="quickview-grid">
        <div class="quickview-media">
          <img id="qvImg" src="" alt="">
        </div>
        <div class="quickview-body">
          <span class="section-kicker" id="qvCat"></span>
          <h2 id="qvTitle"></h2>
          <div class="product-price" id="qvPrice" style="font-size: 1.35rem;"></div>
          <p class="quickview-desc" id="qvDesc"></p>
          <div class="size-row" id="qvSizes"></div>
          <button type="button" class="btn btn-primary btn-block" id="qvAddBtn">Add to Bag</button>
          <a href="cart.html" class="btn btn-outline btn-block">View Bag</a>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  backdrop.querySelector(".modal-close").addEventListener("click", () => backdrop.classList.remove("open"));
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) backdrop.classList.remove("open");
  });
  return backdrop;
}

function openQuickView(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const backdrop = ensureQuickViewModal();
  const activeSize = selectedSizes[product.id] || "L";
  backdrop.querySelector("#qvImg").src = product.img;
  backdrop.querySelector("#qvImg").alt = product.name;
  backdrop.querySelector("#qvCat").textContent = product.category;
  backdrop.querySelector("#qvTitle").textContent = product.name;
  backdrop.querySelector("#qvPrice").textContent = formatNaira(product.price);
  backdrop.querySelector("#qvDesc").textContent = product.description;

  const sizesEl = backdrop.querySelector("#qvSizes");
  sizesEl.innerHTML = product.sizes
    .map(
      (sz) =>
        `<button type="button" class="size-pill${sz === activeSize ? " active" : ""}" data-qv-size="${sz}">${sz}</button>`
    )
    .join("");
  sizesEl.querySelectorAll("[data-qv-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSizes[product.id] = btn.dataset.qvSize;
      sizesEl.querySelectorAll(".size-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  const addBtn = backdrop.querySelector("#qvAddBtn");
  addBtn.onclick = () => {
    addToCart(product.id, selectedSizes[product.id] || "L");
    backdrop.classList.remove("open");
  };

  backdrop.classList.add("open");
}

/* ===== FEATURED GRID (HOME) ===== */
function initFeaturedSection() {
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;

  let activeCat = "All";
  const apply = () => {
    const filtered = activeCat === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeCat);
    renderProductCards(grid, filtered);
  };

  document.querySelectorAll("[data-home-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCat = chip.dataset.homeFilter;
      document.querySelectorAll("[data-home-filter]").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      apply();
    });
  });

  apply();
}

/* ===== FULL STORE PAGE ===== */
function initStorePage() {
  const grid = document.getElementById("products");
  if (!grid) return;

  const searchInput = document.getElementById("storeSearch");
  const sortSelect = document.getElementById("storeSort");
  let activeCat = "All";

  const apply = () => {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const sortBy = sortSelect?.value || "featured";

    let list = PRODUCTS.filter((p) => {
      const matchesCat = activeCat === "All" || p.category === activeCat;
      const matchesQuery =
        !query || p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    if (sortBy === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") list = [...list].sort((a, b) => b.price - a.price);

    renderProductCards(grid, list);
  };

  document.querySelectorAll("[data-store-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCat = chip.dataset.storeFilter;
      document.querySelectorAll("[data-store-filter]").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      apply();
    });
  });

  searchInput?.addEventListener("input", apply);
  sortSelect?.addEventListener("change", apply);
  apply();
}

/* ===== CART PAGE ===== */
function initCartPage() {
  const cartContainer = document.getElementById("cartItems");
  const summaryCard = document.getElementById("cartSummary");
  if (!cartContainer) return;

  const render = () => {
    const cart = getCart();
    if (!cart.length) {
      cartContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🛍️</div>
          <h3>Your bag is empty</h3>
          <p>Explore our latest streetwear drops and add your favorites to the bag.</p>
          <a href="shopping.html" class="btn btn-primary">Browse Collection</a>
        </div>
      `;
      if (summaryCard) summaryCard.style.display = "none";
      return;
    }

    if (summaryCard) summaryCard.style.display = "block";
    let subtotal = 0;

    cartContainer.innerHTML = cart
      .map((entry, idx) => {
        const product = PRODUCTS.find((p) => p.id === entry.id);
        if (!product) return "";
        const lineTotal = product.price * entry.qty;
        subtotal += lineTotal;
        return `
          <article class="cart-item">
            <img src="${product.img}" alt="${product.name}">
            <div>
              <div class="cart-item-top">
                <div>
                  <h3 class="cart-item-title">${product.name}</h3>
                  <p class="cart-item-sub">${product.category} · Size ${entry.size} · ${formatNaira(product.price)}</p>
                </div>
                <button type="button" class="remove-btn" data-remove="${idx}">Remove</button>
              </div>
              <div class="cart-item-bottom">
                <div class="qty-control">
                  <button type="button" aria-label="Decrease quantity" data-qty="${idx}" data-delta="-1">−</button>
                  <span>${entry.qty}</span>
                  <button type="button" aria-label="Increase quantity" data-qty="${idx}" data-delta="1">+</button>
                </div>
                <span class="cart-subtotal">${formatNaira(lineTotal)}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const grandTotal = subtotal + shipping;
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

    document.getElementById("cartSubtotal").textContent = formatNaira(subtotal);
    document.getElementById("cartShipping").textContent = shipping === 0 ? "Free" : formatNaira(shipping);
    document.getElementById("cartTotal").textContent = formatNaira(grandTotal);

    const meter = document.getElementById("shippingMeter");
    if (meter) {
      meter.innerHTML =
        remaining === 0
          ? `<strong>🎉 You've unlocked free delivery!</strong><div class="progress-track"><div class="progress-fill" style="width:100%"></div></div>`
          : `Add <strong>${formatNaira(remaining)}</strong> more for free delivery.<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;
    }

    cartContainer.querySelectorAll("[data-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.qty);
        const delta = Number(btn.dataset.delta);
        const updated = getCart();
        updated[idx].qty += delta;
        if (updated[idx].qty <= 0) updated.splice(idx, 1);
        saveCart(updated);
        render();
      });
    });

    cartContainer.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.remove);
        const updated = getCart();
        updated.splice(idx, 1);
        saveCart(updated);
        showToast("Item removed from bag");
        render();
      });
    });
  };

  document.getElementById("clearCartBtn")?.addEventListener("click", () => {
    saveCart([]);
    showToast("Bag cleared");
    render();
  });

  document.getElementById("checkoutBtn")?.addEventListener("click", () => {
    const ref = `BLZ-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const totalText = document.getElementById("cartTotal").textContent;
    const modal = document.getElementById("checkoutModal");
    if (modal) {
      document.getElementById("orderRef").textContent = ref;
      document.getElementById("orderTotalSummary").textContent = totalText;
      modal.classList.add("open");
    }
    saveCart([]);
    render();
  });

  document.getElementById("closeCheckoutModal")?.addEventListener("click", () => {
    document.getElementById("checkoutModal")?.classList.remove("open");
  });
  document.getElementById("checkoutModal")?.addEventListener("click", (e) => {
    if (e.target.id === "checkoutModal") e.target.classList.remove("open");
  });

  render();
}

/* ===== CONTACT FORM ===== */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("contactStatus");
  if (!form || !status) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.querySelector('input[type="text"]').value.trim();
    status.className = "form-status success";
    status.textContent = `Thanks, ${name || "friend"}! Your message has been received — we'll get back to you shortly.`;
    form.reset();
    showToast("Message sent successfully");
  });
}

/* ===== INIT ===== */
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadges();
  initMenu();
  initHeroSlideshow();
  initReadMore();
  initFeaturedSection();
  initStorePage();
  initCartPage();
  initContactForm();
});
