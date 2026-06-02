/* ════════════════════════════════════════════════════
   MITRA ART — script.js
   ⚠️  Replace YOUR_UPI_ID@upi with your actual UPI ID
════════════════════════════════════════════════════ */

const UPI_ID   = 'YOUR_UPI_ID@upi';          // ← REPLACE
const UPI_NAME = 'MITRA%20ART';
const OWNER_EMAIL = 'meghrajmitra20122011@gmail.com';

/* ─────────────────────────────────────────
   ARTWORK DATA
───────────────────────────────────────── */
const ARTWORKS = [
  {
    id: 1, title: 'Forest Canvas', tag: 'Nature', price: 799,
    image: '20260509_212258.jpg.jpeg',
    fallback: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&fit=crop&auto=format',
    desc: 'A serene exploration of forest depth and light. This original canvas captures the ethereal interplay of shadows and greenery in a dense, ancient woodland.',
    dims: '24 × 36 inches', medium: 'Archival Canvas Print'
  },
  {
    id: 2, title: 'Sunset Canvas', tag: 'Scenic', price: 799,
    image: '20260509_212323.jpg.jpeg',
    fallback: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=600&fit=crop&auto=format',
    desc: 'Golden hour painted across the sky — this canvas freezes the most breathtaking moment of the day in permanent, vivid, emotional detail.',
    dims: '24 × 36 inches', medium: 'Archival Canvas Print'
  },
  {
    id: 3, title: 'Ocean Canvas', tag: 'Abstract', price: 799,
    image: '20260509_212311.jpg.jpeg',
    fallback: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=600&fit=crop&auto=format',
    desc: 'The vast, endless ocean meets the horizon in this powerful abstract piece. Feel the calm and power of deep waters from wherever you hang it.',
    dims: '24 × 36 inches', medium: 'Archival Canvas Print'
  }
];

/* ─────────────────────────────────────────
   STATE
───────────────────────────────────────── */
let cart         = JSON.parse(localStorage.getItem('ma-cart'))  || [];
let wishlist     = JSON.parse(localStorage.getItem('ma-wish'))  || [];
let currentUser  = JSON.parse(localStorage.getItem('ma-user'))  || null;
let pendingOTP   = null;
let pendingAction= null;
let qvIndex      = 0;
let qvQtyVal     = 1;
let regData      = {};       // temporary registration data across steps

/* ════════════════════════════════════════════════════
   INIT
════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initCursor();
  initNavbar();
  initReveal();
  initCountUp();
  initFilter();
  initFilterBtns();
  renderCards();
  renderCart();
  renderWish();
  syncBadges();
  syncLoginBtn();
  initBackToTop();
  initKeyboard();
  document.getElementById('heroImg').onerror = function() {
    this.src = ARTWORKS[0].fallback;
  };
});

/* ════════════════════════════════════════════════════
   LOADER
════════════════════════════════════════════════════ */
function initLoader() {
  const fill = document.getElementById('ldFill');
  const pct  = document.getElementById('ldPct');
  const loader = document.getElementById('loader');
  let p = 0;
  const iv = setInterval(() => {
    p += Math.random() * 18;
    if (p >= 100) { p = 100; clearInterval(iv); }
    fill.style.width = p + '%';
    pct.textContent  = Math.floor(p) + '%';
    if (p === 100) {
      setTimeout(() => {
        loader.classList.add('done');
        // trigger hero animations
        document.querySelectorAll('.hero .reveal').forEach((el, i) => {
          setTimeout(() => el.classList.add('visible'), i * 120);
        });
      }, 350);
    }
  }, 60);
}

/* ════════════════════════════════════════════════════
   CURSOR  ← THE FIX
════════════════════════════════════════════════════ */
function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');

  // Current mouse position
  let mx = -100, my = -100;
  // Ring lerp position
  let rx = -100, ry = -100;

  // Dot tracks mouse instantly
  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  // Ring lags behind with lerp
  (function lerpRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(lerpRing);
  })();

  // Click effect
  window.addEventListener('mousedown', () => dot.classList.add('click'));
  window.addEventListener('mouseup',   () => dot.classList.remove('click'));

  // Hover effect on interactive elements
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('a,button,input,textarea,[data-hover],label,.card,.sr-item,.cc,.testi-card,.why-item');
    if (t) { dot.classList.add('hov'); ring.classList.add('hov'); }
  });
  document.addEventListener('mouseout', e => {
    const t = e.target.closest('a,button,input,textarea,[data-hover],label,.card,.sr-item,.cc,.testi-card,.why-item');
    if (t) { dot.classList.remove('hov'); ring.classList.remove('hov'); }
  });

  // Hide when mouse leaves window
  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
}

