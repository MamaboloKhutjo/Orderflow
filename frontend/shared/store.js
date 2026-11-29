/* OrderFlow demo store.
   Keeps orders in localStorage so the Station, Display and Admin apps stay in sync
   when they are served from the same origin (e.g. VS Code Live Server).
   If storage is blocked (some file:// setups), each app falls back to its own in-memory copy.
   Replace this file with real API calls when the backend exists. */
(function () {
  const KEY = 'orderflow.demo.v1';
  const MENU = [
    ['Panya-Panya', 'Dawg', 'Sebolai', 'Chicken Shawarma', 'Worsroll and Chips', 'Vienna Wrap'],
    ['Small Chips', 'Medium Chips', 'Special Garlic', 'Coffee', 'Tea']
  ];
  const min = 60 * 1000;
  let memory = null;
  const listeners = new Set();

  function seed() {
    const now = Date.now();
    const o = (id, items, status, placedAgo, acceptedAgo, readyAgo, collectedAgo) => ({
      id, items, status,
      t: {
        placed: now - placedAgo * min,
        accepted: acceptedAgo != null ? now - acceptedAgo * min : null,
        ready: readyAgo != null ? now - readyAgo * min : null,
        collected: collectedAgo != null ? now - collectedAgo * min : null
      }
    });
    return [
      o('0146', [{ q: 1, n: 'Worsroll' }, { q: 1, n: 'Coffee' }], 'new', 0.5),
      o('0145', [{ q: 2, n: 'Sebolai' }, { q: 2, n: 'Small Chips' }, { q: 2, n: 'Tea' }], 'new', 2),
      o('0143', [{ q: 1, n: 'Sebolai' }, { q: 2, n: 'Tea' }], 'preparing', 6, 5),
      o('0142', [{ q: 2, n: 'Dawg' }, { q: 1, n: 'Small Chips' }], 'preparing', 9, 8),
      o('0144', [{ q: 3, n: 'Chicken Shawarma' }], 'ready', 12, 11, 2),
      o('0141', [{ q: 2, n: 'Panya-Panya' }], 'collected', 20, 19, 12, 8),
      o('0140', [{ q: 1, n: 'Dawg' }, { q: 1, n: 'Coffee' }], 'collected', 27, 26, 19, 15)
    ];
  }

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
      const fresh = seed();
      localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    } catch (e) {
      if (!memory) memory = seed();
      return memory;
    }
  }

  function write(orders) {
    memory = orders;
    try { localStorage.setItem(KEY, JSON.stringify(orders)); } catch (e) { /* in-memory only */ }
    listeners.forEach(fn => fn(orders));
  }

  function currentActor() {
    const session = window.OrderFlowAccess && window.OrderFlowAccess.current();
    return session && session.name ? { name: session.name, role: session.role } : { name: 'POS integration', role: 'system' };
  }

  function activity(action) {
    return { at: Date.now(), action, actor: currentActor() };
  }

  const pick = a => a[Math.floor(Math.random() * a.length)];

  window.OrderStore = {
    all: read,
    byStatus(status) { return read().filter(o => o.status === status); },
    find(id) { return read().find(o => o.id === id); },

    addDemo() {
      const orders = read();
      const next = Math.max(139, ...orders.map(o => +o.id)) + 1;
      const items = [{ q: 1 + Math.floor(Math.random() * 3), n: pick(MENU[0]) }];
      if (Math.random() > 0.3) items.push({ q: 1 + Math.floor(Math.random() * 2), n: pick(MENU[1]) });
      const order = {
        id: String(next).padStart(4, '0'), items, status: 'new',
        t: { placed: Date.now(), accepted: null, ready: null, collected: null },
        events: [activity('Demo order created')]
      };
      write([order, ...orders]);
      return order;
    },

    /* POS INTEGRATION POINT. Call this when the POS reports a PAID sale.
       order = { id?, items: [{q, n, p}], posRef? }
       id    = the POS receipt/order number if it has one (it is what the customer holds and
               what the collection desk matches). If omitted, the next number is generated.
       The order goes straight to the kitchen (status 'new'). */
    receive(order) {
      const session = window.OrderFlowAccess && window.OrderFlowAccess.current();
      if (session && !['till', 'admin'].includes(session.role)) return null;
      const orders = read();
      const id = order.id || String(Math.max(139, ...orders.map(o => +o.id)) + 1).padStart(4, '0');
      if (orders.some(o => o.id === id)) return null; // ignore duplicates from the POS
      const now = Date.now();
      const o = {
        id, items: order.items, status: 'new', posRef: order.posRef || null,
        t: { placed: now, accepted: null, ready: null, collected: null },
        events: [activity('Paid order sent to kitchen')]
      };
      write([o, ...orders]);
      return o;
    },

    // new -> preparing (accepted) -> ready -> collected
    advance(id, to) {
      const orders = read();
      const o = orders.find(x => x.id === id);
      if (!o) return null;
      const expected = { preparing: 'new', ready: 'preparing', collected: 'ready' };
      const session = window.OrderFlowAccess && window.OrderFlowAccess.current();
      if (!session || !['kitchen', 'admin'].includes(session.role) || o.status !== expected[to]) return null;
      const stamp = { preparing: 'accepted', ready: 'ready', collected: 'collected' }[to];
      o.status = to;
      o.t[stamp] = Date.now();
      o.events = o.events || [];
      o.events.push(activity({ preparing: 'Accepted order', ready: 'Marked order ready', collected: 'Confirmed handover' }[to]));
      write(orders);
      return o;
    },

    reset() {
      const session = window.OrderFlowAccess && window.OrderFlowAccess.current();
      if (session && session.role !== 'admin') return false;
      write(seed());
      return true;
    },

    subscribe(fn) {
      listeners.add(fn);
      window.addEventListener('storage', e => { if (e.key === KEY) fn(read()); });
      return () => listeners.delete(fn);
    }
  };

  /* helpers shared by every screen */
  window.OF = {
    clock(ts) {
      return new Date(ts).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false });
    },
    ago(ts) {
      const m = Math.floor((Date.now() - ts) / min);
      return m < 1 ? 'Just now' : m + ' min ago';
    },
    mins(ts) { return Math.max(0, Math.floor((Date.now() - ts) / min)); },
    esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  };
})();
