import { firebaseConfig, defaultWhatsAppNumber } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const CATEGORY_CARDS = [
  { id: 'skincare', title: 'العناية بالبشرة', sub: 'ترطيب وإشراقة نقية', icon: '🧴' },
  { id: 'makeup', title: 'المكياج', sub: 'لمسة مخملية تدوم', icon: '💄' },
  { id: 'haircare', title: 'العناية بالشعر', sub: 'نعومة ولمعان صحي', icon: '✨' },
  { id: 'fragrance', title: 'العطور', sub: 'اترك بصمتك الفاخرة', icon: '🌸' },
  { id: 'market', title: 'المجموعات', sub: 'بوكسات متكاملة بخصم', icon: '🎁' }
];

const CATEGORIES = {
  all: 'الكل',
  skincare: 'العناية بالبشرة',
  makeup: 'المكياج',
  haircare: 'العناية بالشعر',
  fragrance: 'العطور',
  market: 'المجموعات والبوكسات'
};

const HERO_SLIDES = [
  {
    eyebrow: 'COSMETICS & LUXURY CARE',
    title: 'VELOR',
    desc: 'إشراقة أرقى. ثقة أقوى. تركيبات تجميلية وعناية متكاملة صُممت لجمالك.',
    cta: 'تسوق الآن',
    href: '#featured'
  },
  {
    eyebrow: 'PURE RADIANCE COLLECTION',
    title: 'VELOR',
    desc: 'سيرومات فيتامين سي والهيالورونيك أسيد لبشرة مشدودة ومشرقة طوال اليوم.',
    cta: 'اكتشف العناية بالبشرة',
    href: '#featured'
  },
  {
    eyebrow: 'SIGNATURE EAU DE PARFUM',
    title: 'VELOR',
    desc: 'عطور فاخرة بتركيز عالٍ وثبات يدوم لأكثر من 24 ساعة.',
    cta: 'تصفح العطور',
    href: '#featured'
  }
];

const DEFAULT_PRODUCTS = [
  { id: 'v1', name: 'VELOR غسول البشرة النقي', category: 'skincare', price: 320, discount: 20, ratingCount: 124, emoji: '🧴', description: 'غسول رغوي لطيف ينقي المسام بعمق دون جفاف.' },
  { id: 'v2', name: 'VELOR سيروم النضارة الذهبي', category: 'skincare', price: 480, discount: 15, ratingCount: 98, emoji: '💧', description: 'فيتامين سي 15% + حمض الهيالورونيك لإشراقة فورية.' },
  { id: 'v3', name: 'VELOR كريم الترطيب المخملي', category: 'skincare', price: 390, discount: 0, ratingCount: 72, emoji: '✨', description: 'كريم ليلي ونهاري غني بالسيراميد لتغذية البشرة.' },
  { id: 'v4', name: 'VELOR سبلاش الجسم الفاخر', category: 'fragrance', price: 290, discount: 0, ratingCount: 67, emoji: '🌿', description: 'انتعاش يدوم طوال اليوم بنفحات الفانيليا والمسك.' },
  { id: 'v5', name: 'VELOR أو دو بارفان الملكي', category: 'fragrance', price: 790, discount: 25, ratingCount: 210, emoji: '🌸', description: 'عطر شرقي زهري دافئ بتركيز Eau de Parfum.' },
  { id: 'v6', name: 'VELOR تنت الشفاه والخدود', category: 'makeup', price: 240, discount: 10, ratingCount: 89, emoji: '💄', description: 'لون وردي طبيعي ثابت ومقاوم للتلطخ.' },
  { id: 'v7', name: 'VELOR سيروم إصلاح الشعر', category: 'haircare', price: 360, discount: 15, ratingCount: 112, emoji: '🫧', description: 'بزيت الأرجان والكيراتين لحماية الشعر من التقصف.' },
  { id: 'v8', name: 'بوكس الإشراقة المتكامل', category: 'market', price: 1150, discount: 25, ratingCount: 64, emoji: '🎁', description: 'غسول + سيروم فيتامين سي + كريم ترطيب في علبة فاخرة.' },
  { id: 'v9', name: 'مجموعة العطور الملكية', category: 'market', price: 1350, discount: 20, ratingCount: 51, emoji: '👑', description: 'عطر VELOR الأساسي مع عطر جيب وبودي سبلاش.' },
  { id: 'v10', name: 'مجموعة العناية بالشعر', category: 'market', price: 890, discount: 15, ratingCount: 47, emoji: '💫', description: 'شامبو خالٍ من السلفات + ماسك مغذي + سيروم.' }
];

