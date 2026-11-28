/* Admin overview: live counts, average stage times and recent activity from the shared demo store. */
const $ = id => document.getElementById(id);
const tagLabel = { new: 'Incoming', preparing: 'Preparing', ready: 'Ready', collected: 'Collected' };

function avg(pairs) {
  const d = pairs.filter(([a, b]) => a != null && b != null).map(([a, b]) => b - a);
  if (!d.length) return '–';
  const m = d.reduce((x, y) => x + y, 0) / d.length / 60000;
  return m < 1 ? 'Under 1 min' : Math.round(m) + ' min';
}

function render() {
  const orders = OrderStore.all();
  ['new', 'preparing', 'ready', 'collected'].forEach(s => { $('t-' + s).textContent = orders.filter(o => o.status === s).length; });

  $('avg-accept').textContent = avg(orders.map(o => [o.t.placed, o.t.accepted]));
  $('avg-prep').textContent = avg(orders.map(o => [o.t.accepted, o.t.ready]));
  $('avg-wait').textContent = avg(orders.map(o => [o.t.ready, o.t.collected]));

  const last = o => o.t.collected || o.t.ready || o.t.accepted || o.t.placed;
  $('roll').innerHTML = orders.slice().sort((a, b) => last(b) - last(a)).slice(0, 10).map(o => `
    <li>
      <span class="id">#${o.id}</span>
      <span class="what">${o.items.map(i => `${i.q} × ${OF.esc(i.n)}`).join(', ')}</span>
      <span class="tag ${o.status}">${tagLabel[o.status]}</span>
      <span class="when">${OF.ago(last(o))}</span>
    </li>`).join('');
  $('roll-date').textContent = new Date().toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

$('reset').onclick = () => { if (confirm('Reset all demo orders to the starting set?')) OrderStore.reset(); };
OrderStore.subscribe(render);
setInterval(render, 30000);
render();
