import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USERNAME_KEY } from "../api/constants";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(localStorage.getItem(ACCESS_TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((username, tokens) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
    localStorage.setItem(USERNAME_KEY, username);
    setAccessToken(tokens.access);
    setUser({ username });
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const storedUsername = localStorage.getItem(USERNAME_KEY);
    const storedAccess = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (storedUsername && storedAccess) {
      setUser({ username: storedUsername });
      setAccessToken(storedAccess);
    }
    setLoading(false);
  }, []);

  const login = useCallback(
    async (username, password) => {
      const { data } = await api.post("auth/login/", { username, password });
      persistSession(username, data);
      return data;
    },
    [persistSession],
  );

  const register = useCallback(
    async (userData) => {
      await api.post("register/", userData);
      return login(userData.username, userData.password);
    },
    [login],
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      loading,
      login,
      register,
      logout,
      isAuthenticated: Boolean(user && accessToken),
    }),
    [user, accessToken, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
