/* =========================================================
   BLUNTZ — Storefront Script
   ========================================================= */

const PRODUCTS = [
  {
    id: 1,
    sku: "BZ-01",
    name: "Graffiti Crewneck — Black",
    category: "Crewnecks",
    price: 18500,
    img: "img%201.jpeg",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Black and oatmeal paneled fleece crewneck with screen-printed graphic artwork across the chest. Relaxed drop-shoulder cut, ribbed cuffs and hem."
  },
  {
    id: 2,
    sku: "BZ-02",
    name: "Graffiti Crewneck — Oatmeal",
    category: "Crewnecks",
    price: 18500,
    img: "img%202.jpeg",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Reverse oatmeal and black colorway of the graffiti crewneck. Brushed fleece interior with contrast side panels and heavy rib trim."
  },
  {
    id: 3,
    sku: "BZ-03",
    name: "Couture 417 Polo Sweat — Brown",
    category: "Polo Sweats",
    price: 22000,
    img: "img%203.jpeg",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Rust brown collared polo sweatshirt with contrast black chest band, two-button placket, and front-and-back Racing Club prints."
  },
  {
    id: 4,
    sku: "BZ-04",
    name: "Saint Raglan Crewneck — White",
    category: "Crewnecks",
    price: 19500,
    img: "img%204.jpeg",
    sizes: ["S", "M", "L", "XL"],
    description:
      "White body with heather-grey raglan sleeves and high-contrast gothic front and back prints. Boxy everyday fit."
  },
  {
    id: 5,
    sku: "BZ-05",
    name: "Couture 417 Polo Sweat — White",
    category: "Polo Sweats",
    price: 22000,
    img: "img%205.jpeg",
    sizes: ["S", "M", "L", "XL"],
    description:
      "White and black edition of the Couture 417 collared polo sweatshirt with contrast twill collar and oversized back graphic."
  }
];

const FREE_SHIPPING_THRESHOLD = 35000;
const FLAT_SHIPPING_FEE = 2500;
const CART_KEY = "bluntz_cart_v2";
const selectedSizes = {};

function formatNaira(amount) {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

/* ===== BAG STORAGE ===== */
function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw) return JSON.parse(raw);
    const legacy = JSON.parse(localStorage.getItem("cart") || "[]");
    if (Array.isArray(legacy) && legacy.length) {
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
  updateBagCount();
}

function updateBagCount() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = count;
  });
}

function addToCart(productId, size = "L") {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find((i) => i.id === productId && i.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, size, qty: 1 });
  }
  saveCart(cart);
  showNotice(`Added — ${product.name} (${size})`);
}

