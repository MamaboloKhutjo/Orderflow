/* Admin overview: live counts, average stage times and staff activity from the demo store. */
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
  const events = orders.flatMap(o => (o.events && o.events.length ? o.events : [{
    at: last(o), action: 'Existing demo activity', actor: { name: 'Before staff sign-in was added' }
  }]).map(event => ({ order: o, event })))
    .sort((a, b) => b.event.at - a.event.at).slice(0, 15);
  $('roll').innerHTML = events.map(({ order: o, event }) => `
    <li>
      <span class="id">#${o.id}</span>
      <span class="what">${OF.esc(event.action)}<small>${OF.esc(event.actor && event.actor.name || 'Unknown staff')} · ${o.items.map(i => `${i.q} × ${OF.esc(i.n)}`).join(', ')}</small></span>
      <span class="tag ${o.status}">${tagLabel[o.status]}</span>
      <span class="when">${OF.ago(event.at)}</span>
    </li>`).join('');
  $('roll-date').textContent = new Date().toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

$('reset').onclick = () => { if (confirm('Reset all demo orders to the starting set?')) OrderStore.reset(); };
OrderStore.subscribe(render);
setInterval(render, 30000);
render();
