import { Switch, Route } from "wouter";
import { queryClient, apiRequest } from "./lib/queryClient";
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
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Terms from "@/pages/Terms";
import OperatorDashboard from "@/pages/OperatorDashboard";
import NotFound from "@/pages/not-found";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { LanguageProvider, useTranslation } from "@/lib/i18n";
import { useEffect, useState } from "react";

function SubscriptionSuccess() {
  const { language } = useTranslation();
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    
    if (sessionId) {
      apiRequest("POST", "/api/stripe/verify-session", { sessionId })
        .then(() => {
          setVerified(true);
          queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
        })
        .catch((err) => {
          console.error("Verification error:", err);
          setError(err.message);
        })
        .finally(() => {
          setVerifying(false);
        });
    } else {
      setVerifying(false);
      setVerified(true);
    }
  }, []);

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-slate-600">
            {language === 'ar' ? 'جاري التحقق من الاشتراك...' : 'Verifying subscription...'}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
          <p className="text-red-600 mb-4">{error}</p>
          <Button asChild>
            <a href="/pricing">{language === 'ar' ? 'العودة للأسعار' : 'Back to Pricing'}</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          {language === 'ar' ? 'تم تفعيل الاشتراك!' : 'Subscription Active!'}
        </h1>
        <p className="text-slate-600 mb-6">
          {language === 'ar' 
            ? 'شكراً لاشتراكك. يمكنك الآن إدراج مواقف السيارات الخاصة بك.'
            : 'Thank you for subscribing. You can now list your parking spaces.'}
        </p>
        <Button asChild data-testid="button-add-first-listing">
          <a href="/add-listing">
            {language === 'ar' ? 'أضف إعلانك الأول' : 'Add Your First Listing'}
          </a>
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
          return <><Landing /><Home /></>;
        }} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/terms" component={Terms} />
        <Route path="/bookings" component={Bookings} />
        <Route path="/profile" component={Profile} />
        <Route path="/add-listing" component={AddListing} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/operator" component={OperatorDashboard} />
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
