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
      <span class="what">${OF.esc(event.action)}<small>${OF.esc(event.actor && event.actor.name || 'Unknown staff')} ${event.actor && event.actor.id ? '· ' + OF.esc(event.actor.id) : ''} · ${o.items.map(i => `${i.q} × ${OF.esc(i.n)}`).join(', ')}</small></span>
      <span class="tag ${o.status}">${tagLabel[o.status]}</span>
      <span class="when">${OF.ago(event.at)}</span>
    </li>`).join('');
  $('roll-date').textContent = new Date().toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

function renderStaff() {
  const current = OrderFlowAccess.current();
  const staff = StaffDirectory.list();
  $('staff-rows').innerHTML = staff.map(person => `
    <tr>
      <td><strong>${OF.esc(person.name)}</strong></td>
      <td><code>${OF.esc(person.id)}</code></td>
      <td><select data-role="${OF.esc(person.id)}" aria-label="Role for ${OF.esc(person.name)}" ${person.id === current.id ? 'disabled' : ''}>
        ${Object.entries(StaffDirectory.roles).map(([role, label]) => `<option value="${role}" ${person.role === role ? 'selected' : ''}>${OF.esc(label)}</option>`).join('')}
      </select></td>
      <td><span class="staff-state ${person.active ? 'active' : 'inactive'}">${person.active ? 'Active' : 'Inactive'}</span></td>
      <td class="staff-actions"><button class="btn ghost staff-toggle" type="button" data-pin="${OF.esc(person.id)}">Reset PIN</button><button class="btn ghost staff-toggle" type="button" data-toggle="${OF.esc(person.id)}" ${person.id === current.id ? 'disabled' : ''}>${person.active ? 'Deactivate' : 'Reactivate'}</button></td>
    </tr>`).join('');

  const audit = StaffDirectory.audit().slice(0, 6);
  $('staff-audit-list').innerHTML = audit.map(event => `<li><span><b>${OF.esc(event.actor.name)}</b> ${OF.esc(event.action)}: ${OF.esc(event.staffName)} <code>${OF.esc(event.staffId)}</code></span><time>${new Date(event.at).toLocaleString('en-ZA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time></li>`).join('') || '<li>No account changes yet.</li>';
}

$('staff-form').addEventListener('submit', event => {
  event.preventDefault();
  const result = StaffDirectory.create($('new-staff-name').value, $('new-staff-role').value);
  if (!result.ok) {
    $('staff-feedback').textContent = result.error;
    return;
  }
  const record = result.record;
  $('staff-feedback').innerHTML = `Account created. Share these details with ${OF.esc(record.name)}: <b>${OF.esc(record.id)}</b> · temporary PIN <b>${OF.esc(record.pin)}</b>.`;
  $('new-staff-name').value = '';
  renderStaff();
});

$('staff-rows').addEventListener('change', event => {
  const select = event.target.closest('[data-role]');
  if (!select) return;
  if (!StaffDirectory.update(select.dataset.role, { role: select.value })) {
    $('staff-feedback').textContent = 'That change would lock your account or leave the restaurant without an active administrator.';
  } else {
    $('staff-feedback').textContent = 'Staff role updated.';
  }
  renderStaff();
});

$('staff-rows').addEventListener('click', event => {
  const pinButton = event.target.closest('[data-pin]');
  if (pinButton) {
    const person = StaffDirectory.byId(pinButton.dataset.pin);
    const pin = StaffDirectory.resetPin(person.id);
    $('staff-feedback').textContent = pin ? `New PIN for ${person.name} (${person.id}): ${pin}. Share it with the staff member.` : 'Could not reset that PIN.';
    renderStaff();
    return;
  }
  const button = event.target.closest('[data-toggle]');
  if (!button) return;
  const person = StaffDirectory.byId(button.dataset.toggle);
  if (!StaffDirectory.update(person.id, { active: !person.active })) {
    $('staff-feedback').textContent = 'That change would lock your account or leave the restaurant without an active administrator.';
  } else {
    $('staff-feedback').textContent = `Staff account ${person.active ? 'deactivated' : 'reactivated'}.`;
  }
  renderStaff();
});

$('reset').onclick = () => { if (confirm('Reset all demo orders to the starting set?')) OrderStore.reset(); };
OrderStore.subscribe(render);
setInterval(render, 30000);
render();
renderStaff();