const hasFirebase = firebaseConfig.apiKey && !firebaseConfig.apiKey.includes('YOUR_');
let auth = null;
let db = null;

if (hasFirebase) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

const state = {
  products: JSON.parse(localStorage.getItem('velor_luxury_products') || 'null') || DEFAULT_PRODUCTS,
  orders: JSON.parse(localStorage.getItem('velor_luxury_orders') || '[]'),
  cart: JSON.parse(localStorage.getItem('velor_luxury_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('velor_luxury_wish') || '[]'),
  whatsapp: localStorage.getItem('velor_luxury_wa') || defaultWhatsAppNumber,
  filter: 'all',
  search: '',
  heroIndex: 0
};

const $ = (s) => document.querySelector(s);
const money = (n) => `${Number(n || 0).toLocaleString('en-US')} EGP`;

function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

function saveLocal() {
  localStorage.setItem('velor_luxury_products', JSON.stringify(state.products));
  localStorage.setItem('velor_luxury_orders', JSON.stringify(state.orders));
  localStorage.setItem('velor_luxury_cart', JSON.stringify(state.cart));
  localStorage.setItem('velor_luxury_wish', JSON.stringify(state.wishlist));
  localStorage.setItem('velor_luxury_wa', state.whatsapp);
}

/* HERO SLIDER */
function renderHeroSlide() {
  const slide = HERO_SLIDES[state.heroIndex] || HERO_SLIDES[0];
  $('#heroEyebrow').textContent = slide.eyebrow;
  $('#heroMainTitle').textContent = slide.title;
  $('#heroDesc').textContent = slide.desc;
  const btn = $('#heroBtn');
  btn.innerHTML = `${slide.cta} <span>←</span>`;
  btn.href = slide.href;
  document.querySelectorAll('.hero-dot').forEach((d, idx) => {
    d.classList.toggle('active', idx === state.heroIndex);
  });
}

/* CATEGORY STRIP & FILTER PILLS */
function renderCategories() {
  $('#categoryStrip').innerHTML = CATEGORY_CARDS.map((c) => `
    <div class="cat-card ${state.filter === c.id ? 'active' : ''}" data-cat-pick="${c.id}">
      <div class="cat-thumb">${c.icon}</div>
      <div class="cat-info">
        <h3>${c.title}</h3>
        <p>${c.sub}</p>
        <span class="cat-explore">استكشف <span>←</span></span>
      </div>
    </div>
  `).join('');

  $('#filters').innerHTML = Object.entries(CATEGORIES).map(([id, label]) => `
    <button type="button" class="filter-btn ${state.filter === id ? 'active' : ''}" data-filter="${id}">${label}</button>
  `).join('');
}

/* PRODUCT CARD TEMPLATE (MATCHING REFERENCE MOCKUP) */
function productCard(p) {
  const liked = state.wishlist.includes(p.id);
  const disc = Number(p.discount || 0);
  const finalPrice = disc > 0 ? Math.round(p.price * (1 - disc / 100)) : Number(p.price);
  const reviews = p.ratingCount || 84;

  return `
    <article class="product-card">
      ${disc > 0 ? `<span class="discount-pill">-${disc}%</span>` : ''}
      <button type="button" class="wish-btn ${liked ? 'liked' : ''}" data-wish="${p.id}" title="المفضلة">${liked ? '♥' : '♡'}</button>
      <div>
        <div class="product-visual-stage">
          ${p.image
            ? `<img src="${p.image}" alt="${p.name}" loading="lazy">`
            : `<div class="product-bottle-mock"><span>${p.emoji || '✨'}</span><small>VELOR</small></div>`}
        </div>
        <h3>${p.name}</h3>
        <p class="product-sub">${p.description || CATEGORIES[p.category] || 'VELOR Luxury'}</p>
      </div>
      <div>
        <div class="price-row">
          <span class="price-now">${money(finalPrice)}</span>
          ${disc > 0 ? `<span class="price-old">${money(p.price)}</span>` : ''}
        </div>
        <div class="rating-row">
          <span class="stars">★★★★★</span>
          <span class="rating-count">(${reviews})</span>
        </div>
        <button type="button" class="btn-add-gold" data-add="${p.id}">أضف للسلة</button>
      </div>
    </article>
  `;
}

function renderStore() {
  const q = state.search.trim().toLowerCase();
  const matches = (p) => !q || p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q);

  const mainItems = state.products.filter((p) => {
    const isSet = p.category === 'market';
    if (state.filter === 'all') return !isSet && matches(p);
    return p.category === state.filter && matches(p);
  });

  const setItems = state.products.filter((p) => p.category === 'market' && matches(p));

  $('#menuProducts').innerHTML = mainItems.length
    ? mainItems.map(productCard).join('')
    : '<p class="muted">لا توجد منتجات مطابقة لبحثك.</p>';

  $('#marketProductsGrid').innerHTML = setItems.map(productCard).join('');
  updateBadges();
}

function updateBadges() {
  const totalQty = state.cart.reduce((sum, i) => sum + i.qty, 0);
  $('#cartCount').textContent = totalQty;
  $('#wishCount').textContent = state.wishlist.length;
}

function addToCart(id) {
  const p = state.products.find((item) => item.id === id);
  if (!p) return;
  const disc = Number(p.discount || 0);
  const unitPrice = disc > 0 ? Math.round(p.price * (1 - disc / 100)) : Number(p.price);
  const existing = state.cart.find((item) => item.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ id: p.id, name: p.name, price: unitPrice, qty: 1 });
  saveLocal();
  renderCart();
  updateBadges();
  toast(`تمت إضافة "${p.name}" إلى السلة`);
}

