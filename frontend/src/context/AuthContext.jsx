import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const load = () => {
  try {
    return JSON.parse(localStorage.getItem('medislot_auth')) || { user: null, token: null, role: null };
  } catch {
    return { user: null, token: null, role: null };
  }
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(load);

  // login({ token, user }) -> stores { user, token, role }
  const login = ({ token, user }) => {
    const next = { user, token, role: user.role };
    setAuth(next);
    localStorage.setItem('medislot_auth', JSON.stringify(next));
  };

  const logout = () => {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem('medislot_auth');
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
