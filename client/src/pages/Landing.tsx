import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { MapPin, Shield, Wallet, ArrowRight } from "lucide-react";

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (isAuthenticated) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-primary/80 z-10" />
        
        {/* Background Image - Dubai skyline or parking visual */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1512453979798-5ea904ac66de?w=1600&auto=format&fit=crop&q=80")' }} 
        />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-40 text-center lg:text-left">
          <div className="lg:w-1/2">
            <h1 className="text-5xl lg:text-7xl font-display font-extrabold text-white leading-tight mb-6 drop-shadow-sm">
              Parking made <span className="text-coral-orange">simple</span> in UAE.
            </h1>
            <p className="text-xl text-white/90 mb-10 leading-relaxed font-light max-w-lg">
              Find secure parking spots instantly or rent out your unused space to earn extra income. The Airbnb for parking has arrived.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="/api/login">
                <Button className="w-full sm:w-auto h-14 px-8 rounded-2xl bg-white text-primary text-lg font-bold hover:bg-slate-50 shadow-xl shadow-black/10 transition-transform hover:-translate-y-1">
                  Get Started
                </Button>
              </a>
              <Button variant="outline" className="w-full sm:w-auto h-14 px-8 rounded-2xl border-white/30 text-white bg-white/10 backdrop-blur-sm hover:bg-white/20 text-lg font-medium">
                Learn More
              </Button>
            </div>
          </div>
        </div>

        {/* Floating Phone Mockup (Visual only) */}
        <div className="hidden lg:block absolute right-0 bottom-0 w-1/2 h-full z-20 pointer-events-none">
           {/* Can insert a phone mockup image here if needed */}
        </div>
      </div>

      {/* Features Grid */}
      <div className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-display font-bold text-primary mb-4">Why choose ParkShare?</h2>
            <p className="text-slate-600 text-lg">We connect drivers with space owners to solve the parking crisis, one spot at a time.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={MapPin}
              title="Prime Locations"
              description="Access hundreds of private parking spots in high-demand areas across Dubai and Abu Dhabi."
            />
            <FeatureCard 
              icon={Wallet}
              title="Save Money"
              description="Save up to 50% compared to traditional paid parking garages and street meters."
            />
            <FeatureCard 
              icon={Shield}
              title="Secure & Verified"
              description="Every host is verified with Emirates ID. Secure bookings and reliable spots guaranteed."
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t py-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© 2024 ParkShare UAE. All rights reserved.</p>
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