function toggleWish(id) {
  const idx = state.wishlist.indexOf(id);
  if (idx >= 0) {
    state.wishlist.splice(idx, 1);
    toast('تمت الإزالة من المفضلة');
  } else {
    state.wishlist.push(id);
    toast('تمت الإضافة إلى المفضلة ♥');
  }
  saveLocal();
  renderStore();
}

function renderCart() {
  const wrap = $('#cartItems');
  if (!state.cart.length) {
    wrap.innerHTML = '<p class="muted">حقيبة التسوق فارغة حالياً.</p>';
    $('#cartTotal').textContent = '0 EGP';
    return;
  }
  wrap.innerHTML = state.cart.map((item) => `
    <div class="cart-item">
      <div>
        <b>${item.name}</b>
        <div class="muted">${money(item.price)} × ${item.qty}</div>
      </div>
      <div class="qty">
        <button type="button" data-qty="${item.id}:-1">-</button>
        <span>${item.qty}</span>
        <button type="button" data-qty="${item.id}:1">+</button>
      </div>
    </div>
  `).join('');
  const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  $('#cartTotal').textContent = money(total);
}

/* ADMIN DASHBOARD */
function renderAdmin() {
  const totalSales = state.orders.reduce((s, o) => s + Number(o.total || 0), 0);
  $('#statOrders').textContent = state.orders.length;
  $('#statSales').textContent = money(totalSales);
  $('#statProducts').textContent = state.products.length;
  $('#whatsappSetting').value = state.whatsapp;

  $('#adminProducts').innerHTML = state.products.map((p) => `
    <tr>
      <td>${p.emoji || '✨'} <b>${p.name}</b></td>
      <td>${CATEGORIES[p.category] || p.category}</td>
      <td>${money(p.price)}</td>
      <td>${p.discount ? p.discount + '%' : '-'}</td>
      <td>
        <button type="button" class="icon-btn" data-edit="${p.id}">تعديل</button>
        <button type="button" class="icon-btn danger" data-del="${p.id}">حذف</button>
      </td>
    </tr>
  `).join('');

  const orderTpl = (o) => `
    <div class="order-card">
      <div class="order-top">
        <div><b>${o.customerName}</b> • <span class="muted">${o.customerPhone}</span></div>
        <div><b>${money(o.total)}</b></div>
      </div>
      <div class="muted">${o.customerAddress}</div>
      <div class="muted">${(o.items || []).map((i) => `${i.name} (${i.qty})`).join(' + ')}</div>
    </div>
  `;
  $('#recentOrders').innerHTML = state.orders.slice(0, 5).map(orderTpl).join('') || '<p class="muted">لا توجد طلبات بعد.</p>';
  $('#allOrders').innerHTML = state.orders.map(orderTpl).join('') || '<p class="muted">لا توجد طلبات بعد.</p>';
}

