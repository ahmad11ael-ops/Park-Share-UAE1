import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Star, Building2, Crown, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useTranslation, useLanguage } from "@/lib/i18n";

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

const PLAN_CONFIG: Record<string, { features: string[]; featuresAr: string[]; popular?: boolean; isOperator?: boolean }> = {
  dubai: {
    features: [
      "1 parking space listing",
      "Visible on map & search",
      "Booking notifications",
      "Owner approval workflow",
      "Cash payments on-site",
    ],
    featuresAr: [
      "إعلان موقف واحد",
      "ظاهر على الخريطة والبحث",
      "إشعارات الحجز",
      "نظام موافقة المؤجر",
      "الدفع نقداً في الموقع",
    ],
    popular: true,
  },
  sharjah: {
    features: [
      "1 parking space listing",
      "Visible on map & search",
      "Booking notifications",
      "Owner approval workflow",
      "Cash payments on-site",
    ],
    featuresAr: [
      "إعلان موقف واحد",
      "ظاهر على الخريطة والبحث",
      "إشعارات الحجز",
      "نظام موافقة المؤجر",
      "الدفع نقداً في الموقع",
    ],
  },
  abudhabi: {
    features: [
      "1 parking space listing",
      "Visible on map & search",
      "Booking notifications",
      "Owner approval workflow",
      "Cash payments on-site",
    ],
    featuresAr: [
      "إعلان موقف واحد",
      "ظاهر على الخريطة والبحث",
      "إشعارات الحجز",
      "نظام موافقة المؤجر",
      "الدفع نقداً في الموقع",
    ],
  },
  operator: {
    features: [
      "Unlimited listings in same facility",
      "Dedicated account manager",
      "Priority support 24/7",
      "Bulk booking management",
      "Revenue analytics dashboard",
      "Custom branding options",
      "API access for integration",
      "Multi-location management",
    ],
    featuresAr: [
      "إعلانات غير محدودة في نفس المنشأة",
      "مدير حساب مخصص",
      "دعم ذو أولوية على مدار الساعة",
      "إدارة الحجوزات بالجملة",
      "لوحة تحليلات الإيرادات",
      "خيارات العلامة التجارية المخصصة",
      "الوصول إلى API للتكامل",
      "إدارة مواقع متعددة",
    ],
    isOperator: true,
  },
};

