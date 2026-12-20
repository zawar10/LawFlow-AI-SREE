import { createContext, useContext, useState } from 'react';

// Keeps the signed-in user and token for the whole app.
// Version 1.0: the token lives in localStorage and logout simply removes it.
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

  const logout = () => {
    localStorage.removeItem(KEY);
    setSession(null);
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