function checkRoute() {
  const isAdmin = location.hash === '#admin';
  $('#storeView').classList.toggle('hidden', isAdmin);
  $('#adminView').classList.toggle('hidden', !isAdmin);
  if (isAdmin) {
    if (!hasFirebase) {
      $('#adminLogin').classList.add('hidden');
      $('#dashboard').classList.remove('hidden');
    }
    renderAdmin();
  }
}

/* EVENTS */
document.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) return addToCart(addBtn.dataset.add);

  const wishBtn = e.target.closest('[data-wish]');
  if (wishBtn) return toggleWish(wishBtn.dataset.wish);

  const catPick = e.target.closest('[data-cat-pick]');
  if (catPick) {
    state.filter = catPick.dataset.catPick;
    renderCategories();
    renderStore();
    document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  const filterBtn = e.target.closest('[data-filter]');
  if (filterBtn) {
    state.filter = filterBtn.dataset.filter;
    renderCategories();
    renderStore();
    return;
  }

  const qtyBtn = e.target.closest('[data-qty]');
  if (qtyBtn) {
    const [id, deltaStr] = qtyBtn.dataset.qty.split(':');
    const delta = Number(deltaStr);
    const item = state.cart.find((x) => x.id === id);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) state.cart = state.cart.filter((x) => x.id !== id);
      saveLocal();
      renderCart();
      updateBadges();
    }
    return;
  }

  const dot = e.target.closest('[data-hero-dot]');
  if (dot) {
    state.heroIndex = Number(dot.dataset.heroDot);
    renderHeroSlide();
    return;
  }

  const sideTab = e.target.closest('.side-tab');
  if (sideTab) {
    document.querySelectorAll('.side-tab').forEach((b) => b.classList.remove('active'));
    sideTab.classList.add('active');
    document.querySelectorAll('.admin-tab').forEach((t) => t.classList.add('hidden'));
    $(`#tab-${sideTab.dataset.tab}`)?.classList.remove('hidden');
    return;
  }

  const editBtn = e.target.closest('[data-edit]');
  if (editBtn) {
    const p = state.products.find((x) => x.id === editBtn.dataset.edit);
    if (!p) return;
    $('#modalTitle').textContent = 'تعديل المنتج';
    $('#productId').value = p.id;
    $('#productName').value = p.name;
    $('#productPrice').value = p.price;
    $('#productDiscount').value = p.discount || '';
    $('#productCategory').value = p.category;
    $('#productEmoji').value = p.emoji || '';
    $('#productImage').value = p.image || '';
    $('#productDescription').value = p.description || '';
    $('#productModal').classList.remove('hidden');
    return;
  }

  const delBtn = e.target.closest('[data-del]');
  if (delBtn) {
    state.products = state.products.filter((x) => x.id !== delBtn.dataset.del);
    saveLocal();
    renderStore();
    renderAdmin();
    toast('تم حذف المنتج');
  }
});

