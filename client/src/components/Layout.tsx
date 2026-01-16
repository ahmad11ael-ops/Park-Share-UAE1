import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Home, Map as MapIcon, Calendar, User, LogIn, LogOut, Search, PlusCircle } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  const navItems = [
    { href: "/", label: "Explore", icon: MapIcon },
    { href: "/bookings", label: "My Bookings", icon: Calendar },
    { href: "/profile", label: "Profile", icon: User },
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

        <nav className="flex items-center gap-8">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer hover:text-primary ${
                  location === item.href ? "text-primary" : "text-slate-500"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </div>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/add-listing">
            <button className="px-4 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors flex items-center gap-2 text-sm shadow-lg shadow-accent/20">
              <PlusCircle className="w-4 h-4" />
              List Spot
            </button>
          </Link>
          <button
            onClick={() => logout()}
            className="p-2 text-slate-400 hover:text-destructive transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-50 pb-safe">
        <div className="flex justify-around items-center p-3">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all cursor-pointer ${
                  location === item.href
                    ? "text-primary bg-primary/5"
                    : "text-slate-400"
                }`}
              >
                <item.icon className={`w-6 h-6 ${location === item.href ? "stroke-[2.5px]" : "stroke-2"}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
