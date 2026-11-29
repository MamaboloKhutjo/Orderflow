const $ = id => document.getElementById(id);
const loginPanel = $('login-panel');
const setupPanel = $('setup-panel');
const credentialNotice = $('credential-notice');
const esc = value => String(value || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function showSetupState() {
  const firstRun = !StaffDirectory.list().length;
  setupPanel.hidden = !firstRun;
  loginPanel.hidden = firstRun;
}

function showCredentials(record, title) {
  credentialNotice.hidden = false;
  credentialNotice.innerHTML = `<b>${title}</b><p>Staff ID: <strong>${esc(record.id)}</strong><br>Temporary PIN: <strong>${esc(record.pin)}</strong></p><small>Save these details now. The PIN is generated for this demo account.</small>`;
  credentialNotice.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

$('first-admin-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('owner-name').value.trim();
  const result = StaffDirectory.create(name, 'admin');
  if (!result.ok) return;
  setupPanel.hidden = true;
  showCredentials(result.record, 'Administrator account created');
  loginPanel.hidden = false;
  $('staff-id').value = result.record.id;
});

$('login-form').addEventListener('submit', event => {
  event.preventDefault();
  const record = StaffDirectory.authenticate($('staff-id').value, $('staff-pin').value);
  if (!record) {
    $('login-feedback').textContent = 'That Staff ID and PIN do not match an active account.';
    return;
  }
  sessionStorage.setItem('orderflow.demo-session', JSON.stringify({ id: record.id, name: record.name, role: record.role }));
  location.href = { till: 'till/', kitchen: 'station/', admin: 'admin/' }[record.role];
});

if (new URLSearchParams(location.search).has('next')) {
  $('login-feedback').textContent = 'Sign in with an account assigned to that workspace.';
}
showSetupState();
