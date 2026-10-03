import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth.js";
import { Button } from "@/components/ui/button";

import Home from "@/pages/Home.jsx";
import Jobs from "@/pages/Jobs.jsx";
import JobDetail from "@/pages/OpportunityDetail.jsx";
import Companies from "@/pages/Companies.jsx";
import CompanyDetail from "@/pages/CompanyDetail.jsx";
import Login from "@/pages/Login.jsx";
import { AdminLogin } from "@/pages/Login.jsx";
import Signup from "@/pages/Signup.jsx";
import Profile from "@/pages/Profile.jsx";
import PostJob from "@/pages/PostJob.jsx";
import Dashboard from "@/pages/Dashboard.jsx";
import About from "@/pages/About.jsx";
import Contact from "@/pages/Contact.jsx";
import Employers from "@/pages/Employers.jsx";
import Faq from "@/pages/Faq.jsx";
import Terms from "@/pages/Terms.jsx";
import Privacy from "@/pages/Privacy.jsx";
import Cookies from "@/pages/Cookies.jsx";
import ForgotPassword from "@/pages/ForgotPassword.jsx";
import Wishlist from "@/pages/Wishlist.jsx";
import NotFound from "@/pages/not-found.jsx";
import Admin from "@/pages/AdminDashboard.jsx";
import OAuthCallback from "@/pages/OAuthCallback.jsx";

const queryClient = new QueryClient();
const publicPaths = new Set(["/login", "/admin/login", "/signup", "/forgot-password", "/oauth/callback"]);

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function AuthenticationGate({ children }) {
  const [location, setLocation] = useLocation();
  const { user, loading, authError, retryAuth } = useAuth();
  const pathname = location.split("?")[0];
  const isPublicPath = publicPaths.has(pathname);

  useEffect(() => {
    if (!loading && !authError && !user && !isPublicPath) {
      const returnTo = `${window.location.pathname}${window.location.search}`;
      const loginPath = pathname === "/admin" || pathname.startsWith("/admin/")
        ? "/admin/login"
        : "/login";
      setLocation(`${loginPath}?next=${encodeURIComponent(returnTo)}`);
    }
  }, [authError, isPublicPath, loading, setLocation, user]);

  if (!isPublicPath && (loading || (!user && !authError))) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted-foreground" role="status">
        Checking your session...
      </div>
    );
  }

  if (!isPublicPath && !user && authError) {
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div className="max-w-md">
          <h1 className="text-xl font-semibold">We couldn’t verify your session</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your sign-in may still be valid. Check your connection and retry before signing in again.</p>
          <Button className="mt-5" onClick={retryAuth}>Retry session check</Button>
        </div>
      </div>
    );
  }

  return children;
}

function Router() {
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/jobs/:id" component={JobDetail} />
        <Route path="/companies" component={Companies} />
        <Route path="/companies/:id" component={CompanyDetail} />
        <Route path="/login" component={Login} />
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/signup" component={Signup} />
        <Route path="/forgot-password" component={ForgotPassword} />
        <Route path="/oauth/callback" component={OAuthCallback} />
        <Route path="/profile" component={Profile} />
        <Route path="/post-opportunity" component={PostJob} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/admin" component={Admin} />
        <Route path="/about" component={About} />
        <Route path="/contact" component={Contact} />
        <Route path="/employers" component={Employers} />
        <Route path="/faq" component={Faq} />
        <Route path="/terms" component={Terms} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/cookies" component={Cookies} />
        <Route path="/wishlist" component={Wishlist} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthenticationGate>
            <Router />
          </AuthenticationGate>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
