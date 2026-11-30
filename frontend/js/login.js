/* OrderFlow staff login */
const $ = id => document.getElementById(id);
const loginForm = $('login-form');

$('login-panel').hidden = false;
$('setup-panel').hidden = true;

// Rebuild the login fields without relying on the original feedback node,
// which is removed when the form's innerHTML is replaced.
loginForm.innerHTML = `
  <label for="staff-id">Username</label>
  <input id="staff-id" name="username" type="text" placeholder="Username" autocomplete="username" required>
  <label for="staff-pin">Password</label>
  <input id="staff-pin" name="password" type="password" placeholder="Password" autocomplete="current-password" required>
  <button class="button button-orange login-submit" type="submit">Open my workspace <span aria-hidden="true">→</span></button>
  <p class="login-feedback" id="login-feedback" role="status" aria-live="polite"></p>
`;

$('first-admin-form')?.remove();
const feedback = $('login-feedback');

loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  feedback.textContent = 'Signing in…';

  try {
    const user = await OrderFlowAPI.login($('staff-id').value.trim(), $('staff-pin').value);
    const destination = {
      till: 'till/',
      kitchen: 'station/',
      admin: 'admin/'
    }[String(user.role || '').toLowerCase()];

    if (!destination) throw new Error('Your account has an unrecognized role.');
    location.href = destination;
  } catch (err) {
    feedback.textContent = err.message || 'Unable to sign in. Check your credentials and connection.';
  }
});

if (new URLSearchParams(location.search).has('next')) {
  feedback.textContent = 'Sign in to continue to your workspace.';
}
