import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth.js";
import { isPublicPath } from "@/utils/routeAccess.js";
import { Button } from "@/components/ui/button";
import SeoHead from "@/components/common/SeoHead.jsx";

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
const seoPages = {
  "/": {
    title: "Jobs, Internships & Graduate Opportunities in India",
    description: "Discover jobs, internships and graduate opportunities across India. Compare eligibility and continue to each employer’s official application site.",
  },
  "/jobs": {
    title: "Jobs, Internships & Graduate Roles in India",
    description: "Browse jobs, internships and graduate programs for students and early-career professionals across India. Filter by location, work mode and experience.",
  },
  "/companies": {
    title: "Company Profiles & Career Opportunities",
    description: "Explore company profiles and discover jobs and internships linked to employers on LaunchGrid.",
  },
  "/about": {
    title: "About LaunchGrid",
    description: "Learn how LaunchGrid helps students and early-career professionals discover opportunities and apply through employer websites.",
  },
  "/employers": {
    title: "Reach Early-Career Candidates on LaunchGrid",
    description: "Share job and internship opportunities with students, graduates and early-career candidates. Employer submissions are reviewed before publication.",
  },
  "/contact": {
    title: "Contact LaunchGrid",
    description: "Contact the LaunchGrid team for help with job listings, internships, employer submissions or your account.",
  },
  "/faq": {
    title: "Frequently Asked Questions",
    description: "Find answers about LaunchGrid job listings, eligibility details, employer links, accounts and opportunity alerts.",
  },
  "/terms": {
    title: "Terms of Service",
    description: "Review the terms for using LaunchGrid to discover jobs, internships and early-career opportunities.",
  },
  "/privacy": {
    title: "Privacy Policy",
    description: "Read how LaunchGrid handles account, contact and newsletter information when you use the opportunity platform.",
  },
  "/cookies": {
    title: "Cookies and Browser Storage",
    description: "Learn how LaunchGrid uses browser storage and essential session data.",
  },
  "/login": {
    title: "Sign In to LaunchGrid",
    description: "Sign in to your LaunchGrid account to manage saved opportunities and your profile.",
  },
  "/admin/login": {
    title: "Administrator Sign In",
    description: "Authorized administrator sign-in for LaunchGrid.",
  },
  "/signup": {
    title: "Create a LaunchGrid Account",
    description: "Create a free account to save opportunities or share roles as an employer.",
  },
  "/forgot-password": {
    title: "Reset Your LaunchGrid Password",
    description: "Request a secure password reset for your LaunchGrid account.",
  },
  "/oauth/callback": {
    title: "Completing Sign In",
    description: "Complete your secure sign-in to LaunchGrid.",
  },
};
const noIndexPaths = new Set([
  "/login", "/admin/login", "/signup", "/forgot-password", "/oauth/callback",
  "/profile", "/dashboard", "/admin", "/wishlist", "/post-opportunity",
]);

function RouteSeo() {
  const [location] = useLocation();
  const path = location.split("?")[0];
  if (path.startsWith("/jobs/") || path.startsWith("/companies/")) return null;

  const page = seoPages[path];
  const isHome = path === "/";
  const siteOrigin = import.meta.env.VITE_SITE_URL || "https://web-skill-hub.mallela9384.workers.dev";
  const homeSchema = isHome ? {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: "LaunchGrid", url: siteOrigin, logo: `${siteOrigin}/favicon.svg` },
      {
        "@type": "WebSite",
        name: "LaunchGrid",
        url: siteOrigin,
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${siteOrigin}/jobs?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  } : undefined;

  return (
    <SeoHead
      title={page?.title || "Page not found"}
      description={page?.description || "This LaunchGrid page could not be found."}
      path={path}
      noIndex={!page || noIndexPaths.has(path)}
      jsonLd={homeSchema}
    />
  );
}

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
  const isPublic = isPublicPath(pathname);

  useEffect(() => {
    if (!loading && !authError && !user && !isPublic) {
      const returnTo = `${window.location.pathname}${window.location.search}`;
      const loginPath = pathname === "/admin" || pathname.startsWith("/admin/")
        ? "/admin/login"
        : "/login";
      setLocation(`${loginPath}?next=${encodeURIComponent(returnTo)}`);
    }
  }, [authError, isPublic, loading, pathname, setLocation, user]);

  if (!isPublic && (loading || (!user && !authError))) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted-foreground" role="status">
        Checking your session...
      </div>
    );
  }

  if (!isPublic && !user && authError) {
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
      <RouteSeo />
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