$('#heroPrev')?.addEventListener('click', () => {
  state.heroIndex = (state.heroIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length;
  renderHeroSlide();
});
$('#heroNext')?.addEventListener('click', () => {
  state.heroIndex = (state.heroIndex + 1) % HERO_SLIDES.length;
  renderHeroSlide();
});

$('#searchInput')?.addEventListener('input', (e) => {
  state.search = e.target.value;
  renderStore();
});

$('#menuToggle')?.addEventListener('click', () => {
  $('#mainNav').classList.toggle('open');
});

$('#cartOpen')?.addEventListener('click', () => {
  $('#cartDrawer').classList.add('open');
  $('#cartBackdrop').classList.add('open');
  renderCart();
});
const closeCart = () => {
  $('#cartDrawer').classList.remove('open');
  $('#cartBackdrop').classList.remove('open');
};
$('#cartClose')?.addEventListener('click', closeCart);
$('#cartBackdrop')?.addEventListener('click', closeCart);

$('#checkoutForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.cart.length) return toast('السلة فارغة!');
  const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const order = {
    id: 'ord_' + Date.now(),
    customerName: $('#customerName').value.trim(),
    customerPhone: $('#customerPhone').value.trim(),
    customerAddress: $('#customerAddress').value.trim(),
    notes: $('#orderNotes').value.trim(),
    items: [...state.cart],
    total,
    status: 'new',
    createdAt: new Date().toISOString()
  };
  state.orders.unshift(order);
  state.cart = [];
  saveLocal();
  renderCart();
  updateBadges();
  closeCart();

  const lines = order.items.map((i) => `• ${i.name} × ${i.qty} = ${money(i.price * i.qty)}`).join('\n');
  const msg = `مرحباً VELOR ✨\nطلب جديد:\n${lines}\n\nالإجمالي: ${money(total)}\nالاسم: ${order.customerName}\nالموبايل: ${order.customerPhone}\nالعنوان: ${order.customerAddress}`;
  window.open(`https://wa.me/${state.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  toast('تم تسجيل طلبك وتحويلك إلى واتساب');
});

$('#newsletterForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  $('#newsletterEmail').value = '';
  toast('تم اشتراكك في نشرة VELOR بنجاح ✨');
});

$('#addProductBtn')?.addEventListener('click', () => {
  $('#modalTitle').textContent = 'إضافة منتج جديد';
  $('#productForm').reset();
  $('#productId').value = '';
  $('#productModal').classList.remove('hidden');
});
$('#modalClose')?.addEventListener('click', () => $('#productModal').classList.add('hidden'));

$('#productForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = $('#productId').value || 'v_' + Date.now();
  const item = {
    id,
    name: $('#productName').value.trim(),
    price: Number($('#productPrice').value),
    discount: Number($('#productDiscount').value || 0),
    category: $('#productCategory').value,
    emoji: $('#productEmoji').value.trim() || '✨',
    image: $('#productImage').value.trim(),
    description: $('#productDescription').value.trim(),
    ratingCount: 50
  };
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx >= 0) state.products[idx] = { ...state.products[idx], ...item };
  else state.products.unshift(item);
  saveLocal();
  renderStore();
  renderAdmin();
  $('#productModal').classList.add('hidden');
  toast('تم حفظ المنتج بنجاح');
});

$('#saveSettings')?.addEventListener('click', () => {
  state.whatsapp = $('#whatsappSetting').value.trim() || defaultWhatsAppNumber;
  saveLocal();
  toast('تم حفظ الإعدادات');
});

if (hasFirebase && auth) {
  onAuthStateChanged(auth, (user) => {
    $('#adminLogin').classList.toggle('hidden', !!user);
    $('#dashboard').classList.toggle('hidden', !user);
  });
  $('#loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, $('#adminEmail').value, $('#adminPassword').value);
    } catch (err) {
      $('#loginError').textContent = 'بيانات الدخول غير صحيحة';
    }
  });
  $('#logoutBtn')?.addEventListener('click', () => signOut(auth));
}

window.addEventListener('hashchange', checkRoute);

// Init
renderHeroSlide();
renderCategories();
renderStore();
renderCart();
checkRoute();
