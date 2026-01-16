import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { MapPin, Shield, Wallet } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useTranslation, useLanguage } from "@/lib/i18n";

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className={`min-h-screen bg-white font-sans text-slate-900 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-primary/80 z-10" />
        
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1512453979798-5ea904ac66de?w=1600&auto=format&fit=crop&q=80")' }} 
        />

        {/* Language Switcher - Fixed at top */}
        <div className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} z-30 flex gap-2`}>
          <LanguageSwitcher variant="landing" />
        </div>

        <div className={`relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-40 text-center ${isRTL ? 'lg:text-right' : 'lg:text-left'}`}>
          <div className="lg:w-1/2">
            <h1 className="text-5xl lg:text-7xl font-display font-extrabold text-white leading-tight mb-6 drop-shadow-sm">
              {t('heroTitle')}
            </h1>
            <p className="text-xl text-white/90 mb-10 leading-relaxed font-light max-w-lg">
              {t('heroSubtitle')}
            </p>
            <div className={`flex flex-col sm:flex-row gap-4 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
              <Button asChild size="lg" variant="secondary" data-testid="button-get-started">
                <a href="/api/login">{t('getStarted')}</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 text-white bg-white/10 backdrop-blur-sm" data-testid="button-learn-more">
                <a href="#features">{t('learnMore')}</a>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-display font-bold text-primary mb-4">{t('whyChoose')}</h2>
            <p className="text-slate-600 text-lg">{t('whyChooseSubtitle')}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={MapPin}
              title={t('primeLocations')}
              description={t('primeLocationsDesc')}
            />
            <FeatureCard 
              icon={Wallet}
              title={t('saveMoney')}
              description={t('saveMoneyDesc')}
            />
            <FeatureCard 
              icon={Shield}
              title={t('secureVerified')}
              description={t('secureVerifiedDesc')}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t py-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>{t('copyright')}</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group">
      <div className="w-14 h-14 bg-mint-light rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-xl font-bold font-display text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-500 leading-relaxed">{description}</p>
    </div>
  );
}
