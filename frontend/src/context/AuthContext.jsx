import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/**
 * The backend has no login endpoint and returns no session token, so this context only
 * remembers the user's id/email and workspace in localStorage. It is NOT verified authentication.
 * Passwords are never stored.
 */
const SESSION_KEY = 'campusdrive.session';
const WORKSPACES_KEY = 'campusdrive.workspaces'; // { [userId]: tenant }

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => read(SESSION_KEY, { user: null, tenant: null }));

  const persist = useCallback((next) => {
    setSession(next);
    write(SESSION_KEY, next);
  }, []);

  const setUser = useCallback(
    (user) => {
      const saved = read(WORKSPACES_KEY, {})[user.id] || null;
      persist({ user, tenant: saved });
      return saved;
    },
    [persist]
  );

  const setTenant = useCallback(
    (tenant) => {
      persist({ ...session, tenant });
      if (session.user?.id) write(WORKSPACES_KEY, { ...read(WORKSPACES_KEY, {}), [session.user.id]: tenant });
    },
    [persist, session]
  );

  const leaveWorkspace = useCallback(() => persist({ ...session, tenant: null }), [persist, session]);

  const logout = useCallback(() => persist({ user: null, tenant: null }), [persist]);

  const value = useMemo(
    () => ({ user: session.user, tenant: session.tenant, setUser, setTenant, leaveWorkspace, logout }),
    [session, setUser, setTenant, leaveWorkspace, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
