/* OrderFlow demo store.
   Keeps orders in localStorage so the Station, Display and Admin apps stay in sync
   when they are served from the same origin (e.g. VS Code Live Server).
   If storage is blocked (some file:// setups), each app falls back to its own in-memory copy.
   Replace this file with real API calls when the backend exists. */
(function () {
  const KEY = 'orderflow.demo.v1';
  const MENU = [
    ['Chicken burger', 'Beef burger', 'Chicken wrap', 'Toasted sandwich', 'Hot dog'],
    ['Chips', 'Onion rings', 'Cooldrink', 'Milkshake', 'Coffee']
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
      o('0146', [{ q: 1, n: 'Hot dog' }, { q: 1, n: 'Milkshake' }], 'new', 0.5),
      o('0145', [{ q: 2, n: 'Beef burger' }, { q: 2, n: 'Chips' }, { q: 2, n: 'Cooldrink' }], 'new', 2),
      o('0143', [{ q: 1, n: 'Beef burger' }, { q: 2, n: 'Cooldrink' }], 'preparing', 6, 5),
      o('0142', [{ q: 2, n: 'Chicken burger' }, { q: 1, n: 'Chips' }], 'preparing', 9, 8),
      o('0144', [{ q: 3, n: 'Chicken wrap' }], 'ready', 12, 11, 2),
      o('0141', [{ q: 2, n: 'Toasted sandwich' }], 'collected', 20, 19, 12, 8),
      o('0140', [{ q: 1, n: 'Chicken burger' }, { q: 1, n: 'Coffee' }], 'collected', 27, 26, 19, 15)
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
        t: { placed: Date.now(), accepted: null, ready: null, collected: null }
      };
      write([order, ...orders]);
      return order;
    },

    // new -> preparing (accepted) -> ready -> collected
    advance(id, to) {
      const orders = read();
      const o = orders.find(x => x.id === id);
      if (!o) return null;
      const stamp = { preparing: 'accepted', ready: 'ready', collected: 'collected' }[to];
      o.status = to;
      o.t[stamp] = Date.now();
      write(orders);
      return o;
    },

    reset() { write(seed()); },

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
