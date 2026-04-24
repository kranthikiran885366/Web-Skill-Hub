import { useEffect, useState, useCallback } from "react";
import { getCurrentUser, login as svcLogin, logout as svcLogout, signup as svcSignup, updateProfile as svcUpdate } from "@/services/authService.js";

export function useAuth() {
  const [user, setUser] = useState(() => getCurrentUser());

  useEffect(() => {
    function handler(e) {
      if (!e.detail || e.detail.key === "currentUser" || e.detail.key === "users") {
        setUser(getCurrentUser());
      }
    }
    window.addEventListener("jobportal:storage", handler);
    return () => window.removeEventListener("jobportal:storage", handler);
  }, []);

  const login = useCallback((data) => {
    const u = svcLogin(data);
    setUser(u);
    return u;
  }, []);

  const signup = useCallback((data) => {
    const u = svcSignup(data);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    svcLogout();
    setUser(null);
  }, []);

  const updateProfile = useCallback((updates) => {
    const u = svcUpdate(updates);
    setUser(u);
    return u;
  }, []);

  return { user, login, signup, logout, updateProfile };
}