/* ════════════════════════════════════════════════════
   NAVBAR
════════════════════════════════════════════════════ */
function initNavbar() {
  const nb = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nb.classList.toggle('scrolled', window.scrollY > 60);
    document.getElementById('btt').classList.toggle('show', window.scrollY > 400);
  });
}

/* ════════════════════════════════════════════════════
   SCROLL REVEAL
════════════════════════════════════════════════════ */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      // Stagger cards
      if (el.classList.contains('card')) {
        const cards = [...document.querySelectorAll('.card')];
        const idx   = cards.indexOf(el);
        setTimeout(() => el.classList.add('visible'), (idx % 3) * 120);
      } else if (el.classList.contains('why-item')) {
        const items = [...document.querySelectorAll('.why-item')];
        setTimeout(() => el.classList.add('visible'), items.indexOf(el) * 100);
      } else if (el.classList.contains('testi-card')) {
        const tc = [...document.querySelectorAll('.testi-card')];
        setTimeout(() => el.classList.add('visible'), tc.indexOf(el) * 130);
      } else {
        el.classList.add('visible');
      }
      obs.unobserve(el);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal, .card, .why-item, .testi-card').forEach(el => obs.observe(el));
}

/* ════════════════════════════════════════════════════
   COUNT-UP STATS
════════════════════════════════════════════════════ */
function initCountUp() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el  = entry.target;
      const end = parseFloat(el.dataset.target);
      const sfx = el.dataset.sfx || '';
      if (!end) return;
      const isFloat = end % 1 !== 0;
      const dur = 1800, start = performance.now();
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = (isFloat ? (e * end).toFixed(1) : Math.floor(e * end)) + sfx;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-target]').forEach(el => obs.observe(el));
}

/* ════════════════════════════════════════════════════
   FILTER
════════════════════════════════════════════════════ */
function initFilterBtns() {
  document.querySelectorAll('.flt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.flt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterCards(btn.dataset.f);
    });
  });
}

function filterCards(tag) {
  document.querySelectorAll('.card').forEach(card => {
    const match = tag === 'all' || card.dataset.tag === tag;
    card.style.display = match ? '' : 'none';
  });
}

function initFilter() { /* cards rendered after DOM ready */ }

/* ════════════════════════════════════════════════════
   RENDER PRODUCT CARDS
════════════════════════════════════════════════════ */
function renderCards() {
  const grid = document.getElementById('cardsGrid');
  if (!grid) return;

  grid.innerHTML = ARTWORKS.map((art, i) => {
    const inWish = wishlist.some(w => w.id === art.id);
    return `
    <div class="card" data-tag="${art.tag}" data-index="${i}">
      <div class="card-img">
        <img
          src="${art.image}"
          alt="${art.title}"
          onerror="this.src='${art.fallback}'"
          loading="lazy">
        <div class="card-tag">${art.tag.toUpperCase()}</div>
        <button class="card-wish-btn ${inWish ? 'active' : ''}"
          onclick="toggleWish(${i})"
          title="${inWish ? 'Remove from Wishlist' : 'Add to Wishlist'}">
          ${inWish ? '♥' : '♡'}
        </button>
        <div class="card-img-overlay">
          <button onclick="openQV(${i})">QUICK VIEW</button>
          <button onclick="buyNow(${i})">BUY NOW →</button>
        </div>
      </div>
      <div class="card-body">
        <div class="card-row">
          <h3 class="card-title">${art.title}</h3>
          <span class="card-price">₹${art.price}</span>
        </div>
        <div class="card-sub">${art.dims} &nbsp;·&nbsp; ${art.medium}</div>
        <div class="card-btns">
          <button class="btn-cart-card" onclick="addToCart(${i})">ADD TO CART</button>
          <button class="btn-buy-card"  onclick="buyNow(${i})">BUY NOW →</button>
        </div>
      </div>
    </div>`;
  }).join('');

  // Re-run reveal observer on new cards
  initReveal();
}

