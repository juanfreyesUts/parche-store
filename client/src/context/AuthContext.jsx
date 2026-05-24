import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/client.js';

const TOKEN_KEY = 'parche_token';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  // Revalida la sesión al cargar si hay token guardado.
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    authApi.me(token)
      .then((u) => { if (!cancelled) setUser(u); })
      .catch(() => { if (!cancelled) clearSession(); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persist(nextToken, nextUser) {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
  }

  async function login(email, password) {
    const { token: t, user: u } = await authApi.login({ email, password });
    persist(t, u);
    return u;
  }

  async function register(name, email, password) {
    const { token: t, user: u } = await authApi.register({ name, email, password });
    persist(t, u);
    return u;
  }

  const value = { token, user, loading, login, register, logout: clearSession };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
