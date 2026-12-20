// ShopEase – E-Commerce website using the Fake Store API
// fetch() + async/await to load products, array methods (filter, map, sort, reduce, find)
// for search / filter / sort / cart, and LocalStorage to keep the cart.

const API_URL = "https://fakestoreapi.com/products";
const CART_KEY = "shopEaseCart";
const PAGE_SIZE = 8;

let allProducts = [];
let activeCategory = "all";
let visibleCount = PAGE_SIZE;
let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];

// ---------- DOM ----------
const grid = document.getElementById("productGrid");
const statusEl = document.getElementById("status");
const showingEl = document.getElementById("showing");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const categoriesEl = document.getElementById("categories");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const cartBtn = document.getElementById("cartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItemsEl = document.getElementById("cartItems");
const toast = document.getElementById("toast");

// ---------- Fetch products ----------
async function loadProducts() {
  statusEl.className = "status loading";
  statusEl.innerHTML = '<span class="spinner"></span>Loading products...';
  categoriesEl.innerHTML = "";
  showingEl.textContent = "";
  grid.innerHTML = "";

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("HTTP " + response.status);
    allProducts = await response.json();
    statusEl.className = "status";
    statusEl.innerHTML = "";
    renderCategories();
    renderProducts();
  } catch (error) {
    statusEl.className = "status error";
    statusEl.innerHTML = "Could not load products. Please check your internet connection. (" +
      error.message + ') <button id="retryBtn">Try Again</button>';
    document.getElementById("retryBtn").addEventListener("click", loadProducts);
  }
}

// ---------- Categories ----------
function toTitle(text) {
  // "men's clothing" -> "Men's Clothing"
  return text.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

function renderCategories() {
  // unique categories using map() + Set
  const categories = ["all", ...new Set(allProducts.map((p) => p.category))];
  categoriesEl.innerHTML = "";
  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.className = "category-btn" + (category === activeCategory ? " active" : "");
    btn.textContent = category === "all" ? "All" : toTitle(category);
    btn.addEventListener("click", () => {
      activeCategory = category;
      visibleCount = PAGE_SIZE;
      renderCategories();
      renderProducts();
    });
    categoriesEl.appendChild(btn);
  });
}

// ---------- Products ----------
function getFilteredProducts() {
  const query = searchInput.value.trim().toLowerCase();

  let list = allProducts.filter((p) =>
    (activeCategory === "all" || p.category === activeCategory) &&
    p.title.toLowerCase().includes(query)
  );

  // sort a copy so the original order ("Featured") is kept
  if (sortSelect.value === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (sortSelect.value === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  if (sortSelect.value === "name-asc") list = [...list].sort((a, b) => a.title.localeCompare(b.title));

  return list;
}

function renderProducts() {
  const list = getFilteredProducts();
  const visible = list.slice(0, visibleCount);

  grid.innerHTML = "";

  if (list.length === 0) {
    statusEl.className = "status empty";
    statusEl.textContent = "No products found. Try a different search or category.";
    showingEl.textContent = "";
    loadMoreBtn.classList.add("hidden");
    return;
  }

  statusEl.className = "status";
  statusEl.textContent = "";
  showingEl.textContent = "Showing " + visible.length + " of " + list.length + " products";

  visible.forEach((product) => {
    const inCart = cart.some((item) => item.id === product.id);
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="img-wrap"><img src="${product.image}" alt=""></div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <span class="product-title"></span>
        <span class="product-price">$${product.price.toFixed(2)}</span>
        <button class="add-btn ${inCart ? "added" : ""}">${inCart ? "Added ✓ (add more)" : "Add to Cart"}</button>
      </div>`;
    card.querySelector(".product-title").textContent = product.title;
    card.querySelector("img").alt = product.title;
    card.querySelector(".add-btn").addEventListener("click", () => addToCart(product));
    grid.appendChild(card);
  });

  loadMoreBtn.classList.toggle("hidden", visibleCount >= list.length);
}

// ---------- Cart ----------
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: product.id, title: product.title, price: product.price, image: product.image, quantity: 1 });
  }
  saveCart();
  updateCartUI();
  renderProducts();
  showToast("Added to cart: " + product.title);
}

function changeQuantity(id, change) {
  const item = cart.find((i) => i.id === id);
  item.quantity += change;
  if (item.quantity <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  saveCart();
  updateCartUI();
  renderProducts();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  updateCartUI();
  renderProducts();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
  renderProducts();
}

function updateCartUI() {
  // reduce() for the item count and the total price
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = "$" + total.toFixed(2);
  document.getElementById("drawerCount").textContent = count;
  document.getElementById("drawerTotal").textContent = "$" + total.toFixed(2);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    return;
  }

  cartItemsEl.innerHTML = "";
  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${item.image}" alt="">
      <div class="cart-item-info">
        <div class="cart-item-title"></div>
        <div class="cart-item-line">$${item.price.toFixed(2)} × ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}</div>
        <div class="qty">
          <button class="minus">-</button><span>${item.quantity}</span><button class="plus">+</button>
        </div>
      </div>
      <button class="remove-btn">Remove</button>`;
    row.querySelector(".cart-item-title").textContent = item.title;
    row.querySelector(".minus").addEventListener("click", () => changeQuantity(item.id, -1));
    row.querySelector(".plus").addEventListener("click", () => changeQuantity(item.id, 1));
    row.querySelector(".remove-btn").addEventListener("click", () => removeFromCart(item.id));
    cartItemsEl.appendChild(row);
  });
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.remove("hidden");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.add("hidden");
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}

// ---------- Events ----------
searchInput.addEventListener("input", () => { visibleCount = PAGE_SIZE; renderProducts(); });
sortSelect.addEventListener("change", renderProducts);
loadMoreBtn.addEventListener("click", () => { visibleCount += PAGE_SIZE; renderProducts(); });
cartBtn.addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.getElementById("clearCart").addEventListener("click", clearCart);

// ---------- Start ----------
updateCartUI();
loadProducts();