/* ════════════════════════════════════════════════════
   SEARCH
════════════════════════════════════════════════════ */
function openSearch() {
  document.getElementById('searchOv').classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('srchInput').focus(), 350);
}
function closeSearch() {
  document.getElementById('searchOv').classList.remove('open');
  document.body.style.overflow = '';
  document.getElementById('srchInput').value = '';
  document.getElementById('srchResults').innerHTML = '';
}
function doSearch(q) {
  const res = document.getElementById('srchResults');
  if (!q.trim()) { res.innerHTML = ''; return; }
  const matches = ARTWORKS.filter(a =>
    a.title.toLowerCase().includes(q.toLowerCase()) ||
    a.tag.toLowerCase().includes(q.toLowerCase())
  );
  res.innerHTML = matches.length
    ? matches.map((a, i) => `
      <div class="sr-item" onclick="handleSrClick(${ARTWORKS.indexOf(a)})">
        <img src="${a.image}" onerror="this.src='${a.fallback}'" alt="${a.title}">
        <div class="sr-item-info">
          <h4>${a.title}</h4>
          <p>₹${a.price} &nbsp;·&nbsp; ${a.tag.toUpperCase()}</p>
        </div>
      </div>`).join('')
    : `<p style="color:var(--gy3);font-size:13px;text-align:center;padding:20px">No results for "${q}"</p>`;
}
function handleSrClick(i) {
  closeSearch();
  setTimeout(() => openQV(i), 300);
}

/* ════════════════════════════════════════════════════
   SCROLL TO SECTION
════════════════════════════════════════════════════ */
function goto(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

/* ════════════════════════════════════════════════════
   BACK TO TOP
════════════════════════════════════════════════════ */
function initBackToTop() {
  // handled in initNavbar via scroll event
}

/* ════════════════════════════════════════════════════
   KEYBOARD SHORTCUTS
════════════════════════════════════════════════════ */
function initKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeSearch(); closeAuth(); closeQV(); closeUPI();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault(); openSearch();
    }
    // OTP Enter key submit
    if (e.key === 'Enter') {
      const s3 = document.getElementById('s3');
      if (s3 && s3.style.display !== 'none') verifyOTP();
      const s0 = document.getElementById('s0');
      if (s0 && s0.style.display !== 'none') doSignIn();
    }
  });
}

/* ════════════════════════════════════════════════════
   OVERLAY CLOSE
════════════════════════════════════════════════════ */
function ovClose(e, id) {
  if (e.target === document.getElementById(id)) {
    const closers = {
      authOv: closeAuth, qvOv: closeQV, upiOv: closeUPI
    };
    closers[id]?.();
  }
}

/* ════════════════════════════════════════════════════
   TOAST
════════════════════════════════════════════════════ */
let _toastTimer;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ════════════════════════════════════════════════════
   CART
════════════════════════════════════════════════════ */
function addToCart(i, qty = 1) {
  const art = ARTWORKS[i];
  const ex  = cart.find(c => c.id === art.id);
  if (ex) ex.qty += qty;
  else cart.push({ ...art, qty });
  saveCart();
  toast(`${art.title} added to cart`);
  // animate badge
  const badge = document.getElementById('cartBadge');
  badge.style.transform = 'scale(1.5)';
  setTimeout(() => badge.style.transform = '', 300);
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart();
}
function increaseQty(id) {
  const item = cart.find(c => c.id === id);
  if (item) { item.qty++; saveCart(); }
}
function decreaseQty(id) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  if (item.qty <= 1) removeFromCart(id);
  else { item.qty--; saveCart(); }
}
function cartSum()  { return cart.reduce((s, c) => s + c.price * c.qty, 0); }
function cartQtyTotal() { return cart.reduce((s, c) => s + c.qty, 0); }

function saveCart() {
  localStorage.setItem('ma-cart', JSON.stringify(cart));
  renderCart();
  syncBadges();
}

