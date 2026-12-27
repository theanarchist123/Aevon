import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, token } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token.get()));

  const logout = useCallback(() => {
    token.clear();
    setUser(null);
  }, []);

  // Restore the session on first load and react to expired tokens.
  useEffect(() => {
    window.addEventListener('aevon:unauthorized', logout);
    if (token.get()) {
      api.me().then((data) => setUser(data.user)).catch(() => {}).finally(() => setLoading(false));
    }
    return () => window.removeEventListener('aevon:unauthorized', logout);
  }, [logout]);

  /** mode is "login" or "signup". */
  const authenticate = useCallback(async (mode, values) => {
    const data = await api[mode](values);
    token.set(data.token);
    setUser(data.user);
  }, []);

  const toggleFollow = useCallback(
    async (id) => {
      const data = await api.follow(id, !user.following.includes(id));
      setUser(data.user);
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, loading, authenticate, logout, toggleFollow }),
    [user, loading, authenticate, logout, toggleFollow],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