let noticeTimer;
function showNotice(text) {
  let el = document.getElementById("noticeBar");
  if (!el) {
    el = document.createElement("div");
    el.id = "noticeBar";
    el.className = "notice-bar";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* ===== MOBILE MENU ===== */
function initMenu() {
  const toggle = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileNav");
  if (!toggle || !drawer) return;

  toggle.addEventListener("click", () => {
    const open = drawer.classList.toggle("show");
    toggle.textContent = open ? "Close" : "Menu";
    toggle.setAttribute("aria-expanded", String(open));
  });
}

/* ===== HERO PHOTO SWITCHER ===== */
function initHeroLookbook() {
  const frame = document.getElementById("heroPhotoFrame");
  if (!frame) return;

  const featured = [PRODUCTS[0], PRODUCTS[2], PRODUCTS[4], PRODUCTS[3]];
  frame.innerHTML = featured
    .map((p, i) => `<img src="${p.img}" alt="${p.name}" class="${i === 0 ? "active" : ""}">`)
    .join("");

  const imgs = frame.querySelectorAll("img");
  const caption = document.getElementById("heroCaption");
  const counter = document.getElementById("heroCounter");
  let idx = 0;

  function renderSlide(nextIdx) {
    idx = (nextIdx + featured.length) % featured.length;
    imgs.forEach((img, i) => img.classList.toggle("active", i === idx));
    if (caption) caption.textContent = `${featured[idx].sku} — ${featured[idx].name}`;
    if (counter) counter.textContent = `0${idx + 1} / 0${featured.length}`;
  }

  document.getElementById("heroPrev")?.addEventListener("click", () => renderSlide(idx - 1));
  document.getElementById("heroNext")?.addEventListener("click", () => renderSlide(idx + 1));

  renderSlide(0);
  setInterval(() => renderSlide(idx + 1), 5000);
}

/* ===== ABOUT READ MORE ===== */
function initReadMore() {
  const btn = document.getElementById("readBtn");
  const more = document.getElementById("moreText");
  if (!btn || !more) return;

  btn.addEventListener("click", () => {
    const open = more.classList.toggle("open");
    btn.textContent = open ? "Read less" : "Read more";
  });
}

/* ===== PRODUCT CARDS ===== */
function renderProducts(container, list) {
  if (!container) return;

  if (!list.length) {
    container.innerHTML = `
      <div class="empty-bag" style="grid-column: 1 / -1;">
        <h3>No matching pieces</h3>
        <p>Clear your search or switch categories.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = list
    .map((p) => {
      const size = selectedSizes[p.id] || "L";
      return `
        <article class="product-card">
          <div class="product-media" data-qv="${p.id}">
            <img src="${p.img}" alt="${p.name}" loading="lazy">
            <span class="product-sku">${p.sku}</span>
            <span class="quick-add-strip">Quick View</span>
          </div>
          <div class="product-row">
            <h3 class="product-title" data-qv="${p.id}">${p.name}</h3>
            <span class="product-price">${formatNaira(p.price)}</span>
          </div>
          <div class="product-sub">${p.category}</div>
          <div class="product-controls">
            <div class="size-group" role="group" aria-label="Size for ${p.name}">
              ${p.sizes
                .map(
                  (sz) =>
                    `<button type="button" class="size-btn${sz === size ? " active" : ""}" data-sz-for="${p.id}" data-sz="${sz}">${sz}</button>`
                )
                .join("")}
            </div>
            <button type="button" class="btn btn-solid btn-sm" data-add="${p.id}">Add to bag</button>
          </div>
        </article>
      `;
    })
    .join("");

  container.querySelectorAll("[data-sz-for]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.szFor);
      selectedSizes[id] = btn.dataset.sz;
      btn.closest(".size-group").querySelectorAll(".size-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  container.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.add);
      addToCart(id, selectedSizes[id] || "L");
    });
  });

  container.querySelectorAll("[data-qv]").forEach((el) => {
    el.addEventListener("click", () => openQuickView(Number(el.dataset.qv)));
  });
}

/* ===== LOOKBOOK STRIP (HOME) ===== */
function initLookbookStrip() {
  const el = document.getElementById("lookbookStrip");
  if (!el) return;

  el.innerHTML = PRODUCTS.map(
    (p, i) => `
      <div class="lookbook-tile" data-qv="${p.id}">
        <div class="frame"><img src="${p.img}" alt="${p.name}" loading="lazy"></div>
        <span><span>0${i + 1}</span><span>${formatNaira(p.price)}</span></span>
      </div>
    `
  ).join("");

  el.querySelectorAll("[data-qv]").forEach((tile) => {
    tile.addEventListener("click", () => openQuickView(Number(tile.dataset.qv)));
  });
}

/* ===== QUICK VIEW ===== */
function getQuickViewModal() {
  let backdrop = document.getElementById("qvModal");
  if (backdrop) return backdrop;

  backdrop = document.createElement("div");
  backdrop.id = "qvModal";
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="qvTitle">
      <button type="button" class="modal-close" aria-label="Close">&times;</button>
      <div class="qv-grid">
        <div class="qv-img"><img id="qvImg" src="" alt=""></div>
        <div class="qv-body">
          <div class="kicker" id="qvSku"></div>
          <h2 id="qvTitle"></h2>
          <div class="mono" id="qvPrice" style="font-size: 16px;"></div>
          <p class="qv-desc" id="qvDesc"></p>
          <div class="size-group" id="qvSizes" style="width: fit-content;"></div>
          <button type="button" class="btn btn-solid btn-full" id="qvAdd">Add to bag</button>
          <a href="cart.html" class="btn btn-line btn-full">View bag</a>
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

  const modal = getQuickViewModal();
  const active = selectedSizes[product.id] || "L";
  modal.querySelector("#qvImg").src = product.img;
  modal.querySelector("#qvImg").alt = product.name;
  modal.querySelector("#qvSku").textContent = `${product.sku} · ${product.category}`;
  modal.querySelector("#qvTitle").textContent = product.name;
  modal.querySelector("#qvPrice").textContent = formatNaira(product.price);
  modal.querySelector("#qvDesc").textContent = product.description;

  const sizesEl = modal.querySelector("#qvSizes");
  sizesEl.innerHTML = product.sizes
    .map(
      (sz) => `<button type="button" class="size-btn${sz === active ? " active" : ""}" style="width:42px;height:40px;" data-qv-sz="${sz}">${sz}</button>`
    )
    .join("");
  sizesEl.querySelectorAll("[data-qv-sz]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSizes[product.id] = btn.dataset.qvSz;
      sizesEl.querySelectorAll(".size-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  modal.querySelector("#qvAdd").onclick = () => {
    addToCart(product.id, selectedSizes[product.id] || "L");
    modal.classList.remove("open");
  };

  modal.classList.add("open");
}

/* ===== HOME FEATURED ===== */
function initHomeCollection() {
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;

  let cat = "All";
  const render = () => {
    const list = cat === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat);
    renderProducts(grid, list);
  };

  document.querySelectorAll("[data-home-filter]").forEach((tab) => {
    tab.addEventListener("click", () => {
      cat = tab.dataset.homeFilter;
      document.querySelectorAll("[data-home-filter]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      render();
    });
  });

  render();
}

/* ===== SHOP PAGE ===== */
function initShopPage() {
  const grid = document.getElementById("products");
  if (!grid) return;

  const search = document.getElementById("storeSearch");
  const sort = document.getElementById("storeSort");
  let cat = "All";

  const render = () => {
    const q = (search?.value || "").trim().toLowerCase();
    const s = sort?.value || "featured";
    let list = PRODUCTS.filter((p) => {
      const okCat = cat === "All" || p.category === cat;
      const okQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return okCat && okQ;
    });
    if (s === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (s === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    renderProducts(grid, list);
  };

  document.querySelectorAll("[data-store-filter]").forEach((tab) => {
    tab.addEventListener("click", () => {
      cat = tab.dataset.storeFilter;
      document.querySelectorAll("[data-store-filter]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      render();
    });
  });

  search?.addEventListener("input", render);
  sort?.addEventListener("change", render);
  render();
}

/* ===== CART PAGE ===== */
function initCartPage() {
  const listEl = document.getElementById("cartItems");
  const sumBox = document.getElementById("cartSummary");
  if (!listEl) return;

  const render = () => {
    const cart = getCart();
    if (!cart.length) {
      listEl.innerHTML = `
        <div class="empty-bag">
          <h3>Your bag is empty.</h3>
          <p>Nothing added yet. Browse the current drop to pick your pieces.</p>
          <a href="shopping.html" class="btn btn-solid">Shop now</a>
        </div>
      `;
      if (sumBox) sumBox.style.display = "none";
      return;
    }

    if (sumBox) sumBox.style.display = "block";
    let subtotal = 0;

    listEl.innerHTML = cart
      .map((entry, idx) => {
        const p = PRODUCTS.find((item) => item.id === entry.id);
        if (!p) return "";
        const line = p.price * entry.qty;
        subtotal += line;
        return `
          <article class="cart-row">
            <img src="${p.img}" alt="${p.name}">
            <div>
              <div class="cart-row-head">
                <div>
                  <h3 class="cart-row-title">${p.name}</h3>
                  <div class="cart-row-meta">${p.sku} · Size ${entry.size} · ${formatNaira(p.price)}</div>
                </div>
                <button type="button" class="plain-btn" data-remove="${idx}">Remove</button>
              </div>
              <div class="cart-row-foot">
                <div class="qty-box">
                  <button type="button" aria-label="Decrease" data-qty="${idx}" data-delta="-1">−</button>
                  <span>${entry.qty}</span>
                  <button type="button" aria-label="Increase" data-qty="${idx}" data-delta="1">+</button>
                </div>
                <span class="cart-line-price">${formatNaira(line)}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const total = subtotal + shipping;
    const left = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

    document.getElementById("cartSubtotal").textContent = formatNaira(subtotal);
    document.getElementById("cartShipping").textContent = shipping === 0 ? "Free" : formatNaira(shipping);
    document.getElementById("cartTotal").textContent = formatNaira(total);

    const note = document.getElementById("shipNote");
    if (note) {
      note.textContent =
        left === 0
          ? "Free delivery applied to this order."
          : `${formatNaira(left)} away from free delivery.`;
    }

    listEl.querySelectorAll("[data-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.qty);
        const delta = Number(btn.dataset.delta);
        const next = getCart();
        next[idx].qty += delta;
        if (next[idx].qty <= 0) next.splice(idx, 1);
        saveCart(next);
        render();
      });
    });

    listEl.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.remove);
        const next = getCart();
        next.splice(idx, 1);
        saveCart(next);
        showNotice("Removed from bag");
        render();
      });
    });
  };

  document.getElementById("clearCartBtn")?.addEventListener("click", () => {
    saveCart([]);
    showNotice("Bag cleared");
    render();
  });

  document.getElementById("checkoutBtn")?.addEventListener("click", () => {
    const ref = `BLZ-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const totalStr = document.getElementById("cartTotal").textContent;
    const modal = document.getElementById("checkoutModal");
    if (modal) {
      document.getElementById("orderRef").textContent = ref;
      document.getElementById("orderTotalSummary").textContent = totalStr;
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
    status.textContent = `Message received${name ? `, ${name}` : ""}. We will reply by email.`;
    status.classList.add("show");
    form.reset();
    showNotice("Message sent");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateBagCount();
  initMenu();
  initHeroLookbook();
  initReadMore();
  initLookbookStrip();
  initHomeCollection();
  initShopPage();
  initCartPage();
  initContactForm();
});
