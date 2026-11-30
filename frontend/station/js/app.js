/* Station: kitchen tickets + collection desk in one screen. */
const $ = id => document.getElementById(id);
const fresh = { printed: new Set(), stamped: new Set() }; // ids that should animate once

/* ---------- tickets ---------- */
function itemsHtml(o) {
  return o.items.map(i => `<li><b>${i.q}</b><span>${OF.esc(i.n)}</span></li>`).join('');
}

function stampHtml(o) {
  const slam = fresh.stamped.has(o.id) ? ' slam' : '';
  if (o.status === 'preparing') return `<div class="stamp-row"><div class="stamp${slam}">Accepted<small>${OF.clock(o.t.accepted)}</small></div></div>`;
  if (o.status === 'ready') return `<div class="stamp-row"><div class="stamp ready${slam}">Ready<small>${OF.clock(o.t.ready)}</small></div></div>`;
  return '';
}

function ticketHtml(o) {
  const waiting = o.status === 'new';
  const mins = OF.mins(o.status === 'ready' ? o.t.ready : o.t.placed);
  const late = o.status !== 'ready' && mins >= 8;
  const label = o.status === 'ready' ? 'Waiting' : 'Placed';

  let foot;
  if (o.status === 'new') {
    foot = `<button class="btn accept" type="button" data-act="accept" data-id="${o.id}">Accept order</button>`;
  } else if (o.status === 'preparing') {
    foot = `<button class="btn" type="button" data-act="ready" data-id="${o.id}">Mark ready</button>`;
  } else {
    foot = `<span class="t-note">Write <b>#${o.id}</b> on the package</span>
            <button class="btn" type="button" data-act="desk" data-id="${o.id}" style="flex:none">To desk</button>`;
  }

  return `
  <article class="ticket is-${o.status}${fresh.printed.has(o.id) ? ' print-in' : ''}" aria-label="Order ${o.id}">
    <div class="paper">
      <div class="t-head">
        <div class="t-num"><i>#</i>${o.id}</div>
        <div class="t-time"><b>${OF.clock(o.t.placed)}</b>
          <span class="${late ? 'over' : ''}">${label} <span data-since="${o.status === 'ready' ? o.t.ready : o.t.placed}">${mins}</span> min</span>
        </div>
      </div>
      <div class="perf"></div>
      <ul class="t-items">${itemsHtml(o)}</ul>
      ${stampHtml(o)}
      <div class="perf"></div>
      <div class="t-foot">${foot}</div>
    </div>
  </article>`;
}

/* ---------- render ---------- */
function render() {
  const orders = OrderStore.all();
  // oldest first so the longest-waiting ticket sits at the top
  const by = s => orders.filter(o => o.status === s).sort((a, b) => a.t.placed - b.t.placed);

  const empty = { new: 'No new orders', preparing: 'Nothing in the kitchen', ready: 'Nothing waiting' };
  ['new', 'preparing', 'ready'].forEach(s => {
    const list = by(s);
    $('l-' + s).innerHTML = list.map(ticketHtml).join('') || `<div class="empty">${empty[s]}</div>`;
    $('c-' + s).textContent = list.length;
  });
  fresh.printed.clear();
  fresh.stamped.clear();

  renderDesk(orders);
}

function renderDesk(orders) {
  const ready = orders.filter(o => o.status === 'ready').sort((a, b) => a.t.ready - b.t.ready);
  $('chips').innerHTML = ready.map(o => `<button class="chip" type="button" data-fill="${o.id}">#${o.id}</button>`).join('')
    || '<p class="muted">No orders ready yet.</p>';

  const done = orders.filter(o => o.status === 'collected').sort((a, b) => b.t.collected - a.t.collected).slice(0, 4);
  $('log').innerHTML = done.map(o => `<li><b>#${o.id}</b><span>${OF.clock(o.t.collected)}</span></li>`).join('')
    || '<li><span>Nothing handed over yet</span></li>';
}

/* ---------- ticket actions ---------- */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-act],[data-fill]');
  if (!btn) return;

  if (btn.dataset.fill) return fillDesk(btn.dataset.fill);

  const id = btn.dataset.id;
  if (btn.dataset.act === 'accept') { fresh.stamped.add(id); OrderStore.advance(id, 'preparing').catch(err => alert(err.message)); }
  if (btn.dataset.act === 'ready') { fresh.stamped.add(id); OrderStore.advance(id, 'ready').catch(err => alert(err.message)); }
  if (btn.dataset.act === 'desk') fillDesk(id);
});

/* ---------- collection desk ---------- */
function fillDesk(id) {
  $('num').value = id;
  check(id);
  $('result').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function check(id) {
  const o = OrderStore.find(id);
  let html;
  if (o && o.status === 'ready') {
    html = `<div class="ticket slip ok"><div class="paper">
      <h4>Order #${o.id} is ready</h4>
      <p>Check the package says #${o.id}, then hand it over.</p>
      <ul>${o.items.map(i => `<li>${i.q} × ${OF.esc(i.n)}</li>`).join('')}</ul>
      <button class="btn" type="button" data-handover="${o.id}">Confirm handover</button>
    </div></div>`;
  } else if (o && o.status === 'collected') {
    html = `<div class="ticket slip bad"><div class="paper">
      <h4>Already collected</h4>
      <p>#${o.id} was handed over at ${OF.clock(o.t.collected)}. Ask to see the customer's receipt.</p>
      <div class="stamp abs done">Collected</div>
    </div></div>`;
  } else if (o) {
    const where = o.status === 'new' ? 'has not been accepted yet' : 'is still being prepared';
    html = `<div class="ticket slip bad"><div class="paper">
      <h4>Not ready yet</h4>
      <p>#${o.id} ${where}. Ask the customer to wait for their number on the display.</p>
    </div></div>`;
  } else {
    html = `<div class="ticket slip bad"><div class="paper">
      <h4>No order #${OF.esc(id || '—')}</h4>
      <p>Check the receipt number and try again.</p>
    </div></div>`;
  }
  $('result').innerHTML = html;
}

$('verify-form').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('num').value.trim().padStart(4, '0');
  check(v);
});

$('num').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); });

$('result').addEventListener('click', e => {
  const b = e.target.closest('[data-handover]');
  if (!b) return;
  const id = b.dataset.handover;
  OrderStore.advance(id, 'collected').then(() => { $('result').innerHTML = `<div class="ticket slip ok"><div class="paper">
    <h4>Order #${id} handed over</h4><p>Marked as collected at ${OF.clock(Date.now())}.</p>
    <div class="stamp abs done slam">Collected</div></div></div>`;
  $('num').value = '';
  $('num').focus();
  }).catch(err => alert(err.message));
});

/* ---------- live updates ---------- */
OrderStore.subscribe(render);

function tick() {
  $('clock').textContent = new Date().toLocaleTimeString('en-ZA', { hour12: false });
  document.querySelectorAll('[data-since]').forEach(el => { el.textContent = OF.mins(+el.dataset.since); });
}
setInterval(tick, 1000);

render();
tick();
