const WHATSAPP_NUMBER = "923228739309";

const welcomePage = document.querySelector(".welcome-page");
const welcomeEnter = document.querySelector(".welcome-enter");

welcomeEnter.addEventListener("click", () => {
  welcomePage.classList.add("opened");
  setTimeout(() => welcomePage.remove(), 700);
});

const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active").classList.remove("active");
    button.classList.add("active");
    const category = button.dataset.filter;
    document.querySelectorAll(".product-card").forEach((card) => {
      card.classList.toggle("hidden", category !== "all" && !card.dataset.category.split(" ").includes(category));
    });
  });
});

document.querySelectorAll("[data-category-link]").forEach((link) => {
  link.addEventListener("click", () => {
    const category = link.dataset.categoryLink;
    const filter = document.querySelector(`[data-filter="${category}"]`);
    if (filter) filter.click();
  });
});

document.querySelectorAll(".wishlist").forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("active");
    button.textContent = button.classList.contains("active") ? "♥" : "♡";
  });
});

const bagCount = document.querySelector(".bag-count");
document.querySelectorAll(".product-image img").forEach((image) => {
  image.addEventListener("error", () => {
    if (image.dataset.fallback && !image.src.endsWith(image.dataset.fallback)) {
      image.src = image.dataset.fallback;
    }
  });
});

let cart = [];
const bagButton = document.querySelector(".bag-button");
const cartDrawer = document.querySelector(".cart-drawer");
const cartOverlay = document.querySelector(".cart-overlay");

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.setAttribute("aria-hidden", "true");
}

function formatPrice(price) {
  return `Rs. ${price.toLocaleString("en-PK")}`;
}

function renderCart() {
  const cartItems = document.querySelector(".cart-items");
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  bagCount.textContent = String(count);
  document.querySelector(".cart-header-count").textContent = `(${count})`;
  document.querySelector(".cart-total strong").textContent = formatPrice(total);

  if (!cart.length) {
    cartItems.innerHTML = '<div class="empty-cart"><div><strong>Your bag is empty</strong>Explore the collection and add a piece.</div></div>';
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => `
    <article class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <h3>${item.name}</h3>
        <p>Size: M</p>
        <div class="quantity">
          <button type="button" data-action="decrease" data-index="${index}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-index="${index}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div>
        <div class="cart-item-price">${formatPrice(item.price * item.quantity)}</div>
        <button class="remove-item" type="button" data-action="remove" data-index="${index}">Remove</button>
      </div>
    </article>
  `).join("");
}

document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.product;
    const existing = cart.find((item) => item.name === name);
    if (existing) existing.quantity += 1;
    else cart.push({ name, price: Number(button.dataset.price), image: button.dataset.image, quantity: 1 });
    renderCart();
    openCart();
    button.textContent = "Added";
    setTimeout(() => { button.textContent = "Add to cart"; }, 900);
  });
});

bagButton.addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.querySelector(".cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (button.dataset.action === "increase") cart[index].quantity += 1;
  if (button.dataset.action === "decrease") {
    cart[index].quantity -= 1;
    if (cart[index].quantity === 0) cart.splice(index, 1);
  }
  if (button.dataset.action === "remove") cart.splice(index, 1);
  renderCart();
});

const uploadToggle = document.querySelector(".upload-toggle");
const uploader = document.querySelector(".product-uploader");
const uploadImages = document.querySelector(".upload-images");
const uploadPreview = document.querySelector(".upload-preview");
let selectedImages = [];

uploadToggle.addEventListener("click", () => {
  const isOpen = uploader.hidden;
  uploader.hidden = !isOpen;
  uploadToggle.setAttribute("aria-expanded", String(isOpen));
  uploadToggle.querySelector("b").textContent = isOpen ? "−" : "＋";
});

