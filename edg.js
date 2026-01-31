/* ============================================
   بقالتي - سكربت الموقع (حوالي 1000 سطر)
   ============================================ */

// ——— إعدادات (غيّرها حسب احتياجك) ———
const CONFIG = {
  WHATSAPP_NUMBER: '966501234567',
  PAYMENT_LINK: 'https://www.paypal.com/sa/home',
  STORAGE_CART: 'baqalati_cart',
  FREE_SHIPPING_MIN: 100,
  CURRENCY: 'ر.س'
};

// ——— أكواد الخصم (اختياري) ———
const COUPONS = {
  WELCOME10: { type: 'percent', value: 10 },
  SAVE20: { type: 'fixed', value: 20 },
  FIRST5: { type: 'percent', value: 5 }
};

// ——— 20 منتج بقالة مع الفئات ———
const PRODUCTS = [
  { id: 1, name: 'أرز بسمتي', price: 18, emoji: '🍚', category: 'مؤن' },
  { id: 2, name: 'زيت نباتي', price: 22, emoji: '🫒', category: 'مؤن' },
  { id: 3, name: 'سكر', price: 12, emoji: '🧂', category: 'مؤن' },
  { id: 4, name: 'شاي أحمر', price: 15, emoji: '🫖', category: 'مؤن' },
  { id: 5, name: 'حليب طازج', price: 8, emoji: '🥛', category: 'ألبان' },
  { id: 6, name: 'بيض (30 حبة)', price: 25, emoji: '🥚', category: 'ألبان' },
  { id: 7, name: 'خبز عربي', price: 4, emoji: '🫓', category: 'مؤن' },
  { id: 8, name: 'جبنة بيضاء', price: 14, emoji: '🧀', category: 'ألبان' },
  { id: 9, name: 'لبن', price: 5, emoji: '🥛', category: 'ألبان' },
  { id: 10, name: 'معجون طماطم', price: 6, emoji: '🫙', category: 'معلبات' },
  { id: 11, name: 'فول مدشوش', price: 10, emoji: '🫘', category: 'حبوب' },
  { id: 12, name: 'عدس', price: 9, emoji: '🫘', category: 'حبوب' },
  { id: 13, name: 'معكرونة', price: 7, emoji: '🍝', category: 'معلبات' },
  { id: 14, name: 'دقيق', price: 11, emoji: '🌾', category: 'مؤن' },
  { id: 15, name: 'عسل', price: 35, emoji: '🍯', category: 'مكسرات وحلويات' },
  { id: 16, name: 'زيتون', price: 20, emoji: '🫒', category: 'معلبات' },
  { id: 17, name: 'مربى', price: 16, emoji: '🫙', category: 'مكسرات وحلويات' },
  { id: 18, name: 'تمر', price: 28, emoji: '🌴', category: 'مكسرات وحلويات' },
  { id: 19, name: 'مكسرات', price: 40, emoji: '🥜', category: 'مكسرات وحلويات' },
  { id: 20, name: 'مناديل', price: 10, emoji: '🧻', category: 'منظفات' }
];

// ——— حالة التطبيق ———
let cart = [];
let appliedCoupon = null;
let searchQuery = '';
let categoryFilter = '';
let sortBy = 'default';

