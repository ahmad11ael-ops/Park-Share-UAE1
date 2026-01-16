import { useState, useCallback } from "react";
import { useListings } from "@/hooks/use-listings";
import { useAuth } from "@/hooks/use-auth";
import { ParkingCard } from "@/components/ParkingCard";
import { BookingModal } from "@/components/BookingModal";
import { ParkingMap } from "@/components/ParkingMap";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Filter, Map as MapIcon, List, Navigation, Locate, X } from "lucide-react";
import type { Listing } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useTranslation, useLanguage } from "@/lib/i18n";

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export default function Home() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const [view, setView] = useState<"list" | "map">("map");
  const [search, setSearch] = useState("");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  
  const { data: listings, isLoading } = useListings({ city: search || undefined });

  const sortedListings = listings && userLocation 
    ? [...listings].sort((a, b) => {
        const distA = calculateDistance(userLocation.lat, userLocation.lng, parseFloat(a.latitude), parseFloat(a.longitude));
        const distB = calculateDistance(userLocation.lat, userLocation.lng, parseFloat(b.latitude), parseFloat(b.longitude));
        return distA - distB;
      })
    : listings;

  const handleMarkerClick = useCallback((listing: Listing) => {
    setSelectedListing(listing);
  }, []);

  const findNearMe = useCallback(() => {
    if (!navigator.geolocation) {
      toast({
        title: t('locationNotSupported'),
        description: t('locationNotSupportedDesc'),
        variant: "destructive"
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setIsLocating(false);
        toast({
          title: t('locationFound'),
          description: t('showingNearest'),
        });
      },
      (error) => {
        setIsLocating(false);
        toast({
          title: t('couldntGetLocation'),
          description: t('enableLocationAccess'),
          variant: "destructive"
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [toast, t]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-full bg-slate-50 flex flex-col">
      {/* Search Header */}
      <div className="sticky top-16 md:top-0 z-40 bg-white/80 backdrop-blur-md border-b px-4 py-4 md:px-8 md:py-6">
        <div className={`max-w-7xl mx-auto flex flex-col md:flex-row gap-4 justify-between items-center ${isRTL ? 'md:flex-row-reverse' : ''}`}>
          <div className="relative w-full md:w-96 group">
            <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors`} />
            <Input 
              placeholder={t('searchPlaceholder')} 
              className={`${isRTL ? 'pr-10' : 'pl-10'} h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-primary/20 rounded-xl transition-all`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search"
            />
          </div>
          
          <div className={`flex items-center gap-2 w-full md:w-auto ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Button
              variant={userLocation ? "default" : "outline"}
              size="sm"
              onClick={userLocation ? () => setUserLocation(null) : findNearMe}
              disabled={isLocating}
              data-testid="button-near-me"
            >
              {isLocating ? (
                <>{t('loading')}</>
              ) : userLocation ? (
                <><X className="w-4 h-4 mx-2" /> {t('clearLocation')}</>
              ) : (
                <><Locate className="w-4 h-4 mx-2" /> {t('nearMe')}</>
              )}
            </Button>
            
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <Button
                variant={view === "list" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setView("list")}
                data-testid="button-view-list"
              >
                <List className="w-4 h-4 mx-2" /> {t('list')}
              </Button>
              <Button
                variant={view === "map" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setView("map")}
                data-testid="button-view-map"
              >
                <MapIcon className="w-4 h-4 mx-2" /> {t('map')}
              </Button>
            </div>
            
            <Button variant="outline" size="icon" data-testid="button-filter">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 bg-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : listings?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
              <MapIcon className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">{t('noSpotsFound')}</h3>
            <p className="text-slate-500 max-w-sm">{t('noSpotsFoundDesc')}</p>
          </div>
        ) : view === "list" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            <AnimatePresence>
              {sortedListings?.map((listing, index) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                >
                  <ParkingCard 
                    listing={listing} 
                    onClick={() => setSelectedListing(listing)}
                    distance={userLocation ? calculateDistance(
                      userLocation.lat, userLocation.lng,
                      parseFloat(listing.latitude), parseFloat(listing.longitude)
                    ) : undefined}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="h-[calc(100vh-280px)] md:h-[calc(100vh-200px)] min-h-[350px] w-full rounded-3xl overflow-hidden shadow-xl border border-slate-200 relative">
            <ParkingMap 
              listings={sortedListings || []} 
              onMarkerClick={handleMarkerClick}
              selectedListing={selectedListing}
              userLocation={userLocation}
            />
            
            {selectedListing && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`absolute bottom-4 ${isRTL ? 'right-4 left-4 md:left-auto md:right-4' : 'left-4 right-4 md:right-4 md:left-auto'} md:w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden`}
              >
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-800 line-clamp-1">{selectedListing.title}</h3>
                    <Badge variant="secondary" className={`${isRTL ? 'mr-2' : 'ml-2'} shrink-0`}>{selectedListing.type}</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mb-3 line-clamp-1">{selectedListing.address}</p>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-2xl font-bold text-primary">{t('aed')} {selectedListing.priceHourly}</span>
                      <span className="text-slate-400 text-sm">{t('perHour')}</span>
                    </div>
                    <Button 
                      onClick={() => setSelectedListing(selectedListing)}
                      data-testid="button-book-now"
                    >
                      <Navigation className="w-4 h-4 mx-2" />
                      {t('bookNow')}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>

      <BookingModal 
        listing={selectedListing} 
        isOpen={!!selectedListing} 
        onClose={() => setSelectedListing(null)} 
      />
    </div>
  );
}
