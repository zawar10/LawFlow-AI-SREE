import { createContext, useContext, useState } from 'react';
import { api } from './api';

// Keeps the signed-in user and token for the whole app.
// FYP-13: logout ends the session on the server first, then clears the browser.
const AuthContext = createContext(null);
const KEY = 'lawflow.session';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(load);

  const login = (token, user) => {
    const next = { token, user };
    localStorage.setItem(KEY, JSON.stringify(next));
    setSession(next);
  };

  const logout = async () => {
    try {
      if (session?.token) await api('/auth/logout', { method: 'POST', token: session.token });
    } catch {
      // The server could not be reached; the browser session is still cleared below.
    } finally {
      localStorage.removeItem(KEY);
      setSession(null);
    }
  };

  return (
    <AuthContext.Provider value={{ token: session?.token, user: session?.user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
