const PRICE = 35000;
const foods = [
  { id: 'osh', name: 'To‘y palovi', text: 'To‘y usulidagi palov', cat: ['milliy', 'gosht'] },
  { id: 'norin', name: 'Norin', text: 'Go‘sht va qo‘l xamiri', cat: ['milliy', 'gosht'] },
  { id: 'gulyas', name: 'Gulyash', text: 'Sousli go‘sht, pyure bilan', cat: ['gosht'] },
  { id: 'kotlet', name: 'Kotlet assorti', text: 'Ikki xil kotlet, guruch va pyure', cat: ['gosht'] },
  { id: 'langet', name: 'Langet', text: 'Pishloqli langet, fri va guruch', cat: ['gosht'] }
];
const $ = s => document.querySelector(s);
const cart = {};
const money = n => n.toLocaleString('ru-RU') + ' so‘m';

function renderMenu(filter = 'all') {
  $('#list').innerHTML = foods
    .filter(f => filter === 'all' || f.cat.includes(filter))
    .map(f => `<article class="card"><img src="img/${f.id}.webp" alt="${f.name}" loading="lazy">
      <h3>${f.name}</h3><p>${f.text}</p><span class="price">${money(PRICE)}</span>
      <button class="btn" data-add="${f.id}">Savatga qo‘shish</button></article>`).join('');
}

function change(id, step) {
  cart[id] = (cart[id] || 0) + step;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function renderCart() {
  const ids = Object.keys(cart);
  const count = ids.reduce((sum, id) => sum + cart[id], 0);
  $('#cart').innerHTML = ids.map(id => {
    const name = foods.find(f => f.id === id).name;
    return `<li><span>${name}</span><span>
      <button data-id="${id}" data-step="-1" aria-label="${name}: kamaytirish">−</button>${cart[id]}
      <button data-id="${id}" data-step="1" aria-label="${name}: ko‘paytirish">+</button></span></li>`;
  }).join('') || '<li>Savat bo‘sh. Menyudan taom qo‘shing.</li>';
  $('#count').textContent = count;
  $('#total').textContent = money(count * PRICE);
  $('#out').hidden = true;
  $('#msg').textContent = '';
}

document.addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.add) {
    change(t.dataset.add, 1);
    t.textContent = 'Qo‘shildi ✓';
    setTimeout(() => t.textContent = 'Savatga qo‘shish', 1000);
  }
  if (t.dataset.step) change(t.dataset.id, Number(t.dataset.step));
  if (t.dataset.f) {
    document.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b === t));
    renderMenu(t.dataset.f);
  }
  if (t.closest('#nav a')) $('#nav').classList.remove('open');
});

$('#burger').onclick = () => $('#burger').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));

let picked = foods[0];
$('#random').onclick = () => {
  const others = foods.filter(f => f !== picked);
  picked = others[Math.floor(Math.random() * others.length)];
  $('#pImg').src = `img/${picked.id}.webp`;
  $('#pName').textContent = picked.name;
};
$('#pAdd').onclick = () => {
  change(picked.id, 1);
  $('#savat').scrollIntoView();
};

$('#send').onclick = async () => {
  const ids = Object.keys(cart);
  const addr = $('#addr').value.trim();
  const tel = $('#tel').value.trim();
  if (!ids.length || !addr || !tel) {
    $('#msg').textContent = 'Taom qo‘shing, manzil va telefonni yozing.';
    return;
  }
  const text = 'Buyurtma:\n' +
    ids.map(id => `${foods.find(f => f.id === id).name} x ${cart[id]}`).join('\n') +
    `\nJami: ${$('#total').textContent}\nManzil: ${addr}\nTelefon: ${tel}`;
  $('#out').value = text;
  $('#out').hidden = false;
  window.open('https://t.me/rizq_delivery_bot', '_blank', 'noopener');
  try {
    await navigator.clipboard.writeText(text);
    $('#msg').textContent = 'Nusxalandi. Botga joylab yuboring.';
  } catch {
    $('#msg').textContent = 'Quyidagi matnni nusxalab, botga yuboring.';
  }
};

function bulk() {
  const n = Math.max(0, Math.floor(Number($('#people').value) || 0));
  $('#bulk').innerHTML = `${n} kishi: <b>${money(n * PRICE)}</b>`;
}
$('#people').oninput = bulk;

$('#year').textContent = new Date().getFullYear();
renderMenu();
renderCart();
bulk();