uploadImages.addEventListener("change", () => {
  selectedImages = [];
  uploadPreview.innerHTML = "";
  Array.from(uploadImages.files).forEach((file) => {
    const reader = new FileReader();
    reader.onload = () => {
      selectedImages.push(reader.result);
      uploadPreview.insertAdjacentHTML("beforeend", `<img src="${reader.result}" alt="Uploaded clothing preview" />`);
    };
    reader.readAsDataURL(file);
  });
});

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function createUploadedCard(product) {
  const categoryLabel = product.category === "men" ? "Men" : product.category === "eid" ? "Eid Edit" : product.category === "best" ? "Bestseller" : "Women";
  return `
    <article class="product-card uploaded-card" data-category="${escapeHtml(product.category)}">
      <div class="product-image">
        <img src="${product.image}" alt="${escapeHtml(product.name)}" />
        <span class="product-tag">New</span>
        <button class="wishlist" type="button" aria-label="Add ${escapeHtml(product.name)} to wishlist">♡</button>
      </div>
      <div class="product-info">
        <div><h3>${escapeHtml(product.name)}</h3><p>${categoryLabel} collection</p></div>
        <strong>Rs. ${Number(product.price).toLocaleString("en-PK")}</strong>
      </div>
      <button class="order-button add-to-cart" type="button" data-product="${escapeHtml(product.name)}" data-price="${Number(product.price)}" data-image="${product.image}">Add to cart</button>
    </article>
  `;
}

function bindUploadedCard(button) {
  button.addEventListener("click", () => {
    const name = button.dataset.product;
    const existing = cart.find((item) => item.name === name);
    if (existing) existing.quantity += 1;
    else cart.push({ name, price: Number(button.dataset.price), image: button.dataset.image, quantity: 1 });
    renderCart();
    openCart();
  });
}

let uploadedProducts = [];
try {
  uploadedProducts = JSON.parse(localStorage.getItem("aurelUploadedProducts") || "[]");
} catch {
  uploadedProducts = [];
}
uploadedProducts.forEach((product) => {
  document.querySelector(".product-grid").insertAdjacentHTML("afterbegin", createUploadedCard(product));
});
document.querySelectorAll(".uploaded-card .add-to-cart").forEach(bindUploadedCard);

uploader.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector(".upload-name").value.trim();
  const price = Number(document.querySelector(".upload-price").value);
  const category = document.querySelector(".upload-category").value;
  if (!name || !price || !selectedImages.length) {
    alert("Please add at least one photo, product name and price.");
    return;
  }

  selectedImages.forEach((image) => {
    const product = { name, price, category, image };
    uploadedProducts.unshift(product);
  });

  try {
    localStorage.setItem("aurelUploadedProducts", JSON.stringify(uploadedProducts));
  } catch {
    alert("These photos are too large for browser storage. Please use smaller image sizes.");
    return;
  }

  uploader.reset();
  uploader.hidden = true;
  uploadToggle.setAttribute("aria-expanded", "false");
  uploadToggle.querySelector("b").textContent = "＋";
  uploadPreview.innerHTML = "";
  selectedImages = [];
  location.reload();
});

document.querySelector(".checkout-button").addEventListener("click", () => {
  if (!cart.length) {
    openCart();
    return;
  }
  const lines = cart.map((item) => `• ${item.name} — Qty: ${item.quantity} — ${formatPrice(item.price * item.quantity)} — Size: M`);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const message = `Assalam-o-Alaikum! I want to place an order:\n\n${lines.join("\n")}\n\n*Subtotal: ${formatPrice(total)}*\n\nPlease confirm delivery address and details.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

const searchOverlay = document.querySelector(".search-overlay");
document.querySelector(".search-button").addEventListener("click", () => {
  searchOverlay.classList.add("open");
  searchOverlay.setAttribute("aria-hidden", "false");
  document.querySelector("#search-input").focus();
});
document.querySelector(".search-close").addEventListener("click", () => {
  searchOverlay.classList.remove("open");
  searchOverlay.setAttribute("aria-hidden", "true");
});
document.querySelector(".search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  searchOverlay.classList.remove("open");
  document.querySelector("#shop").scrollIntoView();
});
