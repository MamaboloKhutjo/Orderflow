(function () {
  const API_BASE = 'https://orderflow-api.hisgraceministries.co.za/api';
  const TOKEN_KEY = 'orderflow.auth-token';
  const USER_KEY = 'orderflow.auth-user';

  function token() {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  function user() {
    try {
      return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function saveSession(data) {
    if (!data || !data.token || !data.user) {
      throw new Error('Invalid authentication response.');
    }

    sessionStorage.setItem(TOKEN_KEY, data.token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
  }

  function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');

    if (options.body && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    if (token()) {
      headers.set('Authorization', 'Bearer ' + token());
    }

    const response = await fetch(API_BASE + path, {
      ...options,
      headers
    });

    if (response.status === 401 && token()) {
      clearSession();
      window.dispatchEvent(new Event('orderflow:session-expired'));
    }

    if (response.status === 204) return null;

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const message = typeof data === 'object'
        ? data.message || data.title || data.error
        : data;

      throw new Error(message || 'Request failed (' + response.status + ').');
    }

    return data;
  }

  window.OrderFlowAPI = {
    baseUrl: API_BASE,
    token,
    user,
    saveSession,
    clearSession,
    request,
    login(credentials) {
      return request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      });
    }
  };
})();
