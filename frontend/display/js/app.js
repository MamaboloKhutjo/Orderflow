/* Customer display: reads the same order data as the Station and updates live. */
const $ = id => document.getElementById(id);
const label = { new: 'Waiting for the kitchen', preparing: 'Accepted, being made', ready: 'Collect at counter' };
const empty = { new: 'No new orders', preparing: 'Nothing being prepared', ready: 'Nothing ready yet' };
let seenReady = null; // ids already ready on the last render, so only new arrivals pulse

function render() {
  const orders = OrderStore.all();
  const nowReady = new Set();

  ['new', 'preparing', 'ready'].forEach(s => {
    const list = orders.filter(o => o.status === s)
      .sort((a, b) => (s === 'ready' ? b.t.ready - a.t.ready : a.t.placed - b.t.placed));
    $('s-' + s).innerHTML = list.map(o => {
      if (s === 'ready') nowReady.add(o.id);
      const pulse = s === 'ready' && seenReady && !seenReady.has(o.id) ? ' just-ready' : '';
      return `<div class="slip-d${pulse}"><div class="n"><i>#</i>${o.id}</div><div class="s">${label[s]}</div></div>`;
    }).join('') || `<div class="empty">${empty[s]}</div>`;
  });
  seenReady = nowReady;
}

OrderStore.subscribe(render);
setInterval(() => { $('clock').textContent = new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false }); }, 1000);
$('clock').textContent = new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false });
render();
