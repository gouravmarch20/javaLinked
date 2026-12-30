import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { tokenKey, expiredEvent } from '../api/client.js';
import { login, signup } from '../services/authService.js';
import { getProfile } from '../services/profileService.js';

const AuthContext = createContext(null);


export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey));
  const [user, setUser] = useState(null);
  const [account, setAccount] = useState({ loading: Boolean(token), error: '' });
  const [retry, setRetry] = useState(0);

  const logout = useCallback(() => {
    sessionStorage.removeItem(tokenKey);
    setToken(null);
    setUser(null);
    setAccount({ loading: false, error: '' });
  }, []);

  useEffect(() => {
    window.addEventListener(expiredEvent, logout);
    return () => window.removeEventListener(expiredEvent, logout);
  }, [logout]);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setAccount({ loading: true, error: '' });
    getProfile('me', controller.signal).then(profile => {
      if (!controller.signal.aborted) {
        setUser(profile);
        setAccount({ loading: false, error: '' });
      }
    }).catch(error => {
      if (!controller.signal.aborted && error.status !== 401) setAccount({ loading: false, error: error.message });
    });
    return () => controller.abort();
  }, [token, retry]);

  async function authenticate(mode, { name, email, password }) {
    if (mode === 'signup') await signup({ name, email, password });
    const accessToken = await login({ email, password });
    if (typeof accessToken !== 'string' || !accessToken.trim()) throw new Error('Login did not return an access token.');
    sessionStorage.setItem(tokenKey, accessToken);
    setUser(null);
    setAccount({ loading: true, error: '' });
    setToken(accessToken);
  }

  return <AuthContext.Provider value={{
    token, user, account, authenticate, logout, updateUser: setUser,
    retryAccount: () => setRetry(n => n + 1)
  }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
