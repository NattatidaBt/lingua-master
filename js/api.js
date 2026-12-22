(function () {
  const TOKEN_KEY = "linguamaster_auth_token";
  const USER_KEY = "linguamaster_auth_user";

  let online = false;
  let currentUser = loadStoredUser();
  let syncTimer = null;

  function loadStoredUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  function setSession(token, user) {
    currentUser = user;
    try {
      if (token && user) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    } catch {
      // ignore
    }
  }

  async function request(path, options = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const resp = await fetch(path, Object.assign({}, options, { headers }));
    let data = {};
    try {
      data = await resp.json();
    } catch {
      data = {};
    }
    if (!resp.ok) {
      const err = new Error(data.error || `HTTP ${resp.status}`);
      err.status = resp.status;
      throw err;
    }
    return data;
  }

  async function checkHealth() {
    try {
      const res = await request("/api/health", { method: "GET" });
      online = Boolean(res.ok);
      if (online && getToken()) {
        try {
          const me = await request("/api/auth/me", { method: "GET" });
          currentUser = me.user;
          localStorage.setItem(USER_KEY, JSON.stringify(me.user));
        } catch (err) {
          if (err.status === 401) setSession(null, null);
        }
      }
      return res;
    } catch {
      online = false;
      return null;
    }
  }

  async function register(username, password, displayName) {
    const res = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password, displayName })
    });
    setSession(res.token, res.user);
    return res.user;
  }

  async function login(username, password) {
    const res = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });
    setSession(res.token, res.user);
    return res.user;
  }

  async function logout() {
    try {
      await request("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore network error on logout
    }
    setSession(null, null);
  }

  async function fetchState() {
    if (!online || !getToken()) return null;
    return request("/api/state", { method: "GET" });
  }

  async function pushState(state) {
    if (!online || !getToken()) return null;
    return request("/api/state", {
      method: "PUT",
      body: JSON.stringify({ state })
    });
  }

  function scheduleSync(state) {
    if (!online || !getToken()) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      pushState(state).catch(() => {
        // Silent retry on next save
      });
    }, 350);
  }

  async function recordExam(entry) {
    if (!online || !getToken()) return;
    try {
      await request("/api/exams", {
        method: "POST",
        body: JSON.stringify(entry)
      });
    } catch {
      // ignore
    }
  }

  async function saveVocab(lang, items) {
    if (!online || !getToken()) return;
    try {
      await request("/api/vocab", {
        method: "POST",
        body: JSON.stringify({ lang, items: Array.isArray(items) ? items : [items] })
      });
    } catch {
      // ignore
    }
  }

  async function deleteVocab(clientId) {
    if (!online || !getToken()) return;
    try {
      await request(`/api/vocab?id=${encodeURIComponent(clientId)}`, { method: "DELETE" });
    } catch {
      // ignore
    }
  }

  async function lookupText(lang, text) {
    return request("/api/lookup-text", {
      method: "POST",
      body: JSON.stringify({ lang, text })
    });
  }

  async function searchDictionary(lang, q = "", page = 1, limit = 40) {
    const params = new URLSearchParams({ lang, q, page: String(page), limit: String(limit) });
    return request(`/api/dictionary?${params.toString()}`, { method: "GET" });
  }

  async function fetchQuiz(lang, mode = "meaning", count = 8) {
    const params = new URLSearchParams({ lang, mode, count: String(count) });
    return request(`/api/quiz?${params.toString()}`, { method: "GET" });
  }

  async function fetchCloze(lang) {
    const params = new URLSearchParams({ lang });
    return request(`/api/cloze?${params.toString()}`, { method: "GET" });
  }

  async function fetchWordOfDay(lang) {
    const params = new URLSearchParams({ lang });
    return request(`/api/word-of-day?${params.toString()}`, { method: "GET" });
  }

  async function fetchMatchStage(lang, pairs = 5) {
    const params = new URLSearchParams({ lang, pairs: String(pairs) });
    return request(`/api/match-stage?${params.toString()}`, { method: "GET" });
  }

  async function fetchWordDetail(lang, word) {
    const params = new URLSearchParams({ lang, word });
    return request(`/api/word-detail?${params.toString()}`, { method: "GET" });
  }

  window.LinguaAPI = {
    get online() { return online; },
    get user() { return currentUser; },
    get loggedIn() { return Boolean(online && currentUser && getToken()); },
    checkHealth,
    register,
    login,
    logout,
    fetchState,
    pushState,
    scheduleSync,
    recordExam,
    saveVocab,
    deleteVocab,
    lookupText,
    searchDictionary,
    fetchQuiz,
    fetchCloze,
    fetchWordOfDay,
    fetchMatchStage,
    fetchWordDetail
  };
})();