// ——— عناصر DOM ———
const elements = {
  productsGrid: document.getElementById('products-grid'),
  cartCount: document.getElementById('cart-count'),
  cartCountMobile: document.getElementById('cart-count-mobile'),
  cartPage: document.getElementById('cart-page'),
  productsPage: document.getElementById('products-page'),
  homePage: document.getElementById('home-page'),
  aboutPage: document.getElementById('about-page'),
  contactPage: document.getElementById('contact-page'),
  faqPage: document.getElementById('faq-page'),
  cartEmpty: document.getElementById('cart-empty'),
  cartContent: document.getElementById('cart-content'),
  cartItems: document.getElementById('cart-items'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  cartDiscount: document.getElementById('cart-discount'),
  cartTotal: document.getElementById('cart-total'),
  discountRow: document.getElementById('discount-row'),
  noProductsMsg: document.getElementById('no-products-msg'),
  btnWhatsapp: document.getElementById('btn-whatsapp'),
  btnPaymentLink: document.getElementById('btn-payment-link'),
  paymentRadios: document.querySelectorAll('input[name="payment"]'),
  productSearch: document.getElementById('product-search'),
  productSearchPage: document.getElementById('product-search-page'),
  searchBtn: document.getElementById('search-btn'),
  searchBtnPage: document.getElementById('search-btn-page'),
  categoryFilter: document.getElementById('category-filter'),
  sortFilter: document.getElementById('sort-filter'),
  couponInput: document.getElementById('coupon-input'),
  applyCoupon: document.getElementById('apply-coupon'),
  customerName: document.getElementById('customer-name'),
  customerPhone: document.getElementById('customer-phone'),
  customerAddress: document.getElementById('customer-address'),
  customerNotes: document.getElementById('customer-notes'),
  toastContainer: document.getElementById('toast-container'),
  backToTop: document.getElementById('back-to-top'),
  mobileMenuBtn: document.getElementById('mobile-menu-btn'),
  mobileNav: document.getElementById('mobile-nav'),
  productModalOverlay: document.getElementById('product-modal-overlay'),
  productModalBody: document.getElementById('product-modal-body'),
  modalClose: document.getElementById('modal-close'),
  contactForm: document.getElementById('contact-form'),
  newsletterForm: document.getElementById('newsletter-form'),
  footerYear: document.getElementById('footer-year'),
  contactWhatsappLink: document.getElementById('contact-whatsapp-link'),
  footerWhatsapp: document.getElementById('footer-whatsapp')
};

// ——— تخزين السلة في localStorage ———
function loadCart() {
  try {
    const saved = localStorage.getItem(CONFIG.STORAGE_CART);
    if (saved) {
      const parsed = JSON.parse(saved);
      cart = (parsed || []).map(item => {
        const product = PRODUCTS.find(p => p.id === item.productId);
        return product ? { product, qty: item.qty } : null;
      }).filter(Boolean);
    }
  } catch (e) {
    console.warn('Failed to load cart', e);
  }
}

function saveCart() {
  try {
    const toSave = cart.map(item => ({
      productId: item.product.id,
      qty: item.qty
    }));
    localStorage.setItem(CONFIG.STORAGE_CART, JSON.stringify(toSave));
  } catch (e) {
    console.warn('Failed to save cart', e);
  }
}

// ——— إشعارات (توست) ———
function showToast(message, type = 'success') {
  if (!elements.toastContainer) return;
  const id = 'toast-' + Date.now();
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.setAttribute('id', id);
  el.textContent = message;
  elements.toastContainer.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 4000);
}

// ——— دوال السلة ———
function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartSubtotal() {
  return cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
}

function getCartDiscountAmount() {
  if (!appliedCoupon) return 0;
  const subtotal = getCartSubtotal();
  const c = COUPONS[appliedCoupon];
  if (!c) return 0;
  if (c.type === 'percent') return Math.round(subtotal * c.value / 100);
  return Math.min(c.value, subtotal);
}

function getCartTotal() {
  return getCartSubtotal() - getCartDiscountAmount();
}

function findInCart(productId) {
  return cart.find(item => item.product.id === productId);
}

function addToCart(product, qty = 1) {
  const existing = findInCart(product.id);
  if (existing) existing.qty += qty;
  else cart.push({ product, qty: 1 });
  renderCartBadge();
  saveCart();
  showToast('تمت إضافة ' + product.name + ' للسلة');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.product.id !== productId);
  renderCart();
  renderCartBadge();
  saveCart();
  showToast('تم حذف المنتج من السلة', 'warning');
}

function updateQty(productId, delta) {
  const item = findInCart(productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(productId);
  else {
    renderCart();
    renderCartBadge();
    saveCart();
  }
}

function renderCartBadge() {
  const count = getCartCount();
  if (elements.cartCount) elements.cartCount.textContent = count;
  if (elements.cartCountMobile) elements.cartCountMobile.textContent = count;
}

// ——— تصفية وترتيب المنتجات ———
function getFilteredProducts() {
  let list = [...PRODUCTS];
  if (searchQuery) {
    const q = searchQuery.trim().toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.category && p.category.toLowerCase().includes(q))
    );
  }
  if (categoryFilter) {
    list = list.filter(p => p.category === categoryFilter);
  }
  if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  return list;
}

// ——— عرض المنتجات ———
function renderProducts() {
  const list = getFilteredProducts();
  if (!elements.productsGrid) return;
  if (list.length === 0) {
    elements.productsGrid.innerHTML = '';
    if (elements.noProductsMsg) elements.noProductsMsg.classList.remove('hidden');
    return;
  }
  if (elements.noProductsMsg) elements.noProductsMsg.classList.add('hidden');
  elements.productsGrid.innerHTML = list.map(p => `
    <article class="product-card" data-id="${p.id}">
      <span class="product-emoji">${p.emoji}</span>
      <h3 class="product-name">${p.name}</h3>
      <p class="product-price">${p.price} ${CONFIG.CURRENCY}</p>
      <button type="button" class="btn-add" data-id="${p.id}">أضف للسلة</button>
    </article>
  `).join('');

  elements.productsGrid.querySelectorAll('.btn-add').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id, 10);
      const product = PRODUCTS.find(p => p.id === id);
      if (product) addToCart(product);
    });
  });

  elements.productsGrid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.classList.contains('btn-add')) return;
      const id = parseInt(card.dataset.id, 10);
      const product = PRODUCTS.find(p => p.id === id);
      if (product) openProductModal(product);
    });
  });
}

