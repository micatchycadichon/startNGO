// Simple JS for inventory, store, booking, and nav
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile nav
const toggle = document.querySelector('.nav-toggle');
const headerNav = document.querySelector('.site-header nav');
if (toggle && headerNav) {
  toggle.addEventListener('click', () => {
    const open = headerNav.style.display === 'flex';
    headerNav.style.display = open ? 'none' : 'flex';
    toggle.setAttribute('aria-expanded', String(!open));
  });
}

// Load data
async function loadJSON(path){
  const res = await fetch(path);
  return await res.json();
}

function priceMatch(price, range){
  if(!range) return true;
  const [min,max] = range.split('-').map(Number);
  return price >= min && price <= max;
}

function renderInventory(list){
  const grid = document.getElementById('inventoryGrid');
  grid.innerHTML = '';
  list.forEach(car => {
    const el = document.createElement('article');
    el.className = 'card car';
    el.innerHTML = `
      <img src="${car.image}" alt="${car.year} ${car.make} ${car.model}">
      <h3>${car.year} ${car.make} ${car.model}</h3>
      <p class="muted">${car.mileage.toLocaleString()} mi • ${car.transmission} • ${car.drivetrain}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">
        <span class="price">$${car.price.toLocaleString()}</span>
        <span class="badge">VIN: ${car.vin}</span>
      </div>
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn btn-ghost" href="mailto:info@micatchy.com?subject=${encodeURIComponent('Interest in ' + car.year + ' ' + car.make + ' ' + car.model)}">Mande Info</a>
        <a class="btn btn-primary" href="#contact">Achte</a>
      </div>
    `;
    grid.appendChild(el);
  });
}

function renderStore(list){
  const grid = document.getElementById('storeGrid');
  grid.innerHTML = '';
  list.forEach(item => {
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML = `
      <h3>${item.name}</h3>
      <p class="muted">${item.desc}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">
        <span class="price">$${item.price.toFixed(2)}</span>
        <a class="btn btn-primary" href="#">Achte</a>
      </div>
    `;
    grid.appendChild(el);
  });
}

function initFilters(inventory){
  const q = document.getElementById('search');
  const p = document.getElementById('price');
  function apply(){
    const term = (q.value || '').toLowerCase();
    const range = p.value;
    const filtered = inventory.filter(c => {
      const text = `${c.make} ${c.model} ${c.year} ${c.type}`.toLowerCase();
      return text.includes(term) && priceMatch(c.price, range);
    });
    renderInventory(filtered);
  }
  q.addEventListener('input', apply);
  p.addEventListener('change', apply);
  apply();
}

// Booking form
const bookingForm = document.getElementById('bookingForm');
const whatsApp = document.getElementById('whatsAppLink');
const modal = document.getElementById('modal');

function updateWhatsApp(){
  if(!bookingForm || !whatsApp) return;
  const data = Object.fromEntries(new FormData(bookingForm).entries());
  const msg = `Rezèvasyon transpò:%0A%0ANon: ${data.name||''}%0ATel: ${data.phone||''}%0APran: ${data.pickup||''}%0ADepoze: ${data.dropoff||''}%0ADat: ${data.date||''} ${data.time||''}%0ANòt: ${data.notes||''}`;
  // Replace with your WhatsApp number
  const phone = '13470000000';
  whatsApp.href = `https://wa.me/${phone}?text=${msg}`;
}

if (bookingForm){
  bookingForm.addEventListener('input', updateWhatsApp);
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    updateWhatsApp();
    // Simulate submit
    if (modal){
      modal.setAttribute('aria-hidden','false');
    }
  });
}

document.addEventListener('click', (e) => {
  if (e.target && e.target.matches('[data-close]')){
    modal.setAttribute('aria-hidden','true');
  }
});

// Start
(async () => {
  try {
    const [inventory, store] = await Promise.all([
      loadJSON('data/inventory.json'),
      loadJSON('data/store.json')
    ]);
    renderStore(store);
    initFilters(inventory);
  } catch (e) {
    console.error('Data load error', e);
  }
})();
