const elements = {
  productContainer: document.querySelector('#product-container'),
  cartBtn: document.querySelector('#cart-btn'),
  cartContainer: document.querySelector('.cart-items-container'),
  cartContent: document.querySelector('#cart-content'),
  totalPrice: document.querySelector('#total-price'),
  overlay: document.querySelector('.header-overlay'),
  reviewContainer: document.querySelector('#reviews-container'),
  reviewForm: document.querySelector('#add-review-form'),
  navbar: document.querySelector('.header .navbar'),
  menuBtn: document.querySelector('#menu-btn'),
  closeCartBtn: document.querySelector('#close-form'),
  checkoutBtn: document.querySelector('#checkout-btn'),
  searchInput: document.querySelector('#search-input'),
  filterBtns: document.querySelectorAll('.filter-buttons .btn'),
};

const state = {
  cart: JSON.parse(localStorage.getItem('bakery_cart')) || [],
  reviews: JSON.parse(localStorage.getItem('bakery_reviews')) || [
    { name: 'Lacy Deo', rating: 5, text: 'Die besten Croissants der Stadt!', date: '12.01.2026' },
    { name: 'Max Müller', rating: 4, text: 'Sehr leckerer Kuchen.', date: '14.01.2026' },
    { name: 'Sonia Schmidt', rating: 5, text: 'Die Berliner sind ein Traum! ', date: '15.01.2026' }
  ],
  currentSearch: '',
  currentCategory: 'all',
  productsToShow: 6,
  swiper: null
};

const products = [
  { id: 1, name: 'Baguette', price: 3.99, image: 'images/cart-1.png', category: 'Brot' },
  { id: 2, name: 'Weizenbrot', price: 2.95, image: 'images/cart-2.png', category: 'Brot' },
  { id: 3, name: 'Roggenbrot', price: 4.50, image: 'images/cart-3.png', category: 'Brot' },
  { id: 4, name: 'Käsekuchen', price: 9.00, image: 'images/cart-4.png', category: 'Kuchen' },
  { id: 5, name: 'Schokokuchen', price: 10.99, image: 'images/cart-5.png', category: 'Kuchen' },
  { id: 6, name: 'Nusskuchen', price: 10.50, image: 'images/cart-6.png', category: 'Kuchen' },
  { id: 7, name: 'Erdbeerekuchen', price: 11.99, image: 'images/cart-7.png', category: 'Kuchen' },
  { id: 8, name: 'Butter Croissant', price: 1.99, image: 'images/cart-8.png', category: 'Plunder' },
  { id: 9, name: 'Berliner', price: 1.50, image: 'images/cart-9.png', category: 'Plunder' },
  { id: 10, name: 'Nusshörnchen', price: 2.00, image: 'images/cart-10.jpg', category: 'Plunder' },
  { id: 11, name: 'Kirschplunder', price: 2.99, image: 'images/cart-11.jpg', category: 'Plunder' },
  { id: 12, name: 'Franz Brötchen', price: 2.50, image: 'images/cart-12.jpg', category: 'Plunder' },
];


const parsePrice = (priceStr) => parseFloat(priceStr.replace('$', ''));

const saveState = () => {
  localStorage.setItem('bakery_cart', JSON.stringify(state.cart));
  localStorage.setItem('bakery_reviews', JSON.stringify(state.reviews));
};

const showToast = (message) => {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
};

