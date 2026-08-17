const TOKEN_KEY = 'mia.auth.token';
const USER_KEY = 'mia.auth.user';

function hasStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function readJson(key) {
  if (!hasStorage()) {
    return null;
  }

  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    window.localStorage.removeItem(key);
    return null;
  }
}

export const sessionStore = {
  setSession({ token, user }) {
    if (!hasStorage()) {
      return;
    }

    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  getToken() {
    if (!hasStorage()) {
      return null;
    }

    return window.localStorage.getItem(TOKEN_KEY);
  },

  getUser() {
    return readJson(USER_KEY);
  },

  isAuthenticated() {
    return Boolean(this.getToken());
  },

  clear() {
    if (!hasStorage()) {
      return;
    }

    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  }
};
