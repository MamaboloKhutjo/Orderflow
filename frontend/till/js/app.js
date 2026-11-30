/* Till (POS stand-in): the cashier taps what the customer asks for, takes payment, and the paid
   order goes to the kitchen. In production the real POS does this and OrderFlow receives each paid
   sale through OrderStore.receive(). */
const $ = id => document.getElementById(id);
const rand = n => 'R ' + n.toFixed(2);
const cart = new Map(); // id -> { item, q }
let activeCat = 0;
let resetTimer = null;

/* ---------- menu ---------- */
function renderCats() {
  $('cats').innerHTML = MENU.map((c, i) =>
    `<button type="button" class="cat" data-cat="${i}" aria-pressed="${i === activeCat}">${OF.esc(c.cat)}</button>`).join('');
}

function renderItems() {
  $('items').innerHTML = MENU[activeCat].items.map(it => {
    const q = cart.has(it.id) ? cart.get(it.id).q : 0;
    return `<button type="button" class="item${q ? ' has' : ''}" data-add="${it.id}">
      <span class="item-top">
        <span class="item-name">${OF.esc(it.n)}</span>
        ${it.img ? `<img class="item-img" src="${it.img}" alt="" loading="lazy" width="80" height="80">` : ''}
      </span>
      <span class="item-desc">${OF.esc(it.d)}</span>
      <span class="item-foot"><b>${rand(it.p)}</b><span class="add">${q ? q + ' in order' : 'Add'}</span></span>
    </button>`;
  }).join('');
}

/* ---------- basket ---------- */
const total = () => [...cart.values()].reduce((s, l) => s + l.item.p * l.q, 0);

function renderCart() {
  const lines = [...cart.values()];
  $('lines').innerHTML = lines.map(({ item, q }) => `
    <li>
      <div class="qty" role="group" aria-label="${OF.esc(item.n)} quantity">
        <button type="button" data-dec="${item.id}" aria-label="Remove one ${OF.esc(item.n)}">−</button>
        <b>${q}</b>
        <button type="button" data-add="${item.id}" aria-label="Add one ${OF.esc(item.n)}">+</button>
      </div>
      <span class="ln">${OF.esc(item.n)}</span>
      <span class="lp">${rand(item.p * q)}</span>
    </li>`).join('') || '<li class="blank">Tap an item to start your order.</li>';

  $('total').textContent = rand(total());
  $('pay').disabled = !lines.length;
  $('pay').textContent = lines.length ? `Payment received ${rand(total())}` : 'Payment received';
  $('clear').hidden = !lines.length;
  renderItems();
}

function add(id) {
  const item = MENU.flatMap(c => c.items).find(i => i.id === id);
  const l = cart.get(id);
  cart.set(id, { item, q: (l ? l.q : 0) + 1 });
  renderCart();
}
function dec(id) {
  const l = cart.get(id);
  if (!l) return;
  if (l.q <= 1) cart.delete(id); else l.q -= 1;
  renderCart();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-dec],[data-cat]');
  if (!t) return;
  if (t.dataset.add) add(t.dataset.add);
  else if (t.dataset.dec) dec(t.dataset.dec);
  else { activeCat = +t.dataset.cat; renderCats(); renderItems(); }
});
$('clear').onclick = () => { cart.clear(); renderCart(); };

/* ---------- screens ---------- */
function show(name) {
  ['menu', 'receipt'].forEach(s => { $('screen-' + s).hidden = s !== name; });
  window.scrollTo(0, 0);
}

$('pay').onclick = checkout;

/* ---------- payment received: the paid order goes to the kitchen ---------- */
async function checkout() {
  const lines = [...cart.values()].map(({ item, q }) => ({ q, n: item.n, p: item.p }));
  try {
    const order = await OrderStore.receive({ items: lines });
    showReceipt(order);
    cart.clear();
    renderCart();
  } catch (err) {
    alert("Order could not be sent to the kitchen: " + (err.message || "API connection failed"));
  }
}

function showReceipt(o) {
  // Not a receipt: the POS prints the customer's receipt. This only confirms what the kitchen got.
  $('receipt').innerHTML = `
    <div class="r-label">Sent to kitchen at ${OF.clock(o.t.placed)}</div>
    <div class="r-num"><i>#</i>${o.id}</div>
    <div class="r-rule"></div>
    <ul class="r-lines">${o.items.map(i => `<li><span>${i.q} × ${OF.esc(i.n)}</span></li>`).join('')}</ul>`;
  $('done-num').textContent = '#' + o.id;
  show('receipt');


  // return to the menu for the next customer
  let left = 30;
  clearInterval(resetTimer);
  $('again').textContent = `Next customer (${left})`;
  resetTimer = setInterval(() => {
    left -= 1;
    $('again').textContent = `Next customer (${left})`;
    if (left <= 0) reset();
  }, 1000);
}

function reset() {
  clearInterval(resetTimer);
  cart.clear();
  activeCat = 0;
  renderCats();
  renderCart();
  show('menu');
}
$('again').onclick = reset;

renderCats();
renderCart();
