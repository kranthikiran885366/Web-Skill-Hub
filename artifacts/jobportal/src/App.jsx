import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { useLocation } from "wouter";

import Home from "@/pages/Home.jsx";
import Jobs from "@/pages/Jobs.jsx";
import JobDetail from "@/pages/OpportunityDetail.jsx";
import Companies from "@/pages/Companies.jsx";
import CompanyDetail from "@/pages/CompanyDetail.jsx";
import Login from "@/pages/Login.jsx";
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
import Admin from "@/pages/Admin.jsx";

const queryClient = new QueryClient();

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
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
        <Route path="/signup" component={Signup} />
        <Route path="/forgot-password" component={ForgotPassword} />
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
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