// ——— مودال المنتج ———
function openProductModal(product) {
  if (!elements.productModalOverlay || !elements.productModalBody) return;
  elements.productModalBody.innerHTML = `
    <div class="modal-product-emoji">${product.emoji}</div>
    <h2 id="modal-title" class="modal-product-name">${product.name}</h2>
    <p class="modal-product-price">${product.price} ${CONFIG.CURRENCY}</p>
    <p class="modal-product-category">${product.category || '-'}</p>
    <button type="button" class="btn btn-primary btn-add-modal" data-id="${product.id}">أضف للسلة</button>
  `;
  elements.productModalOverlay.classList.remove('hidden');
  const addBtn = elements.productModalBody.querySelector('.btn-add-modal');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      addToCart(product);
      closeProductModal();
    });
  }
}

function closeProductModal() {
  if (elements.productModalOverlay) elements.productModalOverlay.classList.add('hidden');
}

if (elements.modalClose) {
  elements.modalClose.addEventListener('click', closeProductModal);
}
if (elements.productModalOverlay) {
  elements.productModalOverlay.addEventListener('click', (e) => {
    if (e.target === elements.productModalOverlay) closeProductModal();
  });
}

// ——— عرض السلة ———
function renderCart() {
  if (cart.length === 0) {
    if (elements.cartEmpty) elements.cartEmpty.classList.remove('hidden');
    if (elements.cartContent) elements.cartContent.classList.add('hidden');
    return;
  }
  if (elements.cartEmpty) elements.cartEmpty.classList.add('hidden');
  if (elements.cartContent) elements.cartContent.classList.remove('hidden');

  const subtotal = getCartSubtotal();
  const discount = getCartDiscountAmount();
  const total = getCartTotal();

  if (elements.cartItems) {
    elements.cartItems.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.product.id}">
        <span class="cart-item-name">${item.product.emoji} ${item.product.name}</span>
        <div class="cart-item-qty">
          <button type="button" class="qty-minus" data-id="${item.product.id}">−</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-plus" data-id="${item.product.id}">+</button>
        </div>
        <span class="cart-item-price">${item.product.price * item.qty} ${CONFIG.CURRENCY}</span>
        <button type="button" class="cart-item-remove" data-id="${item.product.id}">حذف</button>
      </div>
    `).join('');

    elements.cartItems.querySelectorAll('.qty-minus').forEach(btn => {
      btn.addEventListener('click', () => updateQty(parseInt(btn.dataset.id, 10), -1));
    });
    elements.cartItems.querySelectorAll('.qty-plus').forEach(btn => {
      btn.addEventListener('click', () => updateQty(parseInt(btn.dataset.id, 10), 1));
    });
    elements.cartItems.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id, 10)));
    });
  }

  if (elements.cartSubtotal) elements.cartSubtotal.textContent = subtotal + ' ' + CONFIG.CURRENCY;
  if (elements.cartTotal) elements.cartTotal.textContent = total + ' ' + CONFIG.CURRENCY;
  if (elements.discountRow) {
    if (discount > 0) {
      elements.discountRow.classList.remove('hidden');
      if (elements.cartDiscount) elements.cartDiscount.textContent = '-' + discount + ' ' + CONFIG.CURRENCY;
    } else {
      elements.discountRow.classList.add('hidden');
    }
  }
}

// ——— كود الخصم ———
function applyCoupon() {
  const code = (elements.couponInput && elements.couponInput.value.trim().toUpperCase()) || '';
  if (!code) {
    showToast('أدخل كود الخصم', 'warning');
    return;
  }
  if (COUPONS[code]) {
    appliedCoupon = code;
    renderCart();
    showToast('تم تطبيق الخصم: ' + code);
  } else {
    appliedCoupon = null;
    renderCart();
    showToast('كود خصم غير صالح', 'error');
  }
}

if (elements.applyCoupon) {
  elements.applyCoupon.addEventListener('click', applyCoupon);
}

// ——— بناء رسالة الطلب للواتساب ———
function buildOrderMessage() {
  const name = (elements.customerName && elements.customerName.value.trim()) || '';
  const phone = (elements.customerPhone && elements.customerPhone.value.trim()) || '';
  const address = (elements.customerAddress && elements.customerAddress.value.trim()) || '';
  const notes = (elements.customerNotes && elements.customerNotes.value.trim()) || '';
  const payment = document.querySelector('input[name="payment"]:checked');
  const paymentValue = payment ? payment.value : 'whatsapp';

  let lines = [
    '🛒 *طلب جديد - بقالتي*',
    '',
    '— *العميل* —',
    'الاسم: ' + name,
    'الجوال: ' + phone,
    'العنوان: ' + address,
    '',
    '— *الطلب* —'
  ];

  cart.forEach(item => {
    lines.push(item.product.name + ' x ' + item.qty + ' = ' + (item.product.price * item.qty) + ' ' + CONFIG.CURRENCY);
  });

  const discount = getCartDiscountAmount();
  if (discount > 0) {
    lines.push('');
    lines.push('الخصم: -' + discount + ' ' + CONFIG.CURRENCY);
  }
  lines.push('');
  lines.push('*الإجمالي: ' + getCartTotal() + ' ' + CONFIG.CURRENCY + '*');
  if (notes) {
    lines.push('');
    lines.push('ملاحظات: ' + notes);
  }
  lines.push('');
  lines.push('— *طريقة الدفع* —');
  if (paymentValue === 'whatsapp') lines.push('إرسال الطلب على واتساب');
  else if (paymentValue === 'payment-link') lines.push('الدفع أونلاين');
  else lines.push('الدفع عند الاستلام');

  return lines.join('\n');
}

// ——— التحقق من النموذج ———
function validateOrderForm() {
  const name = (elements.customerName && elements.customerName.value.trim()) || '';
  const phone = (elements.customerPhone && elements.customerPhone.value.trim()) || '';
  const address = (elements.customerAddress && elements.customerAddress.value.trim()) || '';
  let valid = true;
  const setError = (el, errEl, msg) => {
    if (el) el.classList.add('error');
    if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; }
    valid = false;
  };
  const clearError = (el, errEl) => {
    if (el) el.classList.remove('error');
    if (errEl) { errEl.textContent = ''; errEl.style.display = 'none'; }
  };
  clearError(elements.customerName, document.getElementById('error-name'));
  clearError(elements.customerPhone, document.getElementById('error-phone'));
  clearError(elements.customerAddress, document.getElementById('error-address'));
  if (!name) setError(elements.customerName, document.getElementById('error-name'), 'الاسم مطلوب');
  if (!phone) setError(elements.customerPhone, document.getElementById('error-phone'), 'رقم الجوال مطلوب');
  if (!address) setError(elements.customerAddress, document.getElementById('error-address'), 'العنوان مطلوب');
  return valid;
}

// ——— فتح واتساب ———
function openWhatsApp() {
  if (cart.length === 0) {
    showToast('السلة فارغة. أضف منتجات أولاً.', 'error');
    return;
  }
  if (!validateOrderForm()) {
    showToast('يرجى تعبئة جميع حقول التوصيل', 'error');
    return;
  }
  const phone = (elements.customerPhone && elements.customerPhone.value.trim()) || '';
  if (phone && phone.replace(/\D/g, '').length < 9) {
    showToast('أدخل رقم جوال صحيح (مثال: 05xxxxxxxx)', 'error');
    return;
  }
  const text = encodeURIComponent(buildOrderMessage());
  const url = 'https://wa.me/' + CONFIG.WHATSAPP_NUMBER + '?text=' + text;
  window.open(url, '_blank');
  showToast('تم فتح واتساب. أرسل الرسالة لإكمال الطلب.');
}

// ——— الذهاب لموقع الدفع ———
function goToPaymentSite() {
  if (cart.length === 0) {
    showToast('السلة فارغة.', 'error');
    return;
  }
  window.location.href = CONFIG.PAYMENT_LINK;
}

// ——— تحديث أزرار الدفع ———
function updatePaymentButtons() {
  const payment = document.querySelector('input[name="payment"]:checked');
  const value = payment ? payment.value : 'whatsapp';
  if (elements.btnWhatsapp && elements.btnPaymentLink) {
    if (value === 'payment-link') {
      elements.btnWhatsapp.classList.add('hidden');
      elements.btnPaymentLink.classList.remove('hidden');
    } else {
      elements.btnWhatsapp.classList.remove('hidden');
      elements.btnPaymentLink.classList.add('hidden');
    }
  }
}

elements.paymentRadios.forEach(radio => {
  radio.addEventListener('change', updatePaymentButtons);
});

// ——— التنقل بين الصفحات ———
const PAGES = ['home', 'products', 'cart', 'about', 'contact', 'faq'];

function showPage(pageId) {
  PAGES.forEach(p => {
    const pageEl = document.getElementById(p + '-page');
    const btn = document.querySelector('.nav-btn[data-page="' + p + '"]');
    const btnMobile = document.querySelector('#mobile-nav .nav-btn[data-page="' + p + '"]');
    if (pageEl) pageEl.classList.toggle('active', p === pageId);
    if (btn) btn.classList.toggle('active', p === pageId);
    if (btnMobile) btnMobile.classList.toggle('active', p === pageId);
  });
  if (pageId === 'cart') renderCart();
  if (pageId === 'products') renderProducts();
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const page = btn.dataset.page;
    if (page) showPage(page);
    if (elements.mobileNav && elements.mobileNav.classList.contains('active')) {
      elements.mobileNav.classList.remove('active');
    }
  });
});

document.querySelectorAll('[data-goto]').forEach(el => {
  el.addEventListener('click', (e) => {
    const goto = el.dataset.goto;
    if (goto && PAGES.includes(goto)) {
      e.preventDefault();
      showPage(goto);
    }
  });
});

// ——— البحث (مع debounce) ———
function debounce(fn, ms) {
  let t;
  return function (...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), ms);
  };
}

function doSearch() {
  if (elements.productSearch) searchQuery = elements.productSearch.value.trim();
  if (elements.productSearchPage) searchQuery = elements.productSearchPage.value.trim();
  renderProducts();
}

const debouncedSearch = debounce(doSearch, 300);

if (elements.productSearch) {
  elements.productSearch.addEventListener('input', debouncedSearch);
  elements.productSearch.addEventListener('keyup', (e) => { if (e.key === 'Enter') doSearch(); });
}
if (elements.productSearchPage) {
  elements.productSearchPage.addEventListener('input', debouncedSearch);
  elements.productSearchPage.addEventListener('keyup', (e) => { if (e.key === 'Enter') doSearch(); });
}
if (elements.searchBtn) elements.searchBtn.addEventListener('click', doSearch);
if (elements.searchBtnPage) elements.searchBtnPage.addEventListener('click', doSearch);

// ——— الفئة والترتيب ———
if (elements.categoryFilter) {
  elements.categoryFilter.addEventListener('change', () => {
    categoryFilter = elements.categoryFilter.value;
    renderProducts();
  });
}
if (elements.sortFilter) {
  elements.sortFilter.addEventListener('change', () => {
    sortBy = elements.sortFilter.value;
    renderProducts();
  });
}

// ——— الرئيسية: الفئات والعروض ———
const CATEGORIES_LIST = [
  { name: 'مؤن', emoji: '🍚' },
  { name: 'ألبان', emoji: '🥛' },
  { name: 'معلبات', emoji: '🫙' },
  { name: 'حبوب', emoji: '🫘' },
  { name: 'مكسرات وحلويات', emoji: '🍯' },
  { name: 'منظفات', emoji: '🧻' }
];

function renderHomeCategories() {
  const el = document.getElementById('home-categories');
  if (!el) return;
  el.innerHTML = CATEGORIES_LIST.map(c => `
    <div class="category-card" data-category="${c.name}">
      <span class="emoji">${c.emoji}</span>
      <span>${c.name}</span>
    </div>
  `).join('');
  el.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      categoryFilter = card.dataset.category;
      if (elements.categoryFilter) elements.categoryFilter.value = categoryFilter;
      showPage('products');
      renderProducts();
    });
  });
}

function renderOffers() {
  const el = document.getElementById('offers-slider');
  if (!el) return;
  const offers = PRODUCTS.slice(0, 6);
  el.innerHTML = offers.map(p => `
    <div class="offer-card">
      <span class="emoji">${p.emoji}</span>
      <span class="name">${p.name}</span>
      <span class="price">${p.price} ${CONFIG.CURRENCY}</span>
      <button type="button" class="btn btn-primary btn-small add-offer" data-id="${p.id}">أضف</button>
    </div>
  `).join('');
  el.querySelectorAll('.add-offer').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = PRODUCTS.find(p => p.id === parseInt(btn.dataset.id, 10));
      if (product) addToCart(product);
    });
  });
}

// ——— الأسئلة الشائعة (أكورديون) ———
document.querySelectorAll('.accordion-head').forEach(head => {
  head.addEventListener('click', () => {
    const id = head.dataset.accordion;
    const item = head.closest('.accordion-item');
    const body = document.getElementById('accordion-body-' + id);
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));
    document.querySelectorAll('.accordion-body').forEach(b => { b.style.maxHeight = null; });
    document.querySelectorAll('.accordion-head').forEach(h => h.setAttribute('aria-expanded', 'false'));
    if (!isOpen) {
      item.classList.add('open');
      if (body) body.style.maxHeight = body.scrollHeight + 'px';
      head.setAttribute('aria-expanded', 'true');
    }
  });
});

// ——— نموذج تواصل - إرسال مباشر للبريد ———
// غيّر البريد أدناه إلى بريدك الحقيقي
const CONTACT_EMAIL = 'omarelaraby917@gmail.com';

if (elements.contactForm) {
  elements.contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const message = document.getElementById('contact-message').value.trim();
    
    const subject = encodeURIComponent('رسالة جديدة من موقع بقالتي');
    const body = encodeURIComponent(
      '— معلومات المرسل —\n' +
      'الاسم: ' + name + '\n' +
      'البريد: ' + email + '\n' +
      'الجوال: ' + (phone || 'غير محدد') + '\n\n' +
      '— الرسالة —\n' + message
    );
    
    const mailtoLink = 'mailto:' + CONTACT_EMAIL + '?subject=' + subject + '&body=' + body;
    window.location.href = mailtoLink;
    
    showToast('جاري فتح برنامج البريد...');
    elements.contactForm.reset();
  });
}

// ——— نموذج تواصل ———
// النموذج يرسل مباشرة إلى البريد عبر FormSubmit.co
// غيّر YOUR_EMAIL@gmail.com في HTML إلى بريدك الحقيقي
// أو استخدم الكود أدناه لفتح برنامج البريد مباشرة:

if (elements.contactForm) {
  // إذا أردت استخدام mailto بدلاً من FormSubmit:
  // افتح التعليق من الكود أدناه واحذف action من form في HTML
  /*
  elements.contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const message = document.getElementById('contact-message').value.trim();
    
    const subject = encodeURIComponent('رسالة جديدة من موقع بقالتي');
    const body = encodeURIComponent(
      'الاسم: ' + name + '\n' +
      'البريد: ' + email + '\n' +
      'الجوال: ' + (phone || 'غير محدد') + '\n\n' +
      'الرسالة:\n' + message
    );
    
    // غيّر البريد هنا إلى بريدك
    const mailtoLink = 'mailto:YOUR_EMAIL@gmail.com?subject=' + subject + '&body=' + body;
    window.location.href = mailtoLink;
    
    showToast('جاري فتح برنامج البريد...');
  });
  */
  
  // عند الإرسال الناجح عبر FormSubmit
  elements.contactForm.addEventListener('submit', () => {
    showToast('جاري إرسال رسالتك...');
  });
}

// ——— النشرة البريدية ———
if (elements.newsletterForm) {
  elements.newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('newsletter-email');
    if (email && email.value.trim()) {
      showToast('تم الاشتراك في النشرة البريدية. شكراً!');
      email.value = '';
    }
  });
}

// ——— زر العودة للأعلى ———
function toggleBackToTop() {
  if (!elements.backToTop) return;
  if (window.scrollY > 400) elements.backToTop.classList.remove('hidden');
  else elements.backToTop.classList.add('hidden');
}

if (elements.backToTop) {
  window.addEventListener('scroll', toggleBackToTop);
  elements.backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ——— القائمة الجوال ———
if (elements.mobileMenuBtn && elements.mobileNav) {
  elements.mobileMenuBtn.addEventListener('click', () => {
    elements.mobileNav.classList.toggle('active');
  });
}

// ——— رابط واتساب في الفوتر والتواصل ———
function setWhatsAppLinks() {
  const link = 'https://wa.me/' + CONFIG.WHATSAPP_NUMBER;
  if (elements.contactWhatsappLink) {
    elements.contactWhatsappLink.href = link;
    elements.contactWhatsappLink.target = '_blank';
  }
  if (elements.footerWhatsapp) {
    elements.footerWhatsapp.href = link;
    elements.footerWhatsapp.target = '_blank';
  }
}

// ——— سنة الفوتر ———
if (elements.footerYear) elements.footerYear.textContent = new Date().getFullYear();

// ——— أزرار الطلب ———
if (elements.btnWhatsapp) elements.btnWhatsapp.addEventListener('click', openWhatsApp);
if (elements.btnPaymentLink) elements.btnPaymentLink.addEventListener('click', goToPaymentSite);

// ——— تنسيق العملة ———
function formatCurrency(amount) {
  return amount + ' ' + CONFIG.CURRENCY;
}

// ——— المنتجات المشاهدة مؤخراً (محلي) ———
let recentlyViewed = [];

function addToRecentlyViewed(product) {
  recentlyViewed = recentlyViewed.filter(p => p.id !== product.id);
  recentlyViewed.unshift(product);
  recentlyViewed = recentlyViewed.slice(0, 5);
  try {
    localStorage.setItem('baqalati_recent', JSON.stringify(recentlyViewed.map(p => p.id)));
  } catch (e) {}
}

function loadRecentlyViewed() {
  try {
    const ids = JSON.parse(localStorage.getItem('baqalati_recent') || '[]');
    recentlyViewed = ids.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
  } catch (e) {}
}

// عند إضافة للسلة نضيف للمشاهدة ونحدّث أزرار "أضف للسلة"
const originalAddToCart = addToCart;
addToCart = function (product, qty) {
  originalAddToCart(product, qty);
  addToRecentlyViewed(product);
  updateAddButtons();
};

// ——— إغلاق المودال بالضغط على Escape ———
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && elements.productModalOverlay && !elements.productModalOverlay.classList.contains('hidden')) {
    closeProductModal();
  }
});

// ——— تحديث رابط واتساب عند تغيير الصفحة ———
function updateContactWhatsAppHref() {
  const link = 'https://wa.me/' + CONFIG.WHATSAPP_NUMBER;
  document.querySelectorAll('#contact-whatsapp-link, #footer-whatsapp').forEach(a => {
    a.href = link;
    a.target = '_blank';
  });
}

// ——— التحقق من صحة البريد ———
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');
}

// ——— التحقق من صحة الجوال (سعودي) ———
function isValidPhone(phone) {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length >= 9 && (digits.startsWith('5') || digits.startsWith('05'));
}

// ——— تطبيق الخصم عند تغيير السلة ———
function recalcCoupon() {
  if (appliedCoupon && !COUPONS[appliedCoupon]) appliedCoupon = null;
  renderCart();
}

// ——— مزامنة البحث بين الهيدر وصفحة المنتجات ———
function syncSearchInputs() {
  if (elements.productSearch && elements.productSearchPage) {
    elements.productSearchPage.value = elements.productSearch.value;
    elements.productSearch.value = elements.productSearchPage.value;
  }
}

// ——— عرض رسالة ترحيب عند أول زيارة ———
function checkFirstVisit() {
  try {
    if (!localStorage.getItem('baqalati_visited')) {
      localStorage.setItem('baqalati_visited', '1');
      showToast('مرحباً بك في بقالتي! طلبك يصل على واتساب 🛒', 'success');
    }
  } catch (e) {}
}

// ——— تهيئة أولية ———
function init() {
  loadCart();
  loadRecentlyViewed();
  renderCartBadge();
  renderProducts();
  renderCart();
  updatePaymentButtons();
  renderHomeCategories();
  renderOffers();
  setWhatsAppLinks();
  updateContactWhatsAppHref();
  toggleBackToTop();
  checkFirstVisit();
}

init();

// ——— إعادة رسم عند ظهور الصفحة (للمودال والتوست) ———
window.addEventListener('pageshow', () => {
  renderCartBadge();
});

// ——— منع إرسال النموذج بالضغط على Enter في حقول غير الزر ———
document.querySelectorAll('input[type="text"], input[type="tel"], input[type="email"]').forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.closest('form') && e.target.type !== 'submit') {
      e.preventDefault();
    }
  });
});

// ——— مساعدة: الحصول على إجمالي عدد المنتجات في السلة (للعرض) ———
function getTotalItemsCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

// ——— مساعدة: التحقق من وجود منتج في السلة ———
function isInCart(productId) {
  return cart.some(item => item.product.id === productId);
}

// ——— مساعدة: كمية منتج في السلة ———
function getQtyInCart(productId) {
  const item = findInCart(productId);
  return item ? item.qty : 0;
}

// ——— تحديث زر "أضف للسلة" ليعرض الكمية إذا كان المنتج في السلة ———
function updateAddButtons() {
  document.querySelectorAll('.product-card .btn-add').forEach(btn => {
    const id = parseInt(btn.dataset.id, 10);
    const qty = getQtyInCart(id);
    btn.textContent = qty > 0 ? 'في السلة (' + qty + ')' : 'أضف للسلة';
  });
}

// استدعاء تحديث الأزرار بعد كل render للمنتجات
const originalRenderProducts = renderProducts;
renderProducts = function () {
  originalRenderProducts();
  setTimeout(updateAddButtons, 0);
};

// ——— حفظ بيانات العميل في localStorage (اختياري) ———
function saveCustomerDraft() {
  try {
    const data = {
      name: (elements.customerName && elements.customerName.value) || '',
      phone: (elements.customerPhone && elements.customerPhone.value) || '',
      address: (elements.customerAddress && elements.customerAddress.value) || ''
    };
    localStorage.setItem('baqalati_customer_draft', JSON.stringify(data));
  } catch (e) {}
}

function loadCustomerDraft() {
  try {
    const data = JSON.parse(localStorage.getItem('baqalati_customer_draft') || '{}');
    if (elements.customerName && data.name) elements.customerName.value = data.name;
    if (elements.customerPhone && data.phone) elements.customerPhone.value = data.phone;
    if (elements.customerAddress && data.address) elements.customerAddress.value = data.address;
  } catch (e) {}
}

// حفظ عند الخروج أو كل 2 ثانية عند الكتابة
if (elements.customerName) elements.customerName.addEventListener('blur', saveCustomerDraft);
if (elements.customerPhone) elements.customerPhone.addEventListener('blur', saveCustomerDraft);
if (elements.customerAddress) elements.customerAddress.addEventListener('blur', saveCustomerDraft);
setInterval(saveCustomerDraft, 2000);

// تحميل المسودة عند فتح صفحة السلة
const originalShowPage = showPage;
showPage = function (pageId) {
  originalShowPage(pageId);
  if (pageId === 'cart') loadCustomerDraft();
};

// ——— تصدير الطلب كنص (للمستخدم) ———
function getOrderText() {
  return buildOrderMessage();
}

// ——— نسخ الطلب للحافظة ———
function copyOrderToClipboard() {
  if (cart.length === 0) {
    showToast('السلة فارغة', 'error');
    return false;
  }
  const text = getOrderText();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('تم نسخ تفاصيل الطلب');
    }).catch(() => showToast('لم نتمكن من النسخ', 'error'));
    return true;
  }
  showToast('النسخ غير متاح في متصفحك', 'warning');
  return false;
}

// ——— إعادة تعيين كود الخصم ———
function clearCoupon() {
  appliedCoupon = null;
  if (elements.couponInput) elements.couponInput.value = '';
  renderCart();
  showToast('تم إلغاء كود الخصم');
}

// ——— عدد المنتجات حسب الفئة ———
function getProductsCountByCategory() {
  const counts = {};
  PRODUCTS.forEach(p => {
    const cat = p.category || 'أخرى';
    counts[cat] = (counts[cat] || 0) + 1;
  });
  return counts;
}

// ——— التحقق من تأهيل التوصيل المجاني ———
function isFreeShippingEligible() {
  return getCartSubtotal() >= CONFIG.FREE_SHIPPING_MIN;
}

// ——— رسالة التوصيل المجاني ———
function getShippingMessage() {
  const subtotal = getCartSubtotal();
  if (subtotal >= CONFIG.FREE_SHIPPING_MIN) return 'توصيل مجاني!';
  const remaining = CONFIG.FREE_SHIPPING_MIN - subtotal;
  return 'أضف ' + remaining + ' ' + CONFIG.CURRENCY + ' للتوصيل المجاني';
}

// ——— الحصول على قائمة فئات المنتجات الفريدة ———
function getUniqueCategories() {
  const set = new Set(PRODUCTS.map(p => p.category).filter(Boolean));
  return Array.from(set);
}

// ——— التحقق من أن السلة تحتوي على منتج معين ———
function hasProductInCart(productId) {
  return cart.some(item => item.product.id === productId);
}

// ——— إفراغ السلة ———
function clearCart() {
  cart = [];
  appliedCoupon = null;
  if (elements.couponInput) elements.couponInput.value = '';
  renderCart();
  renderCartBadge();
  saveCart();
  showToast('تم إفراغ السلة', 'warning');
}

// ——— إعادة تحميل المنتجات عند التركيز على صفحة المنتجات ———
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && elements.productsPage && elements.productsPage.classList.contains('active')) {
    renderProducts();
  }
});

// ——— منع النقر المزدوج السريع على أزرار السلة ———
function throttle(fn, delay) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn.apply(this, args);
    }
  };
}

// ——— تطبيق throttle على تحديث الكمية (للاستخدام الاختياري في أزرار + -) ———
const throttledUpdateQty = throttle((id, delta) => updateQty(id, delta), 300);

// ——— الحصول على ملخص الطلب ككائن ———
function getOrderSummary() {
  return {
    items: cart.map(item => ({
      name: item.product.name,
      qty: item.qty,
      price: item.product.price,
      total: item.product.price * item.qty
    })),
    subtotal: getCartSubtotal(),
    discount: getCartDiscountAmount(),
    total: getCartTotal(),
    currency: CONFIG.CURRENCY
  };
}

// ——— تهيئة سنة الفوتر عند التحميل ———
if (elements.footerYear && !elements.footerYear.textContent) {
  elements.footerYear.textContent = new Date().getFullYear();
}
