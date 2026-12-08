import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { auth } from "../api/endpoints";
import { tokenStore } from "../api/client";
import i18n from "../i18n";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!tokenStore.getAccess()) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const me = await auth.me();
      setUser(me);
      if (me?.language) i18n.changeLanguage(me.language);
      return me;
    } catch {
      tokenStore.clear();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // Idle auto-logout respecting user.session_timeout_minutes
  useEffect(() => {
    if (!user) return;
    const ms = Math.max(5, Number(user.session_timeout_minutes || 30)) * 60 * 1000;
    let timer = setTimeout(logout, ms);
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(logout, ms);
    };
    const events = ["mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, reset, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, reset));
    };
  }, [user, logout]);

  const login = async (username, password) => {
    const res = await auth.login(username, password);
    tokenStore.set(res.access, res.refresh);
    await refreshUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
