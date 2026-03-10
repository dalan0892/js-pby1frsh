import './style.css';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const CART_KEY = 'bookHaven_cart';
const ORDER_KEY = 'bookHaven_orderProcessed';
const FORM_KEY = 'bookHaven_submissions';

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());

function setActiveNav() {
  const path = location.pathname.split('/').pop() || 'index.html';
  $$('nav a').forEach((a) => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });
}

function initSubscribe() {
  const form = $('#subscribeForm');
  if (!form) return;
  const input = $('#subscribeEmail');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = (input.value || '').trim();
    if (!email) return alert('Please enter your email address.');
    if (!isValidEmail(email))
      return alert('Please enter a valid email address.');
    alert('Thank you for subscribing!');
    form.reset();
  });
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function setOrderProcessed(v) {
  sessionStorage.setItem(ORDER_KEY, v ? 'true' : 'false');
}
function isOrderProcessed() {
  return sessionStorage.getItem(ORDER_KEY) === 'true';
}

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

function initGallery() {
  if (sessionStorage.getItem(ORDER_KEY) === null) setOrderProcessed(false);

  $$('[data-add-to-cart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = {
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: Number(btn.dataset.price || 0),
      };
      const cart = loadCart();
      cart.push(item);
      saveCart(cart);
      alert('Item added.');
    });
  });

  const openBtn = $('#viewCartBtn');
  const backdrop = $('#cartBackdrop');
  if (!openBtn || !backdrop) return;

  const closeBtn = $('#cartCloseBtn');
  const clearBtn = $('#clearCartBtn');
  const processBtn = $('#processOrderBtn');

  function renderCart() {
    const cart = loadCart();
    const list = $('#cartList');
    const totalEl = $('#cartTotal');
    const emptyEl = $('#cartEmptyMsg');

    list.innerHTML = '';
    if (cart.length === 0) {
      emptyEl.style.display = 'block';
      totalEl.textContent = money(0);
      return;
    }
    emptyEl.style.display = 'none';

    let total = 0;
    cart.forEach((it) => {
      total += it.price;
      const row = document.createElement('div');
      row.className = 'card';
      row.style.marginBottom = '10px';
      row.innerHTML = `<strong>${it.name}</strong><div class="muted">${money(
        it.price
      )}</div>`;
      list.appendChild(row);
    });
    totalEl.textContent = money(total);
  }

  function open() {
    renderCart();
    backdrop.style.display = 'flex';
  }
  function close() {
    backdrop.style.display = 'none';
  }

  openBtn.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  clearBtn?.addEventListener('click', () => {
    saveCart([]);
    setOrderProcessed(false);
    alert('Cart is cleared!');
    renderCart();
  });

  processBtn?.addEventListener('click', () => {
    const cart = loadCart();
    if (cart.length === 0) return alert('Your cart is empty.');
    if (isOrderProcessed()) return alert('Your order is already processed.');
    setOrderProcessed(true);
    alert('Thank you for your order!');
  });
}

function loadSubmissions() {
  try {
    return JSON.parse(localStorage.getItem(FORM_KEY)) || [];
  } catch {
    return [];
  }
}
function saveSubmissions(list) {
  localStorage.setItem(FORM_KEY, JSON.stringify(list));
}

function initAbout() {
  const form = $('#contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = ($('#name').value || '').trim();
    const email = ($('#email').value || '').trim();
    const type = $('#type').value;
    const message = ($('#message').value || '').trim();

    if (!name) return alert('Name is required.');
    if (!email) return alert('Email is required.');
    if (!isValidEmail(email))
      return alert('Please enter a valid email address.');
    if (!message) return alert('Message is required.');

    const record = {
      createdAt: new Date().toISOString(),
      name,
      email,
      type,
      message,
    };
    const list = loadSubmissions();
    list.push(record);
    saveSubmissions(list);

    alert(`Thank you for your message, ${name}!`);
    form.reset();
  });

  $('#clearFormBtn')?.addEventListener('click', () => {
    form.reset();
    alert('Form cleared.');
  });
}

function boot() {
  setActiveNav();
  initSubscribe();

  const page = document.body.dataset.page;
  if (page === 'gallery') initGallery();
  if (page === 'about') initAbout();
}

boot();
