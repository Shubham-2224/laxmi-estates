import { createContext, useContext, useState, useCallback } from "react";
import { DEFAULT_ADMIN_PASSWORD } from "../data/admin";
import { setAdminPassword as setApiPassword } from "../api/client";

const AUTH_KEY = "laxmi-admin-auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const authed = sessionStorage.getItem(AUTH_KEY) === "true";
    if (authed) {
      const pwd = sessionStorage.getItem("laxmi-admin-pwd");
      if (pwd) setApiPassword(pwd);
    }
    return authed;
  });

  const login = useCallback((password) => {
    if (password === DEFAULT_ADMIN_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, "true");
      setApiPassword(password);
      setIsAuthenticated(true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(AUTH_KEY);
    setApiPassword("");
    setIsAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
