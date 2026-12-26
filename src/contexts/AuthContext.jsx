import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setUnauthorizedHandler } from '../services/api.js';
import * as authService from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // undefined: chưa hỏi server; null: chưa đăng nhập
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  /** Hỏi server phiên hiện tại. Lỗi mạng được ném ra để màn hình gọi cho phép thử lại. */
  const loadUser = useCallback(async () => {
    try {
      setUser(await authService.getCurrentUser());
    } catch (error) {
      if (error.status !== 401) throw error;
      setUser(null);
    }
  }, []);

  const login = useCallback(async (username, password) => {
    const loggedIn = await authService.login(username, password);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loadUser, login, logout }), [user, loadUser, login, logout]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export const useAuth = () => useContext(AuthContext);
