import { useEffect, useState, useCallback } from "react";
import {
  getCurrentUser,
  login as svcLogin,
  logout as svcLogout,
  signup as svcSignup,
  updateProfile as svcUpdate,
} from "@/services/authService.js";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const refresh = () => {
      const currentRequestId = ++requestId;
      setLoading(true);
      getCurrentUser()
        .then((nextUser) => {
          if (!active || currentRequestId !== requestId) return;
          setUser(nextUser);
          setAuthError(null);
        })
        .catch((error) => {
          if (active && currentRequestId === requestId) setAuthError(error);
        })
        .finally(() => {
          if (active && currentRequestId === requestId) setLoading(false);
        });
    };
    refresh();
    window.addEventListener("jobportal:auth", refresh);
    return () => {
      active = false;
      requestId += 1;
      window.removeEventListener("jobportal:auth", refresh);
    };
  }, []);

  const login = useCallback(async (data) => {
    const u = await svcLogin(data);
    setUser(u);
    return u;
  }, []);

  const signup = useCallback(async (data) => {
    const u = await svcSignup(data);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    await svcLogout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const u = await svcUpdate(updates);
    setUser(u);
    return u;
  }, []);

  const retryAuth = useCallback(() => {
    window.dispatchEvent(new CustomEvent("jobportal:auth"));
  }, []);

  return { user, loading, authError, retryAuth, login, signup, logout, updateProfile };
}
