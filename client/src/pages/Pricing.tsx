import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Star, Building2, Crown, ArrowRight, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

interface StripeProduct {
  product_id: string;
  name: string;
  description: string;
  metadata: Record<string, string>;
  price_id: string;
  unit_amount: number;
  currency: string;
  emirate: string;
}

const PLAN_CONFIG: Record<string, { features: string[]; popular?: boolean; isOperator?: boolean }> = {
  dubai: {
    features: [
      "1 parking space listing",
      "Visible on map & search",
      "Booking notifications",
      "In-app messaging",
      "Cash payments",
    ],
    popular: true,
  },
  sharjah: {
    features: [
      "1 parking space listing",
      "Visible on map & search",
      "Booking notifications",
      "In-app messaging",
      "Cash payments",
    ],
  },
  abudhabi: {
    features: [
      "1 parking space listing",
      "Visible on map & search",
      "Booking notifications",
      "In-app messaging",
      "Cash payments",
    ],
  },
  operator: {
    features: [
      "Unlimited listings in same facility",
      "Verified Operator badge",
      "Priority support",
      "Bulk hourly deals",
      "Analytics dashboard",
    ],
    isOperator: true,
  },
};

export default function Pricing() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  // Fetch products from Stripe
  const { data: products, isLoading: productsLoading } = useQuery<StripeProduct[]>({
    queryKey: ['/api/stripe/products'],
  });

  const handleSubscribe = async (priceId: string, emirate: string) => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }

    setLoadingPlan(emirate);

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ priceId, emirate }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create checkout");
      }

      const { url } = await res.json();
      if (url) {
        window.location.href = url;
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  // Build display plans from fetched products
  const displayPlans = products?.map(product => {
    const emirate = product.emirate || 'dubai';
    const config = PLAN_CONFIG[emirate] || PLAN_CONFIG.dubai;
    return {
      id: emirate,
      name: product.name.replace('ParkShare ', ''),
      price: Math.round((product.unit_amount || 0) / 100),
      description: product.description || `List your parking in ${emirate}`,
      priceId: product.price_id,
      ...config,
    };
  }) || [];

  // Sort plans: dubai first, then sharjah, abudhabi, operator
  const sortOrder = ['dubai', 'sharjah', 'abudhabi', 'operator'];
  displayPlans.sort((a, b) => sortOrder.indexOf(a.id) - sortOrder.indexOf(b.id));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/30 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Star className="w-3 h-3 mr-1" /> 7-Day Free Trial
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Start Earning from Your <span className="text-primary">Parking Space</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            List your parking space and connect with thousands of renters across the UAE. 
            Cancel anytime during your free trial.
          </p>
        </div>

        {/* Loading State */}
        {productsLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-2 text-slate-600">Loading plans...</span>
          </div>
        )}

        {/* Plans Grid */}
        {!productsLoading && displayPlans.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {displayPlans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl ${
                plan.popular ? "ring-2 ring-primary shadow-lg scale-105" : ""
              } ${plan.isOperator ? "md:col-span-2 lg:col-span-1 bg-gradient-to-br from-slate-900 to-slate-800 text-white" : ""}`}
            >
              {plan.popular && (
                <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                  Most Popular
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  {plan.isOperator ? (
                    <Building2 className="w-5 h-5" />
                  ) : (
                    <Crown className="w-5 h-5 text-amber-500" />
                  )}
                  <CardTitle className={plan.isOperator ? "text-white" : ""}>
                    {plan.name}
                  </CardTitle>
                </div>
                <CardDescription className={plan.isOperator ? "text-slate-300" : ""}>
                  {plan.description}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="mb-6">
                  <span className={`text-4xl font-bold ${plan.isOperator ? "text-white" : "text-slate-900"}`}>
                    AED {plan.price}
                  </span>
                  <span className={plan.isOperator ? "text-slate-300" : "text-slate-500"}>/month</span>
                </div>

                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className={`w-5 h-5 shrink-0 ${plan.isOperator ? "text-teal-400" : "text-primary"}`} />
                      <span className={`text-sm ${plan.isOperator ? "text-slate-200" : "text-slate-600"}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button 
                  className="w-full"
                  variant={plan.isOperator ? "secondary" : plan.popular ? "default" : "outline"}
                  onClick={() => handleSubscribe(plan.priceId, plan.id)}
                  disabled={loadingPlan === plan.id}
                  data-testid={`button-subscribe-${plan.id}`}
                >
                  {loadingPlan === plan.id ? (
                    "Processing..."
                  ) : (
                    <>
                      Start Free Trial <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        )}

        {/* No products available */}
        {!productsLoading && displayPlans.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-600">Subscription plans are being set up. Please check back shortly.</p>
          </div>
        )}

        {/* Additional Info */}
        <div className="text-center text-slate-500 text-sm">
          <p className="mb-2">
            <strong>Additional parking:</strong> +AED 39/month per extra space
          </p>
          <p className="mb-2">
            <strong>Annual plans:</strong> Get 20% off (pay for 10 months, get 12)
          </p>
          <p>
            All rental payments are made directly in cash between owner and renter.
            ParkShare only charges for listing subscriptions.
          </p>
        </div>
      </div>
    </div>
  );
}
