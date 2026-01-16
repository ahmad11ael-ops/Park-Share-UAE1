import { ReactNode, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Map as MapIcon, Calendar, User, LogOut, PlusCircle, DollarSign } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage, useTranslation } from "@/lib/i18n";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { t, language } = useTranslation();
  const { isRTL } = useLanguage();

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
  }, [isRTL]);

  const navItems = [
    { href: "/", label: t('home'), icon: MapIcon, testId: "nav-explore" },
    { href: "/bookings", label: t('bookings'), icon: Calendar, testId: "nav-bookings" },
    { href: "/pricing", label: t('pricing'), icon: DollarSign, testId: "nav-pricing" },
    { href: "/profile", label: t('profile'), icon: User, testId: "nav-profile" },
  ];

  if (!isAuthenticated) {
    // Return simpler layout for unauthenticated landing page
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20 md:pb-0">
      {/* Desktop Header */}
      <header className="hidden md:flex items-center justify-between px-8 py-4 bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <span className="text-xl font-display font-bold text-primary">ParkShare UAE</span>
        </div>

        <nav className="flex items-center gap-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={location === item.href ? "secondary" : "ghost"}
                size="sm"
                data-testid={item.testId}
              >
                <item.icon className="w-4 h-4 mr-2" />
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/add-listing">
            <Button data-testid="button-list-spot">
              <PlusCircle className="w-4 h-4 mr-2" />
              {t('addListing')}
            </Button>
          </Link>
          <LanguageSwitcher />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => logout()}
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-50 pb-safe shadow-lg">
        <div className="flex justify-around items-center py-2">
          {navItems.slice(0, 4).map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex flex-col items-center gap-1 p-2 rounded-lg cursor-pointer ${
                  location === item.href
                    ? "text-primary bg-primary/5"
                    : "text-slate-400"
                }`}
                data-testid={`mobile-${item.testId}`}
              >
                <item.icon className={`w-5 h-5 ${location === item.href ? "stroke-[2.5px]" : "stroke-2"}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
