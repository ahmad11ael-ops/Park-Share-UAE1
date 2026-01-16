import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Bookings from "@/pages/Bookings";
import Profile from "@/pages/Profile";
import AddListing from "@/pages/AddListing";
import Pricing from "@/pages/Pricing";
import NotFound from "@/pages/not-found";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { LanguageProvider } from "@/lib/i18n";

function SubscriptionSuccess() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Subscription Active!</h1>
        <p className="text-slate-600 mb-6">Thank you for subscribing. You can now list your parking spaces.</p>
        <Button asChild data-testid="button-add-first-listing">
          <a href="/add-listing">Add Your First Listing</a>
        </Button>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={() => {
          // Conditional rendering handled inside components or via redirects
          // but here we can just render Home which handles its own empty states
          // or Landing if not logged in (handled inside Landing component logic)
          return <><Landing /><Home /></>;
        }} />
        <Route path="/bookings" component={Bookings} />
        <Route path="/profile" component={Profile} />
        <Route path="/add-listing" component={AddListing} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/subscription/success" component={SubscriptionSuccess} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