export default function Pricing() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { t, language } = useTranslation();
  const { isRTL } = useLanguage();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const { data: products, isLoading: productsLoading } = useQuery<StripeProduct[]>({
    queryKey: ['/api/stripe/products'],
  });

  const handleSubscribe = async (priceId: string, emirate: string) => {
    if (!isAuthenticated) {
      window.location.href = "/login";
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
        throw new Error(error.message || t('failedCheckout'));
      }

      const { url } = await res.json();
      if (url) {
        window.location.href = url;
      }
    } catch (error: any) {
      toast({
        title: t('error'),
        description: error.message || t('somethingWentWrong'),
        variant: "destructive",
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  const emirateNames: Record<string, { en: string; ar: string }> = {
    dubai: { en: 'Dubai', ar: 'دبي' },
    sharjah: { en: 'Sharjah', ar: 'الشارقة' },
    abudhabi: { en: 'Abu Dhabi', ar: 'أبوظبي' },
    operator: { en: 'any location (unlimited)', ar: 'أي موقع (غير محدود)' },
  };

  const displayPlans = products?.map(product => {
    const emirate = product.emirate || 'dubai';
    const config = PLAN_CONFIG[emirate] || PLAN_CONFIG.dubai;
    const emirateName = emirateNames[emirate] || emirateNames.dubai;
    const descriptionText = `${t('listParkingIn')} ${language === 'ar' ? emirateName.ar : emirateName.en}`;
    return {
      id: emirate,
      name: product.name.replace('ParkShare ', ''),
      price: Math.round((product.unit_amount || 0) / 100),
      description: descriptionText,
      priceId: product.price_id,
      features: language === 'ar' ? config.featuresAr : config.features,
      popular: config.popular,
      isOperator: config.isOperator,
    };
  }) || [];

  const sortOrder = ['dubai', 'sharjah', 'abudhabi', 'operator'];
  displayPlans.sort((a, b) => sortOrder.indexOf(a.id) - sortOrder.indexOf(b.id));

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/30 py-12 px-4 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Star className="w-3 h-3 mx-1" /> {t('freeTrialBadge')}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            {t('startEarning')}
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t('startEarningDesc')}
          </p>
        </div>

        {/* Loading State */}
        {productsLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className={`${isRTL ? 'mr-2' : 'ml-2'} text-slate-600`}>{t('loadingPlans')}</span>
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
                <div className={`absolute top-0 ${isRTL ? 'left-0 rounded-br-lg' : 'right-0 rounded-bl-lg'} bg-primary text-white text-xs font-bold px-3 py-1`}>
                  {t('mostPopular')}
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
                    {t('aed')} {plan.price}
                  </span>
                  <span className={plan.isOperator ? "text-slate-300" : "text-slate-500"}>{t('monthlyPrice')}</span>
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
                    t('loading')
                  ) : (
                    <>
                      {t('startFreeTrial')} <ArrowRight className={`w-4 h-4 ${isRTL ? 'mr-2 rotate-180' : 'ml-2'}`} />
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
            <p className="text-slate-600">{t('plansNotAvailable')}</p>
          </div>
        )}

        {/* Payment Methods */}
        <div className="text-center mb-6">
          <p className="text-slate-600 text-sm mb-3">
            {language === 'ar' ? 'طرق الدفع المقبولة:' : 'Accepted payment methods:'}
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-lg">
              <svg className="w-8 h-5" viewBox="0 0 32 20" fill="none">
                <rect width="32" height="20" rx="2" fill="#1A1F71"/>
                <text x="16" y="13" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">VISA</text>
              </svg>
              <span className="text-xs text-slate-600">Visa</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-lg">
              <svg className="w-8 h-5" viewBox="0 0 32 20" fill="none">
                <rect width="32" height="20" rx="2" fill="#EB001B"/>
                <circle cx="12" cy="10" r="6" fill="#EB001B"/>
                <circle cx="20" cy="10" r="6" fill="#F79E1B"/>
                <path d="M16 5.5a6 6 0 010 9" fill="#FF5F00"/>
              </svg>
              <span className="text-xs text-slate-600">Mastercard</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-lg">
              <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
                <rect width="20" height="20" rx="4" fill="black"/>
                <path d="M10 4L6 10H9V16L14 10H11L10 4Z" fill="white"/>
              </svg>
              <span className="text-xs text-slate-600">Apple Pay</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-lg">
              <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
                <rect width="20" height="20" rx="4" fill="#4285F4"/>
                <text x="10" y="13" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">G</text>
              </svg>
              <span className="text-xs text-slate-600">Google Pay</span>
            </div>
          </div>
        </div>

        {/* Auto-renewal notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center mb-6">
          <p className="text-amber-800 text-sm">
            {language === 'ar' 
              ? '⚡ الاشتراكات تتجدد تلقائياً كل شهر حتى الإلغاء. يمكنك إلغاء اشتراكك في أي وقت من صفحة الملف الشخصي.'
              : '⚡ Subscriptions auto-renew monthly until canceled. You can cancel anytime from your Profile page.'}
          </p>
        </div>

        {/* Additional Info */}
        <div className="text-center text-slate-500 text-sm">
          <p className="mb-2">
            <strong>{t('additionalParking')}</strong> {t('additionalParkingPrice')}
          </p>
          <p className="mb-2">
            <strong>{t('annualPlans')}</strong> {t('annualDiscount')}
          </p>
          <p>
            {t('rentalPaymentNote')}
          </p>
        </div>
      </div>
    </div>
  );
}
