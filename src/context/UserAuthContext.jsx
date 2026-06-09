import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getMe, logoutUser, setUserToken, getUserToken } from "../api/client";

const UserAuthContext = createContext(null);

export function UserAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getUserToken()) {
      setUser(null);
      setSubscription(null);
      setLoading(false);
      return;
    }
    try {
      const data = await getMe();
      setUser(data.user);
      setSubscription(data.subscription);
    } catch {
      setUserToken("");
      setUser(null);
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const loginSuccess = useCallback((data) => {
    setUser(data.user);
    setSubscription(data.subscription);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      setUserToken("");
    }
    setUser(null);
    setSubscription(null);
  }, []);

  const updateSubscription = useCallback((sub) => {
    setSubscription(sub);
  }, []);

  return (
    <UserAuthContext.Provider
      value={{
        user,
        subscription,
        loading,
        isLoggedIn: Boolean(user),
        loginSuccess,
        logout,
        refresh,
        updateSubscription,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth() {
  const ctx = useContext(UserAuthContext);
  if (!ctx) throw new Error("useUserAuth must be used within UserAuthProvider");
  return ctx;
}