function renderCart() {
  const body = document.getElementById('cartBody');
  const ft   = document.getElementById('cartFt');
  if (!body) return;

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="sb-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
        </svg>
        <p>Your cart is empty</p>
      </div>`;
    ft.style.opacity = '.4';
    ft.style.pointerEvents = 'none';
    document.getElementById('cartTotal').textContent = '0';
    return;
  }

  ft.style.opacity = '1';
  ft.style.pointerEvents = '';
  body.innerHTML = cart.map(item => `
    <div class="sb-item">
      <img src="${item.image}" onerror="this.src='${item.fallback}'" alt="${item.title}">
      <div class="sb-item-info">
        <h4>${item.title}</h4>
        <div class="sb-price">₹${item.price * item.qty}</div>
        <div class="sb-qty">
          <button onclick="decreaseQty(${item.id})">−</button>
          <span>${item.qty}</span>
          <button onclick="increaseQty(${item.id})">+</button>
        </div>
      </div>
      <button class="sb-rm" onclick="removeFromCart(${item.id})" title="Remove">✕</button>
    </div>`).join('');

  document.getElementById('cartTotal').textContent = cartSum();
  document.getElementById('cartQtyTxt').textContent = `(${cartQtyTotal()})`;
}

function openCart() {
  document.getElementById('cartSb').classList.add('open');
  document.getElementById('cartSbOv').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cartSb').classList.remove('open');
  document.getElementById('cartSbOv').classList.remove('open');
  document.body.style.overflow = '';
}

function buyNow(i) {
  addToCart(i);
  closeCart();
  setTimeout(checkout, 200);
}

/* ════════════════════════════════════════════════════
   WISHLIST
════════════════════════════════════════════════════ */
function toggleWish(i) {
  const art = ARTWORKS[i];
  const idx = wishlist.findIndex(w => w.id === art.id);
  if (idx >= 0) {
    wishlist.splice(idx, 1);
    toast(`Removed from wishlist`);
  } else {
    wishlist.push(art);
    toast(`${art.title} added to wishlist`);
  }
  saveWish();
  renderCards();
}

function saveWish() {
  localStorage.setItem('ma-wish', JSON.stringify(wishlist));
  renderWish();
  syncBadges();
}

function renderWish() {
  const body = document.getElementById('wishBody');
  if (!body) return;

  document.getElementById('wishQtyTxt').textContent = wishlist.length ? `(${wishlist.length})` : '';

  if (wishlist.length === 0) {
    body.innerHTML = `
      <div class="sb-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <p>Your wishlist is empty</p>
      </div>`;
    return;
  }

  body.innerHTML = wishlist.map(item => `
    <div class="sb-item">
      <img src="${item.image}" onerror="this.src='${item.fallback}'" alt="${item.title}">
      <div class="sb-item-info">
        <h4>${item.title}</h4>
        <div class="sb-price">₹${item.price}</div>
        <button class="btn-solid" style="padding:8px 16px;font-size:9px;margin-top:10px"
          onclick="moveWishToCart(${item.id})">MOVE TO CART</button>
      </div>
      <button class="sb-rm" onclick="removeFromWish(${item.id})" title="Remove">✕</button>
    </div>`).join('');
}

function removeFromWish(id) {
  wishlist = wishlist.filter(w => w.id !== id);
  saveWish();
  renderCards();
}

function moveWishToCart(id) {
  const item = wishlist.find(w => w.id === id);
  if (!item) return;
  const i = ARTWORKS.findIndex(a => a.id === id);
  addToCart(i);
  removeFromWish(id);
  toast(`Moved to cart`);
}

function openWish() {
  document.getElementById('wishSb').classList.add('open');
  document.getElementById('wishSbOv').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeWish() {
  document.getElementById('wishSb').classList.remove('open');
  document.getElementById('wishSbOv').classList.remove('open');
  document.body.style.overflow = '';
}

/* ════════════════════════════════════════════════════
   SYNC BADGES & LOGIN BTN
════════════════════════════════════════════════════ */
function syncBadges() {
  document.getElementById('cartBadge').textContent = cartQtyTotal();
  document.getElementById('wishBadge').textContent = wishlist.length;
  document.getElementById('cartQtyTxt').textContent = cartQtyTotal() ? `(${cartQtyTotal()})` : '';
  document.getElementById('wishQtyTxt').textContent = wishlist.length ? `(${wishlist.length})` : '';
}

function syncLoginBtn() {
  const btn = document.getElementById('loginBtn');
  if (currentUser) {
    const short = currentUser.name.split(' ')[0].toUpperCase();
    btn.textContent = `✦ ${short}`;
    btn.classList.add('logged');
  } else {
    btn.textContent = 'LOGIN';
    btn.classList.remove('logged');
  }
}

/* ════════════════════════════════════════════════════
   QUICK VIEW MODAL
════════════════════════════════════════════════════ */
function openQV(i) {
  qvIndex  = i;
  qvQtyVal = 1;
  const art = ARTWORKS[i];
  document.getElementById('qvImg').src   = art.image;
  document.getElementById('qvImg').onerror = function() { this.src = art.fallback; };
  document.getElementById('qvTag').textContent   = art.tag.toUpperCase();
  document.getElementById('qvTitle').textContent = art.title;
  document.getElementById('qvPrice').textContent = `₹${art.price}`;
  document.getElementById('qvDesc').textContent  = art.desc;
  document.getElementById('qvMeta').textContent  = `${art.dims}  ·  ${art.medium}`;
  document.getElementById('qvQtyVal').textContent = 1;
  const inWish = wishlist.some(w => w.id === art.id);
  document.getElementById('qvWishBtn').textContent = inWish ? '♥ WISHLISTED' : '♡ WISHLIST';
  document.getElementById('qvOv').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeQV() {
  document.getElementById('qvOv').classList.remove('open');
  document.body.style.overflow = '';
}
function qvQty(d) {
  qvQtyVal = Math.max(1, qvQtyVal + d);
  document.getElementById('qvQtyVal').textContent = qvQtyVal;
}
function qvAddCart() {
  addToCart(qvIndex, qvQtyVal);
  closeQV();
}
function qvToggleWish() {
  toggleWish(qvIndex);
  const art = ARTWORKS[qvIndex];
  const inWish = wishlist.some(w => w.id === art.id);
  document.getElementById('qvWishBtn').textContent = inWish ? '♥ WISHLISTED' : '♡ WISHLIST';
}

/* ════════════════════════════════════════════════════
   AUTH — LOGIN / REGISTER BUTTON
════════════════════════════════════════════════════ */
function handleAuthBtn() {
  if (currentUser) {
    showUserMenu();
  } else {
    openAuth();
    showStep(1);
  }
}

function showUserMenu() {
  const confirmed = confirm(
    `Logged in as ${currentUser.name}\n\n` +
    `📧 ${currentUser.email}\n` +
    `📞 +91${currentUser.phone}\n` +
    `📦 ${currentUser.address}\n\n` +
    `Click OK to log out.`
  );
  if (confirmed) {
    currentUser = null;
    localStorage.removeItem('ma-user');
    syncLoginBtn();
    toast('Logged out successfully');
  }
}

function openAuth() {
  document.getElementById('authOv').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeAuth() {
  document.getElementById('authOv').classList.remove('open');
  document.body.style.overflow = '';
  regData = {};
}

/* ─────────────────────────────────────────
   STEP NAVIGATION
───────────────────────────────────────── */
function showStep(n) {
  ['s0','s1','s2','s3'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  const stepBar = document.getElementById('stepBar');
  if (n === 0) {
    // Sign in — hide step bar
    stepBar.style.display = 'none';
    document.getElementById('s0').style.display = 'block';
  } else {
    stepBar.style.display = 'flex';
    document.getElementById('s' + n).style.display = 'block';
    // Update step dots
    for (let i = 1; i <= 3; i++) {
      const dot  = document.getElementById('sd' + i);
      const line = document.getElementById('sl' + i);
      dot.classList.remove('active','done');
      if (i < n)  dot.classList.add('done');
      if (i === n) dot.classList.add('active');
      if (line) line.classList.toggle('done', i < n);
    }
  }
}

function showSignIn() { showStep(0); }

/* ─────────────────────────────────────────
   STEP 1 → STEP 2
───────────────────────────────────────── */
function s1Next() {
  const name  = document.getElementById('rName').value.trim();
  const email = document.getElementById('rEmail').value.trim();
  const pass  = document.getElementById('rPass').value;

  if (!name)  { toast('Please enter your full name'); return; }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    toast('Please enter a valid email'); return;
  }
  if (pass.length < 6) { toast('Password must be at least 6 characters'); return; }

  // Check if already registered
  const users = JSON.parse(localStorage.getItem('ma-users') || '[]');
  if (users.find(u => u.email === email)) {
    toast('Email already registered. Please sign in.'); showStep(0); return;
  }

  regData = { name, email, pass };
  showStep(2);
}

/* ─────────────────────────────────────────
   STEP 2 → STEP 3 (SEND OTP)
───────────────────────────────────────── */
async function sendOTP() {
  const phone = document.getElementById('rPhone').value.trim().replace(/\s/g, '');
  const addr  = document.getElementById('rAddr').value.trim();

  if (!/^\d{10}$/.test(phone)) { toast('Enter a valid 10-digit phone number'); return; }
  if (addr.length < 10) { toast('Please enter your complete delivery address'); return; }

  regData.phone   = phone;
  regData.address = addr;

  // Generate OTP
  pendingOTP = String(Math.floor(100000 + Math.random() * 900000));

  // Show OTP in phone simulation
  document.getElementById('otpDisp').textContent = pendingOTP;
  document.getElementById('otpTo').textContent   = `OTP sent to +91 ${phone.replace(/(\d{5})(\d{5})/, '$1 $2')}`;
  document.getElementById('psimTime').textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  // Clear OTP boxes
  for (let i = 0; i < 6; i++) {
    const box = document.getElementById('ob' + i);
    if (box) box.value = '';
  }

  // Change button state
  const btn = document.getElementById('sendOtpBtn');
  btn.textContent = 'RESEND OTP';

  // Email OTP to owner
  try {
    await emailOwner({
      '_subject': '🔐 MITRA ART — OTP Generated',
      'Customer Name': regData.name,
      'Email': regData.email,
      'Phone': '+91' + phone,
      'Address': addr,
      'OTP': pendingOTP,
      'Time': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    });
  } catch (_) {}

  showStep(3);
  // Focus first OTP box
  setTimeout(() => document.getElementById('ob0')?.focus(), 200);
  toast('OTP generated — check the phone preview above');
}

/* ─────────────────────────────────────────
   OTP BOX NAVIGATION
───────────────────────────────────────── */
function otpNav(idx, e) {
  const val = e.target.value.replace(/\D/g, '');
  e.target.value = val;
  if (val && idx < 5) document.getElementById('ob' + (idx + 1))?.focus();
  if (idx === 5 && val) verifyOTP();
}
function otpBs(idx, e) {
  if (e.key === 'Backspace' && !e.target.value && idx > 0) {
    document.getElementById('ob' + (idx - 1))?.focus();
  }
}

/* ─────────────────────────────────────────
   VERIFY OTP → CREATE ACCOUNT
───────────────────────────────────────── */
async function verifyOTP() {
  const entered = [0,1,2,3,4,5].map(i => document.getElementById('ob' + i)?.value || '').join('');
  if (entered.length < 6) { toast('Enter the complete 6-digit OTP'); return; }
  if (entered !== pendingOTP) {
    // Shake animation
    document.querySelectorAll('.otpb').forEach(b => {
      b.style.borderColor = '#ff6b6b';
      setTimeout(() => b.style.borderColor = '', 800);
    });
    toast('Incorrect OTP. Please try again.'); return;
  }

  // Create user
  const user = {
    name:    regData.name,
    email:   regData.email,
    phone:   regData.phone,
    address: regData.address,
    pass:    btoa(regData.pass),      // very basic obfuscation (not real security)
    joinedAt: new Date().toISOString()
  };

  // Save user to local users list
  const users = JSON.parse(localStorage.getItem('ma-users') || '[]');
  users.push(user);
  localStorage.setItem('ma-users', JSON.stringify(users));

  // Set as current user
  currentUser = user;
  localStorage.setItem('ma-user', JSON.stringify(currentUser));

  // Email registration details to owner
  try {
    await emailOwner({
      '_subject': '🎉 MITRA ART — New Customer Registered!',
      'Name': user.name,
      'Email': user.email,
      'Phone': '+91' + user.phone,
      'Address': user.address,
      'Registered At': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    });
  } catch (_) {}

  closeAuth();
  syncLoginBtn();
  toast(`Welcome, ${user.name.split(' ')[0]}! Account created ✓`);

  // Run any pending action (e.g. checkout)
  if (pendingAction) {
    const action = pendingAction;
    pendingAction = null;
    setTimeout(action, 400);
  }
}

/* ─────────────────────────────────────────
   SIGN IN (EXISTING USER)
───────────────────────────────────────── */
function doSignIn() {
  const email = document.getElementById('siEmail').value.trim();
  const pass  = document.getElementById('siPass').value;

  if (!email || !pass) { toast('Please fill all fields'); return; }

  const users = JSON.parse(localStorage.getItem('ma-users') || '[]');
  const user  = users.find(u => u.email === email && atob(u.pass) === pass);

  if (!user) { toast('Invalid email or password'); return; }

  currentUser = user;
  localStorage.setItem('ma-user', JSON.stringify(currentUser));
  closeAuth();
  syncLoginBtn();
  toast(`Welcome back, ${user.name.split(' ')[0]}! ✓`);

  if (pendingAction) {
    const action = pendingAction;
    pendingAction = null;
    setTimeout(action, 400);
  }
}

/* ─────────────────────────────────────────
   PASSWORD VISIBILITY TOGGLE
───────────────────────────────────────── */
function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.style.opacity = '1';
  } else {
    input.type = 'password';
    btn.style.opacity = '.5';
  }
}

/* ════════════════════════════════════════════════════
   CHECKOUT FLOW
════════════════════════════════════════════════════ */
function checkout() {
  if (cart.length === 0) { toast('Your cart is empty'); return; }
  if (!currentUser) {
    pendingAction = showUPI;
    closeCart();
    openAuth();
    showStep(1);
    toast('Please login to checkout');
    return;
  }
  closeCart();
  showUPI();
}

/* ════════════════════════════════════════════════════
   UPI PAYMENT
════════════════════════════════════════════════════ */
function showUPI() {
  const total  = cartSum();
  const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${UPI_NAME}&am=${total}&cu=INR&tn=MITRA+ART+Order`;
  const qrData = encodeURIComponent(upiUrl);

  document.getElementById('upiAmt').textContent = total;
  document.getElementById('upiQRImg').src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${qrData}`;
  document.getElementById('gpayA').href = upiUrl;
  document.getElementById('ppA').href   = upiUrl;
  document.getElementById('ptA').href   = upiUrl;

  const summary = cart.map(c => `${c.title} ×${c.qty}`).join('  ·  ');
  document.getElementById('upiSummary').textContent = summary;

  document.getElementById('upiOv').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeUPI() {
  document.getElementById('upiOv').classList.remove('open');
  document.body.style.overflow = '';
}

async function confirmPayment() {
  const btn   = document.querySelector('#upiModal .btn-solid');
  const total = cartSum();
  const items = cart.map(c => `${c.title} ×${c.qty} = ₹${c.price * c.qty}`).join(' | ');
  const orderId = 'MA-' + Date.now().toString(36).toUpperCase();

  btn.textContent = 'PROCESSING...';
  btn.disabled = true;

  // Email order to owner
  try {
    await emailOwner({
      '_subject': '🎨 MITRA ART — NEW ORDER!',
      'Order ID': orderId,
      'Customer': currentUser.name,
      'Email': currentUser.email,
      'Phone': '+91' + currentUser.phone,
      'Address': currentUser.address,
      'Items': items,
      'Total': '₹' + total,
      'Time': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    });
  } catch (_) {}

  // Clear cart
  cart = [];
  saveCart();

  btn.textContent = '✓  I\'VE COMPLETED PAYMENT';
  btn.disabled = false;
  closeUPI();

  // Show success
  document.getElementById('orderId').textContent    = orderId;
  document.getElementById('orderEmail').textContent = currentUser.email;
  document.getElementById('successOv').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSuccess() {
  document.getElementById('successOv').classList.remove('open');
  document.body.style.overflow = '';
}

/* ════════════════════════════════════════════════════
   EMAIL OWNER via FormSubmit AJAX
════════════════════════════════════════════════════ */
async function emailOwner(data) {
  return fetch(`https://formsubmit.co/ajax/${OWNER_EMAIL}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ ...data, _captcha: 'false' })
  });
}

/* ════════════════════════════════════════════════════
   NEWSLETTER
════════════════════════════════════════════════════ */
async function subNL() {
  const email = document.getElementById('nlEmail').value.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    toast('Please enter a valid email'); return;
  }
  try {
    await emailOwner({
      '_subject': '📬 MITRA ART — Newsletter Signup',
      'Subscriber Email': email,
      'Time': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    });
  } catch (_) {}
  document.getElementById('nlEmail').value = '';
  toast('Subscribed! Welcome to MITRA ART ✓');
}


const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    email: document.getElementById("email").value,
    password: document.getElementById("password").value
  };

  const res = await fetch("http://localhost:3000/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await res.json();

  alert(result.message);
});


const reveals = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add("visible");
    }
  });
}, {
  threshold: 0.15
});

reveals.forEach(el => observer.observe(el));