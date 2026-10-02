import { useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { setAuthToken } from "@/services/authService.js";
import { parseOAuthCallbackState } from "@/services/oauthCallback.js";

export default function OAuthCallback() {
  const [, setLocation] = useLocation();
  const search = useSearch();

  useEffect(() => {
    const { token, next } = parseOAuthCallbackState(search, window.location.hash);

    if (token) {
      setAuthToken(token);
      window.history.replaceState({}, document.title, window.location.pathname);
      setLocation(next);
    } else {
      setLocation("/login");
    }
  }, [search, setLocation]);

  return (
    <PageShell footer={false}>
      <div className="grid min-h-[calc(100vh-68px)] place-items-center px-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">Signing you in</h1>
          <p className="mt-2 text-sm text-muted-foreground">Completing your Google sign-in...</p>
        </div>
      </div>
    </PageShell>
  );
}
