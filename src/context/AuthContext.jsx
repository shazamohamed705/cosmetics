import { createContext, useContext, useState, useEffect } from "react";
import { getStoredToken, getStoredUser, clearAuth } from "../services/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,       setUser]       = useState(() => getStoredUser());
  const [token,      setToken]      = useState(() => getStoredToken());
  const [showLogin,  setShowLogin]  = useState(false);  // open login modal on 401

  // Listen for token-expired events fired by apiFetch on 401 responses
  useEffect(() => {
    function handleExpired() {
      setUser(null);
      setToken(null);
      setShowLogin(true);   // prompt user to log in again
    }
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  function login(user, token) {
    setUser(user);
    setToken(token);
    setShowLogin(false);
  }

  function logout() {
    clearAuth();
    setUser(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{
      user, token,
      isLoggedIn: !!token,
      showLogin, setShowLogin,
      login, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
