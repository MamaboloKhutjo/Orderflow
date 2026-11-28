const form = document.getElementById('login-form');
const nameField = document.getElementById('staff-name');
const roleField = document.getElementById('staff-role');
const feedback = document.getElementById('login-feedback');

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameField.value.trim();
  const role = roleField.value;
  if (!name || !role) return;
  sessionStorage.setItem('orderflow.demo-session', JSON.stringify({ name, role }));
  const destinations = { till: 'till/', kitchen: 'station/', admin: 'admin/' };
  location.href = destinations[role];
});

const params = new URLSearchParams(location.search);
if (params.has('role') && ['till', 'kitchen', 'admin'].includes(params.get('role'))) {
  roleField.value = params.get('role');
}
if (params.has('next')) feedback.textContent = 'Sign in with a role that has access to that workspace.';
