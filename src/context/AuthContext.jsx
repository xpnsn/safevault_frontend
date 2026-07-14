import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthApi, tokenStore } from "../lib/api";

const AuthContext = createContext(null);

const USER_KEY = "sv_user";

const readStoredUser = () => {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const clearAllCookies = () => {
  if (typeof document === "undefined") return;
  const hosts = ["", window.location.hostname, `.${window.location.hostname}`];
  const paths = ["/", window.location.pathname];
  document.cookie.split(";").forEach((c) => {
    const eq = c.indexOf("=");
    const name = (eq > -1 ? c.substring(0, eq) : c).trim();
    if (!name) return;
    hosts.forEach((domain) => {
      paths.forEach((path) => {
        const domainPart = domain ? `; domain=${domain}` : "";
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path}${domainPart}`;
      });
    });
  });
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(tokenStore.get());
  const [user, setUser] = useState(readStoredUser);
  const [checking, setChecking] = useState(() => !!tokenStore.get() && !readStoredUser());

  const applyToken = useCallback((t) => {
    tokenStore.set(t);
    setToken(t);
  }, []);

  const applyUser = useCallback((u) => {
    if (u) sessionStorage.setItem(USER_KEY, JSON.stringify(u));
    else sessionStorage.removeItem(USER_KEY);
    setUser(u);
  }, []);

  const logout = useCallback(async () => {
    try {
      await AuthApi.logout();
    } catch {
      // ignore logout errors; still clear client state
    }
    tokenStore.clear();
    sessionStorage.removeItem(USER_KEY);
    try { sessionStorage.clear(); } catch { /* noop */ }
    try { localStorage.clear(); } catch { /* noop */ }
    clearAllCookies();
    setToken(null);
    setUser(null);
    setChecking(false);
  }, []);

  // Hydrate user from server on refresh when we already have a token
  // Hydrate user from server on refresh when we already have a token
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!token || user) {
      if (!token && checking) setChecking(false);
      return;
    }
    let cancelled = false;
    setChecking(true);
    console.log("🔄 Hydrating user from server");

    AuthApi.validate()
        .then((res) => {
          console.log("🔄 Hydrate validate() response:", res.data);
          if (!cancelled) applyUser(res.data);
        })
        .catch((err) => {
          console.error("🔄 Hydrate validate() failed:", err);
          if (!cancelled) applyUser(null);
        })
        .finally(() => { if (!cancelled) setChecking(false); });

    return () => { cancelled = true; };
  }, [token]); // Intentionally only token to avoid redundant validate() calls on login

  const login = useCallback(async (credentials) => {
    const res = await AuthApi.login(credentials);
    applyToken(res.data.token);
    try {
      const v = await AuthApi.validate();
      console.log("🔓 Login validate() response:", v.data);
      applyUser(v.data);
      console.log("✅ Auth state after login:", {
        isAuthenticated: true,
        verified: !!v.data?.isVerified,
      });
      return { verified: !!v.data?.isVerified };
    } catch (err) {
      console.error("❌ Login validate() failed:", err);
      applyUser(null);
      return { verified: false };
    }
  }, [applyToken, applyUser]);

  const register = useCallback(async (payload) => {
    const res = await AuthApi.register(payload);
    applyToken(res.data.token);
    applyUser(null); // fresh signup: unverified, user metadata will load after verify+login
    return res.data;
  }, [applyToken, applyUser]);

  const roles = useMemo(() => (Array.isArray(user?.roles) ? user.roles : []), [user]);
  const isAdmin = useMemo(
      () => roles.some((r) => String(r).toUpperCase().replace(/^ROLE_/, "") === "ADMIN"),
      [roles]
  );

  const value = {
    token,
    user,
    isAuthenticated: !!token,
    verified: !!user?.isVerified,
    checking,
    username: user?.username || "",
    roles,
    isAdmin,
    login,
    register,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);