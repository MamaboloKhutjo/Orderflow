/* Local demo staff directory. Production accounts must live in a protected backend. */
(function () {
  const STAFF_KEY = 'orderflow.demo-staff.v1';
  const NEXT_KEY = 'orderflow.demo-staff-next.v1';
  const AUDIT_KEY = 'orderflow.demo-staff-audit.v1';
  const roles = { admin: 'Administrator', kitchen: 'Kitchen & collection', till: 'Till team' };

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
    catch { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
  function actor() {
    const session = window.OrderFlowAccess && window.OrderFlowAccess.current();
    return session ? { id: session.id, name: session.name } : { id: 'setup', name: 'Initial administrator setup' };
  }
  function log(action, staff) {
    const events = read(AUDIT_KEY, []);
    events.unshift({ at: Date.now(), action, actor: actor(), staffId: staff.id, staffName: staff.name });
    write(AUDIT_KEY, events.slice(0, 100));
  }

  window.StaffDirectory = {
    roles,
    list() { return read(STAFF_KEY, []); },
    byId(id) { return this.list().find(staff => staff.id === String(id || '').trim().toUpperCase()) || null; },
    create(name, role) {
      const staff = this.list();
      const session = window.OrderFlowAccess && window.OrderFlowAccess.current();
      if (!String(name || '').trim() || !roles[role]) return { ok: false, error: 'Add a name and choose a role.' };
      if (staff.length && (!session || session.role !== 'admin')) return { ok: false, error: 'Only an administrator can add staff.' };
      if (!staff.length && role !== 'admin') return { ok: false, error: 'The first account must be an administrator.' };
      const savedNext = Number(localStorage.getItem(NEXT_KEY) || 1);
      const lastIssued = staff.reduce((max, person) => Math.max(max, Number(person.id.split('-')[1]) || 0), 0) + 1;
      const next = Math.max(savedNext, lastIssued, 1);
      const record = {
        id: 'OF-' + String(next).padStart(4, '0'),
        name: String(name).trim(), role, pin: String(Math.floor(100000 + Math.random() * 900000)),
        active: true, createdAt: Date.now()
      };
      if (!write(STAFF_KEY, [...staff, record]) || !write(NEXT_KEY, next + 1)) return { ok: false, error: 'Could not save the staff account in browser storage.' };
      log('Created ' + roles[role] + ' account', record);
      return { ok: true, record: { ...record } };
    },
    authenticate(id, pin) {
      const staff = this.byId(id);
      return staff && staff.active && staff.pin === String(pin || '').trim() ? staff : null;
    },
    update(id, changes) {
      const session = window.OrderFlowAccess && window.OrderFlowAccess.current();
      if (!session || session.role !== 'admin') return false;
      const staff = this.list();
      const index = staff.findIndex(record => record.id === id);
      if (index < 0) return false;
      const target = staff[index];
      if (target.id === session.id && ((typeof changes.active === 'boolean' && !changes.active) || (changes.role && changes.role !== target.role))) return false;
      const removesAdmin = target.role === 'admin' && target.active &&
        ((typeof changes.active === 'boolean' && !changes.active) || (changes.role && changes.role !== 'admin'));
      if (removesAdmin && staff.filter(record => record.role === 'admin' && record.active).length <= 1) return false;
      if (changes.role && roles[changes.role]) staff[index].role = changes.role;
      if (typeof changes.active === 'boolean') staff[index].active = changes.active;
      if (!write(STAFF_KEY, staff)) return false;
      const action = changes.active === false ? 'Deactivated account'
        : changes.active === true ? 'Reactivated account'
          : changes.role ? 'Assigned ' + roles[changes.role] + ' role' : 'Updated account';
      log(action, staff[index]);
      return true;
    },
    resetPin(id) {
      const session = window.OrderFlowAccess && window.OrderFlowAccess.current();
      if (!session || session.role !== 'admin') return null;
      const staff = this.list();
      const person = staff.find(record => record.id === id);
      if (!person) return null;
      person.pin = String(Math.floor(100000 + Math.random() * 900000));
      if (!write(STAFF_KEY, staff)) return null;
      log('Regenerated PIN for account', person);
      return person.pin;
    },
    audit() { return read(AUDIT_KEY, []); },
    roleName(role) { return roles[role] || 'Unknown role'; }
  };
})();