// Hauptfunktion
function renderProducts() {
  if (!elements.productContainer) return;
  elements.productContainer.innerHTML = '';

  const filtered = products.filter(p => {
    const matchesCategory = state.currentCategory === 'all' || p.category === state.currentCategory;
    const matchesSearch = p.name.toLowerCase().includes(state.currentSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const visibleProducts = filtered.slice(0, state.productsToShow);

  visibleProducts.forEach(product => {
    const productBox = document.createElement('div');
    productBox.className = 'box animate';
    productBox.innerHTML = `
            <div class="image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="content">
                <h3>${product.name}</h3>
                <div class="price">${product.price.toFixed(2)}€</div>
                <button class="btn" onclick="addById(${product.id})">In den Warenkorb</button>
            </div>`;
    elements.productContainer.appendChild(productBox);
  });

  renderLoadMoreButton(filtered.length);
}

function renderLoadMoreButton(totalFilteredItems) {
  const btnContainer = document.getElementById('load-more-container');
  if (!btnContainer) return;

  if (state.productsToShow < totalFilteredItems) {
    btnContainer.innerHTML = `
      <button class="btn" onclick="loadMore()">Mehr entdecken</button>
    `;
  } else {
    btnContainer.innerHTML = '';
  }
}

window.addById = (id) => {
  const product = products.find(p => p.id === id);
  if (product) {
    const cartProduct = { ...product, price: `$${product.price.toFixed(2)}` };
    addToCart(cartProduct);
  }
};

function loadMore() {
  state.productsToShow += 8;
  renderProducts();
}

function renderCart() {
  if (!elements.cartContent) return;

  elements.cartContent.innerHTML = '';
  let total = 0;
  let count = 0;

  state.cart.forEach((item, index) => {
    total += parsePrice(item.price) * item.quantity;
    count += item.quantity;

    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
            <span class="fas fa-times remove-btn"></span>
            <img src="${item.image}" alt="${item.name}">
            <div class="content">
                <h3>${item.name}</h3> 
                <div class="price">${item.price}</div>
                <div class="quantity-controls">
                    <button class="qty-minus">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-plus">+</button>
                </div>
            </div>`;

    cartItem.querySelector('.remove-btn').onclick = () => removeFromCart(index);
    cartItem.querySelector('.qty-minus').onclick = () => changeQty(index, -1);
    cartItem.querySelector('.qty-plus').onclick = () => changeQty(index, 1);

    elements.cartContent.appendChild(cartItem);
  });

  elements.totalPrice.innerText = `${total.toFixed(2)}€`;

  if (count > 0) {
    elements.cartBtn.setAttribute('data-count', count);
  } else {
    elements.cartBtn.removeAttribute('data-count');
  }
}

function renderReviews() {
  if (!elements.reviewContainer) return;
  elements.reviewContainer.innerHTML = '';

  state.reviews.forEach((rev, index) => {
    const stars = Array(5).fill().map((_, i) =>
      i < rev.rating ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>'
    ).join('');

    const avatarUrl = `https://i.pravatar.cc/150?u=${encodeURIComponent(rev.name)}`;

    const displayDate = rev.date ? rev.date : new Date().toLocaleDateString('de-DE');

    const swiperSlide = document.createElement('div');
    swiperSlide.className = 'swiper-slide';
    swiperSlide.innerHTML = `
            <div class="box">
                <button class="delete-review" data-index="${index}" title="Löschen">
                    <i class="fas fa-trash"></i>
                </button>
                <img src="${avatarUrl}" alt="${rev.name}" class="user">
                <h3>${rev.name}</h3>
                <div class="stars">${stars}</div>
                <p>"${rev.text}"</p>
                <span class="date">${displayDate}</span>
            </div>`;

    swiperSlide.querySelector('.delete-review').onclick = () => deleteReview(index);

    elements.reviewContainer.appendChild(swiperSlide);
  });

  initSwiper();
}

function deleteReview(index) {
  if (confirm("Möchtest du diese Bewertung wirklich löschen?")) {
    state.reviews.splice(index, 1);
    saveState();
    renderReviews();
    showToast("Bewertung wurde gelöscht.");
  }
}

function initSwiper() {
  if (state.swiper) state.swiper.destroy(true, true);

  state.swiper = new Swiper(".review-slider", {
    loop: true,
    spaceBetween: 20,
    autoplay: { delay: 5000, disableOnInteraction: false },
    pagination: { el: ".swiper-pagination", clickable: true },
    navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
    breakpoints: {
      0: { slidesPerView: 1 },
      768: { slidesPerView: 2 },
      1024: { slidesPerView: 3 },
    },
  });
}

// Warenkorb 

function addToCart(product) {
  const existing = state.cart.find(item => item.name === product.name);
  if (existing) {
    existing.quantity++;
  } else {
    state.cart.push({ ...product, quantity: 1 });
  }
  updateUI();
  showToast(`${product.name} hinzugefügt!`);
}

function removeFromCart(index) {
  state.cart.splice(index, 1);
  updateUI();
}

function changeQty(index, delta) {
  state.cart[index].quantity += delta;
  if (state.cart[index].quantity <= 0) {
    removeFromCart(index);
  } else {
    updateUI();
  }
}

// Aktualisieren
function updateUI() {
  renderCart();
  saveState();
}

/* EVENT LISTENERS */

// Suche
elements.searchInput?.addEventListener('input', (e) => {
  state.currentSearch = e.target.value;
  renderProducts();
});

// Filter Buttons
elements.filterBtns.forEach(btn => {
  btn.onclick = () => {
    elements.filterBtns.forEach(el => el.classList.remove('active'));
    btn.classList.add('active');
    state.currentCategory = btn.getAttribute('data-filter');
    renderProducts();
  };
});

// UI Toggles (Menü, Warenkorb öffnen/schließen)
elements.menuBtn.onclick = () => {
  elements.menuBtn.classList.toggle('fa-times');
  elements.navbar.classList.toggle('active');
};

const toggleCart = (isOpen) => {
  elements.cartContainer.classList.toggle('active', isOpen);
  elements.overlay.classList.toggle('active', isOpen);
};

elements.cartBtn.onclick = () => toggleCart(true);
elements.closeCartBtn.onclick = () => toggleCart(false);
elements.overlay.onclick = () => toggleCart(false);

// Checkout
elements.checkoutBtn.onclick = () => {
  if (state.cart.length > 0) {
    alert("Vielen Dank für deine Bestellung!");
    state.cart = [];
    updateUI();
    toggleCart(false);
  } else {
    alert("Dein Warenkorb ist leer.");
  }
};

// Review Formular 
if (elements.reviewForm) {
  elements.reviewForm.onsubmit = (e) => {
    e.preventDefault();

    const newReview = {
      name: document.querySelector('#rev-name').value,
      rating: parseInt(document.querySelector('#rev-rating').value),
      text: document.querySelector('#rev-text').value,
      date: new Date().toLocaleDateString('de-DE')
    };

    state.reviews.unshift(newReview);
    renderReviews();
    saveState();

    elements.reviewForm.reset();
    showToast("Danke für dein Feedback!");
  };
}

// statischen Promotion-Buttons im HTML
document.querySelectorAll('.static-promo-btn').forEach(btn => {
  btn.onclick = () => {
    const product = {
      name: btn.getAttribute('data-name'),
      price: btn.getAttribute('data-price'),
      image: btn.getAttribute('data-image'),
      quantity: 1
    };
    addToCart(product);
  };
});

renderProducts();
renderReviews();
renderCart();