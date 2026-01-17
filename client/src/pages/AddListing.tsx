import { useState, useEffect } from "react";
import { useCreateListing } from "@/hooks/use-listings";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MapPin, Crown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation, useLanguage } from "@/lib/i18n";
import { useProfile } from "@/hooks/use-profiles";
import { Link } from "wouter";

export default function AddListing() {
  const [, setLocation] = useLocation();
  const { mutate: createListing, isPending } = useCreateListing();
  const { toast } = useToast();
  const { t, language } = useTranslation();
  const { isRTL } = useLanguage();
  const { data: profile, isLoading: profileLoading } = useProfile();
  
  // Check if user has active subscription
  // Individual tiers: dubai, sharjah, abudhabi, northern (paid via Stripe)
  const individualTiers = ['dubai', 'sharjah', 'abudhabi', 'northern'];
  const hasIndividualSubscription = profile?.subscriptionTier && individualTiers.includes(profile.subscriptionTier);
  
  // Operators must be verified AND have operator tier
  const isVerifiedOperator = profile?.subscriptionTier === 'operator' && 
                              profile?.isOperator === true && 
                              profile?.operatorVerified === true;
  
  // For individual subscriptions, expiry date MUST be set and not expired
  // This prevents bypassing subscription by having a tier without proper Stripe subscription
  const isActiveIndividual = hasIndividualSubscription && 
    profile?.subscriptionExpiry && 
    new Date(profile.subscriptionExpiry) > new Date();
  
  // Must have either active individual subscription OR be verified operator
  const hasActiveSubscription = isActiveIndividual || isVerifiedOperator;

  const [form, setForm] = useState({
    title: "",
    description: "",
    address: "",
    city: "Dubai",
    priceHourly: "",
    type: "Covered",
    size: "Standard",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.title.trim()) {
      toast({
        title: t('error'),
        description: language === 'ar' ? 'يرجى إدخال عنوان الإعلان' : 'Please enter a listing title',
        variant: 'destructive'
      });
      return;
    }
    
    if (!form.address.trim()) {
      toast({
        title: t('error'),
        description: language === 'ar' ? 'يرجى إدخال العنوان' : 'Please enter an address',
        variant: 'destructive'
      });
      return;
    }
    
    if (!form.priceHourly || Number(form.priceHourly) <= 0) {
      toast({
        title: t('error'),
        description: language === 'ar' ? 'يرجى إدخال سعر صحيح' : 'Please enter a valid price',
        variant: 'destructive'
      });
      return;
    }
    
    createListing({
      ...form,
      priceHourly: Number(form.priceHourly),
      latitude: "25.2048",
      longitude: "55.2708",
      features: ["24/7 Access", "CCTV"],
      photos: ["https://images.unsplash.com/photo-1590674899505-1c5c4195e969?w=800&auto=format&fit=crop&q=60"],
      priceDaily: 0,
      priceMonthly: 0,
      isAvailable: true
    }, {
      onSuccess: () => {
        toast({ title: t('listingSuccess'), description: t('listingSuccessDesc') });
        setLocation("/");
      },
      onError: (error: any) => {
        console.error('Listing creation error:', error);
        
        let errorMessage = t('somethingWentWrong');
        
        if (error.message?.includes('SUBSCRIPTION_REQUIRED')) {
          errorMessage = language === 'ar' 
            ? 'يجب الاشتراك أولاً لإضافة مواقف'
            : 'Active subscription required to add listings';
        } else if (error.message?.includes('Validation')) {
          errorMessage = language === 'ar'
            ? 'يرجى التحقق من البيانات المدخلة'
            : 'Please check your input data';
        }
        
        toast({
          title: t('error'),
          description: errorMessage,
          variant: 'destructive'
        });
      }
    });
  };

  const typeOptions = language === 'ar' 
    ? [{ value: "Covered", label: t('covered') }, { value: "Open-air", label: t('openAir') }, { value: "Basement", label: t('basement') }]
    : [{ value: "Covered", label: "Covered" }, { value: "Open-air", label: "Open-air" }, { value: "Basement", label: "Basement" }];

  const sizeOptions = language === 'ar'
    ? [{ value: "Compact", label: t('compact') }, { value: "Standard", label: t('standard') }, { value: "Large / SUV", label: t('largeSuv') }]
    : [{ value: "Compact", label: "Compact" }, { value: "Standard", label: "Standard" }, { value: "Large / SUV", label: "Large / SUV" }];

  if (profileLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  // Show subscription required message if user doesn't have active subscription
  if (!hasActiveSubscription) {
    return (
      <div className={`max-w-2xl mx-auto px-4 py-8 pb-24 ${isRTL ? 'rtl' : 'ltr'}`}>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Crown className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold text-slate-900 mb-2">
            {language === 'ar' ? 'اشتراك مطلوب' : 'Subscription Required'}
          </h1>
          <p className="text-slate-500 mb-6">
            {language === 'ar' 
              ? 'تحتاج إلى اشتراك نشط لإضافة مواقف السيارات. اختر خطة تناسب احتياجاتك.'
              : 'You need an active subscription to list parking spaces. Choose a plan that fits your needs.'}
          </p>
          <Link href="/pricing">
            <Button className="bg-primary hover:bg-primary/90" data-testid="button-view-pricing">
              {language === 'ar' ? 'عرض الخطط' : 'View Plans'}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-2xl mx-auto px-4 py-8 pb-24 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-primary">{t('listYourSpaceTitle')}</h1>
        <p className="text-slate-500">{t('listYourSpaceSubtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        
        {/* Basic Info */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2">{t('details')}</h3>
          
          <div className="space-y-2">
            <Label>{t('listingTitle')}</Label>
            <Input 
              value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder={t('listingTitlePlaceholder')}
              className="bg-slate-50 border-slate-200 rounded-xl"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('type')}</Label>
              <select 
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                value={form.type}
                onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
              >
                {typeOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>{t('size')}</Label>
              <select 
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                value={form.size}
                onChange={e => setForm(p => ({ ...p, size: e.target.value }))}
              >
                {sizeOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Location */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2">{t('location')}</h3>
          <div className="space-y-2">
            <Label>{t('address')}</Label>
            <div className="relative">
              <MapPin className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-2.5 w-5 h-5 text-slate-400`} />
              <Input 
                value={form.address}
                onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                placeholder={t('addressPlaceholder')}
                className={`${isRTL ? 'pr-10' : 'pl-10'} bg-slate-50 border-slate-200 rounded-xl`}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t('city')}</Label>
            <Input 
              value={form.city}
              onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
              className="bg-slate-50 border-slate-200 rounded-xl"
              required
            />
          </div>
        </section>

        {/* Pricing */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2">{t('pricingSection')}</h3>
          <div className="space-y-2">
            <Label>{t('hourlyRate')}</Label>
            <div className="relative">
              <span className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-2.5 font-bold text-slate-400 text-sm`}>{t('aed')}</span>
              <Input 
                type="number"
                value={form.priceHourly}
                onChange={e => setForm(p => ({ ...p, priceHourly: e.target.value }))}
                placeholder="10"
                className={`${isRTL ? 'pr-12' : 'pl-12'} bg-slate-50 border-slate-200 rounded-xl`}
                required
              />
            </div>
            <p className="text-xs text-slate-400">{t('suggestedPrice')}</p>
          </div>
        </section>
        
        {/* Description */}
        <div className="space-y-2">
            <Label>{t('description')}</Label>
            <Textarea 
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              className="bg-slate-50 border-slate-200 rounded-xl min-h-[100px]"
              placeholder={t('descriptionPlaceholder')}
              required
            />
        </div>

        <Button 
          type="submit" 
          disabled={isPending}
          className="w-full h-14 text-lg font-bold rounded-xl bg-primary shadow-xl shadow-primary/20 hover:bg-primary/90"
        >
          {isPending ? t('loading') : t('publishListing')}
        </Button>
      </form>
    </div>
  );
}
