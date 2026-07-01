import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("jobtracker_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("jobtracker_token");
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .fetchCurrentUser()
      .then((u) => {
        setUser(u);
        localStorage.setItem("jobtracker_user", JSON.stringify(u));
      })
      .catch(() => {
        localStorage.removeItem("jobtracker_token");
        localStorage.removeItem("jobtracker_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  function persistSession({ access_token, user: u }) {
    localStorage.setItem("jobtracker_token", access_token);
    localStorage.setItem("jobtracker_user", JSON.stringify(u));
    setUser(u);
  }

  async function login(credentials) {
    const result = await authApi.login(credentials);
    persistSession(result);
  }

  async function register(details) {
    const result = await authApi.register(details);
    persistSession(result);
  }

  function logout() {
    localStorage.removeItem("jobtracker_token");
    localStorage.removeItem("jobtracker_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
