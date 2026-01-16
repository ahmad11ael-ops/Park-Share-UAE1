import { useAuth } from "@/hooks/use-auth";
import { useProfile, useUpdateProfile } from "@/hooks/use-profiles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { Loader2, Phone, BadgeCheck, Save, Crown, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation, useLanguage } from "@/lib/i18n";
import { Link } from "wouter";

export default function Profile() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const { toast } = useToast();
  const { t, language } = useTranslation();
  const { isRTL } = useLanguage();

  const [formData, setFormData] = useState({
    phoneNumber: "",
    bio: "",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        phoneNumber: profile.phoneNumber || "",
        bio: profile.bio || "",
      });
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData, {
      onSuccess: () => {
        toast({ title: t('profileUpdated'), description: t('changesSaved') });
      },
    });
  };

  if (isLoading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;

  return (
    <div className={`max-w-2xl mx-auto px-4 py-12 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
        {/* Header with Avatar */}
        <div className="bg-primary/5 p-8 flex flex-col items-center border-b border-slate-100">
          <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg mb-4">
            <img 
              src={user?.profileImageUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.firstName}`} 
              alt="Profile" 
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <h1 className="text-2xl font-bold font-display text-slate-900">{user?.firstName} {user?.lastName}</h1>
          <p className="text-slate-500">{user?.email}</p>
          
          <div className="flex gap-2 mt-4">
            <div className="bg-white px-3 py-1 rounded-full text-xs font-bold text-primary border shadow-sm flex items-center gap-1">
              <BadgeCheck className="w-3 h-3 text-coral-orange" />
              {t('verifiedUser')}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-slate-700 font-semibold">{t('phoneNumber')}</Label>
            <div className="relative">
              <Phone className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-3 w-5 h-5 text-slate-400`} />
              <Input 
                id="phone" 
                value={formData.phoneNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                className={`${isRTL ? 'pr-10' : 'pl-10'} h-12 bg-slate-50 border-slate-200 focus:bg-white rounded-xl`}
                placeholder={t('phonePlaceholder')}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio" className="text-slate-700 font-semibold">{t('bio')}</Label>
            <Textarea 
              id="bio"
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              className="bg-slate-50 border-slate-200 focus:bg-white rounded-xl min-h-[120px]"
              placeholder={t('bioPlaceholder')}
            />
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              disabled={isPending}
              className="w-full h-12 rounded-xl text-lg font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
            >
              {isPending ? <Loader2 className={`animate-spin ${isRTL ? 'ml-2' : 'mr-2'}`} /> : <Save className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />}
              {t('saveChanges')}
            </Button>
          </div>
        </form>

        {/* Subscription Section */}
        <div className="p-8 border-t border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Crown className="w-5 h-5 text-primary" />
            {language === 'ar' ? 'الاشتراك' : 'Subscription'}
          </h3>
          
          {profile?.subscriptionTier && profile.subscriptionTier !== "free" ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <BadgeCheck className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-green-800">
                  {language === 'ar' ? 'اشتراك نشط' : 'Active Subscription'}
                </span>
              </div>
              <p className="text-green-700 text-sm mb-4">
                {language === 'ar' 
                  ? `خطتك الحالية: ${profile.subscriptionTier}`
                  : `Current plan: ${profile.subscriptionTier}`}
              </p>
              <Button 
                variant="outline"
                className="border-green-300 text-green-700 hover:bg-green-100"
                onClick={async () => {
                  try {
                    const res = await fetch("/api/stripe/portal", {
                      method: "POST",
                      credentials: "include",
                    });
                    const { url } = await res.json();
                    if (url) window.location.href = url;
                  } catch (error) {
                    toast({ title: t('error'), description: t('somethingWentWrong'), variant: "destructive" });
                  }
                }}
                data-testid="button-manage-subscription"
              >
                <CreditCard className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {language === 'ar' ? 'إدارة الاشتراك' : 'Manage Subscription'}
              </Button>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-slate-600 mb-4">
                {language === 'ar' 
                  ? 'لا يوجد لديك اشتراك نشط. اشترك الآن لإضافة مواقف السيارات.'
                  : 'You don\'t have an active subscription. Subscribe now to list parking spaces.'}
              </p>
              <Link href="/pricing">
                <Button className="bg-primary hover:bg-primary/90" data-testid="button-subscribe">
                  <Crown className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                  {language === 'ar' ? 'عرض الخطط' : 'View Plans'}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
