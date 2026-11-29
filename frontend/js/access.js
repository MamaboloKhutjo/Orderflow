/* Demo-only role routing. This is a convenience guard, not secure authentication. */
(function () {
  const roles = {
    till: { label: 'Till team', pages: ['till'] },
    kitchen: { label: 'Kitchen & collection', pages: ['station'] },
    admin: { label: 'Administrator', pages: ['admin', 'station', 'till', 'display'] }
  };

  function current() {
    try {
      const session = JSON.parse(sessionStorage.getItem('orderflow.demo-session') || 'null');
      if (!session) return null;
      const account = window.StaffDirectory && window.StaffDirectory.byId(session.id);
      if (!account || !account.active) {
        sessionStorage.removeItem('orderflow.demo-session');
        return null;
      }
      return { id: account.id, name: account.name, role: account.role };
    }
    catch { return null; }
  }

  function signOut() {
    sessionStorage.removeItem('orderflow.demo-session');
    location.href = '../login.html';
  }

  function guard(page) {
    const user = current();
    if (!user || !roles[user.role] || !roles[user.role].pages.includes(page)) {
      document.documentElement.style.visibility = 'hidden';
      location.replace('../login.html?next=' + encodeURIComponent(page));
      return false;
    }
    const right = document.querySelector('.bar-right');
    if (right) {
      const role = roles[user.role];
      const navigation = user.role === 'admin'
        ? `<nav class="role-nav" aria-label="Workspaces">
            <a href="../../index.html">Home</a><a href="../admin/" ${page === 'admin' ? 'aria-current="page"' : ''}>Overview</a>
            <a href="../till/" ${page === 'till' ? 'aria-current="page"' : ''}>Till</a>
            <a href="../station/" ${page === 'station' ? 'aria-current="page"' : ''}>Kitchen</a>
            <a href="../display/" ${page === 'display' ? 'aria-current="page"' : ''}>Customer display</a>
          </nav>`
        : '';
      const clock = ['station', 'display'].includes(page) ? '<span class="clock" id="clock" aria-hidden="true"></span>' : '';
      right.innerHTML = `${clock}${navigation}<span class="role-user"><b>${escapeHtml(user.name)}</b><small>${role.label}</small></span><button class="btn ghost" type="button" data-signout>Sign out</button>`;
      right.querySelector('[data-signout]').addEventListener('click', signOut);
    }
    return true;
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  window.OrderFlowAccess = { current, guard, signOut };
})();
