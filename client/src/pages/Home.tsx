import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useListings } from "@/hooks/use-listings";
import { useAuth } from "@/hooks/use-auth";
import { ParkingCard } from "@/components/ParkingCard";
import { BookingModal } from "@/components/BookingModal";
import { ParkingMap } from "@/components/ParkingMap";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Filter, Map as MapIcon, List, Navigation, Locate, X, MapPin, Building2, Building, ExternalLink } from "lucide-react";
import { SiWaze, SiGooglemaps } from "react-icons/si";
import type { Listing } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useTranslation, useLanguage } from "@/lib/i18n";

// UAE Locations data with bilingual support and coordinates
const uaeLocations = [
  // Emirates (Main Cities)
  { nameEn: "Dubai", nameAr: "دبي", type: "emirate", lat: 25.2048, lng: 55.2708, zoom: 11 },
  { nameEn: "Abu Dhabi", nameAr: "أبوظبي", type: "emirate", lat: 24.4539, lng: 54.3773, zoom: 11 },
  { nameEn: "Sharjah", nameAr: "الشارقة", type: "emirate", lat: 25.3462, lng: 55.4211, zoom: 12 },
  { nameEn: "Ajman", nameAr: "عجمان", type: "emirate", lat: 25.4052, lng: 55.5136, zoom: 12 },
  { nameEn: "Ras Al Khaimah", nameAr: "رأس الخيمة", type: "emirate", lat: 25.7895, lng: 55.9432, zoom: 12 },
  { nameEn: "Fujairah", nameAr: "الفجيرة", type: "emirate", lat: 25.1288, lng: 56.3264, zoom: 12 },
  { nameEn: "Umm Al Quwain", nameAr: "أم القيوين", type: "emirate", lat: 25.5647, lng: 55.5533, zoom: 13 },
  
  // Dubai Areas
  { nameEn: "Dubai Marina", nameAr: "دبي مارينا", type: "area", emirate: "Dubai", lat: 25.0805, lng: 55.1403, zoom: 15 },
  { nameEn: "Downtown Dubai", nameAr: "وسط مدينة دبي", type: "area", emirate: "Dubai", lat: 25.1972, lng: 55.2744, zoom: 15 },
  { nameEn: "Business Bay", nameAr: "الخليج التجاري", type: "area", emirate: "Dubai", lat: 25.1851, lng: 55.2628, zoom: 15 },
  { nameEn: "Jumeirah Beach Residence (JBR)", nameAr: "جميرا بيتش ريزيدنس", type: "area", emirate: "Dubai", lat: 25.0769, lng: 55.1332, zoom: 16 },
  { nameEn: "Palm Jumeirah", nameAr: "نخلة جميرا", type: "area", emirate: "Dubai", lat: 25.1124, lng: 55.1390, zoom: 14 },
  { nameEn: "Jumeirah Lakes Towers (JLT)", nameAr: "أبراج بحيرات جميرا", type: "area", emirate: "Dubai", lat: 25.0693, lng: 55.1498, zoom: 15 },
  { nameEn: "DIFC", nameAr: "مركز دبي المالي العالمي", type: "area", emirate: "Dubai", lat: 25.2099, lng: 55.2796, zoom: 16 },
  { nameEn: "Deira", nameAr: "ديرة", type: "area", emirate: "Dubai", lat: 25.2697, lng: 55.3095, zoom: 14 },
  { nameEn: "Bur Dubai", nameAr: "بر دبي", type: "area", emirate: "Dubai", lat: 25.2545, lng: 55.2908, zoom: 14 },
  { nameEn: "Al Barsha", nameAr: "البرشاء", type: "area", emirate: "Dubai", lat: 25.1008, lng: 55.2024, zoom: 14 },
  { nameEn: "Al Quoz", nameAr: "القوز", type: "area", emirate: "Dubai", lat: 25.1359, lng: 55.2286, zoom: 14 },
  { nameEn: "Dubai Silicon Oasis", nameAr: "واحة دبي للسيليكون", type: "area", emirate: "Dubai", lat: 25.1212, lng: 55.3773, zoom: 14 },
  { nameEn: "Dubai Sports City", nameAr: "مدينة دبي الرياضية", type: "area", emirate: "Dubai", lat: 25.0377, lng: 55.2183, zoom: 14 },
  { nameEn: "Motor City", nameAr: "موتور سيتي", type: "area", emirate: "Dubai", lat: 25.0469, lng: 55.2347, zoom: 14 },
  { nameEn: "Arabian Ranches", nameAr: "المرابع العربية", type: "area", emirate: "Dubai", lat: 25.0580, lng: 55.2700, zoom: 14 },
  { nameEn: "Dubai Hills", nameAr: "دبي هيلز", type: "area", emirate: "Dubai", lat: 25.1057, lng: 55.2442, zoom: 14 },
  { nameEn: "City Walk", nameAr: "سيتي ووك", type: "area", emirate: "Dubai", lat: 25.2069, lng: 55.2644, zoom: 16 },
  { nameEn: "Al Nahda Dubai", nameAr: "النهضة دبي", type: "area", emirate: "Dubai", lat: 25.2886, lng: 55.3651, zoom: 15 },
  { nameEn: "Al Karama", nameAr: "الكرامة", type: "area", emirate: "Dubai", lat: 25.2395, lng: 55.3001, zoom: 15 },
  { nameEn: "International City", nameAr: "المدينة العالمية", type: "area", emirate: "Dubai", lat: 25.1585, lng: 55.4008, zoom: 14 },
  { nameEn: "Dubai Investment Park", nameAr: "مجمع دبي للاستثمار", type: "area", emirate: "Dubai", lat: 24.9858, lng: 55.1553, zoom: 13 },
  { nameEn: "Jebel Ali", nameAr: "جبل علي", type: "area", emirate: "Dubai", lat: 25.0055, lng: 55.0830, zoom: 13 },
  
  // Abu Dhabi Areas
  { nameEn: "Al Reem Island", nameAr: "جزيرة الريم", type: "area", emirate: "Abu Dhabi", lat: 24.4989, lng: 54.4003, zoom: 14 },
  { nameEn: "Yas Island", nameAr: "جزيرة ياس", type: "area", emirate: "Abu Dhabi", lat: 24.4912, lng: 54.6087, zoom: 14 },
  { nameEn: "Saadiyat Island", nameAr: "جزيرة السعديات", type: "area", emirate: "Abu Dhabi", lat: 24.5386, lng: 54.4328, zoom: 14 },
  { nameEn: "Al Maryah Island", nameAr: "جزيرة المارية", type: "area", emirate: "Abu Dhabi", lat: 24.4965, lng: 54.3902, zoom: 16 },
  { nameEn: "Corniche", nameAr: "الكورنيش", type: "area", emirate: "Abu Dhabi", lat: 24.4746, lng: 54.3435, zoom: 15 },
  { nameEn: "Khalifa City", nameAr: "مدينة خليفة", type: "area", emirate: "Abu Dhabi", lat: 24.4213, lng: 54.5771, zoom: 14 },
  { nameEn: "Al Khalidiya", nameAr: "الخالدية", type: "area", emirate: "Abu Dhabi", lat: 24.4663, lng: 54.3555, zoom: 15 },
  { nameEn: "Al Mushrif", nameAr: "المشرف", type: "area", emirate: "Abu Dhabi", lat: 24.4446, lng: 54.3981, zoom: 15 },
  { nameEn: "Tourist Club Area", nameAr: "منطقة النادي السياحي", type: "area", emirate: "Abu Dhabi", lat: 24.4894, lng: 54.3650, zoom: 15 },
  { nameEn: "Al Bateen", nameAr: "البطين", type: "area", emirate: "Abu Dhabi", lat: 24.4546, lng: 54.3378, zoom: 15 },
  
  // Sharjah Areas
  { nameEn: "Al Majaz", nameAr: "المجاز", type: "area", emirate: "Sharjah", lat: 25.3270, lng: 55.3886, zoom: 15 },
  { nameEn: "Al Nahda Sharjah", nameAr: "النهضة الشارقة", type: "area", emirate: "Sharjah", lat: 25.3080, lng: 55.3700, zoom: 15 },
  { nameEn: "Al Khan", nameAr: "الخان", type: "area", emirate: "Sharjah", lat: 25.3200, lng: 55.3760, zoom: 15 },
  { nameEn: "Al Qasimia", nameAr: "القاسمية", type: "area", emirate: "Sharjah", lat: 25.3540, lng: 55.3920, zoom: 15 },
  { nameEn: "Al Taawun", nameAr: "التعاون", type: "area", emirate: "Sharjah", lat: 25.3150, lng: 55.3750, zoom: 15 },
  { nameEn: "Muwaileh", nameAr: "مويلح", type: "area", emirate: "Sharjah", lat: 25.3100, lng: 55.4600, zoom: 14 },
  
  // Famous Towers & Buildings (precise coordinates)
  { nameEn: "Burj Khalifa", nameAr: "برج خليفة", type: "tower", emirate: "Dubai", lat: 25.1972, lng: 55.2744, zoom: 17 },
  { nameEn: "Marina Gate", nameAr: "مارينا جيت", type: "tower", emirate: "Dubai", lat: 25.0800, lng: 55.1395, zoom: 17 },
  { nameEn: "Cayan Tower", nameAr: "برج كيان", type: "tower", emirate: "Dubai", lat: 25.0920, lng: 55.1440, zoom: 17 },
  { nameEn: "Princess Tower", nameAr: "برج الأميرة", type: "tower", emirate: "Dubai", lat: 25.0930, lng: 55.1450, zoom: 17 },
  { nameEn: "23 Marina", nameAr: "23 مارينا", type: "tower", emirate: "Dubai", lat: 25.0918, lng: 55.1432, zoom: 17 },
  { nameEn: "Damac Heights", nameAr: "داماك هايتس", type: "tower", emirate: "Dubai", lat: 25.0860, lng: 55.1410, zoom: 17 },
  { nameEn: "The Address Downtown", nameAr: "العنوان داون تاون", type: "tower", emirate: "Dubai", lat: 25.1925, lng: 55.2770, zoom: 17 },
  { nameEn: "Index Tower", nameAr: "برج إندكس", type: "tower", emirate: "Dubai", lat: 25.2187, lng: 55.2815, zoom: 17 },
  { nameEn: "Emirates Towers", nameAr: "أبراج الإمارات", type: "tower", emirate: "Dubai", lat: 25.2170, lng: 55.2824, zoom: 17 },
  { nameEn: "Etihad Towers", nameAr: "أبراج الاتحاد", type: "tower", emirate: "Abu Dhabi", lat: 24.4620, lng: 54.3312, zoom: 17 },
  { nameEn: "Al Bahar Towers", nameAr: "أبراج البحر", type: "tower", emirate: "Abu Dhabi", lat: 24.4216, lng: 54.4344, zoom: 17 },
  { nameEn: "Landmark Tower", nameAr: "برج لاندمارك", type: "tower", emirate: "Abu Dhabi", lat: 24.4538, lng: 54.3705, zoom: 17 },
  
  // Malls (precise coordinates)
  { nameEn: "Dubai Mall", nameAr: "دبي مول", type: "mall", emirate: "Dubai", lat: 25.1985, lng: 55.2796, zoom: 16 },
  { nameEn: "Mall of the Emirates", nameAr: "مول الإمارات", type: "mall", emirate: "Dubai", lat: 25.1181, lng: 55.2006, zoom: 16 },
  { nameEn: "Ibn Battuta Mall", nameAr: "ابن بطوطة مول", type: "mall", emirate: "Dubai", lat: 25.0444, lng: 55.1177, zoom: 16 },
  { nameEn: "City Centre Deira", nameAr: "سيتي سنتر ديرة", type: "mall", emirate: "Dubai", lat: 25.2520, lng: 55.3305, zoom: 16 },
  { nameEn: "Yas Mall", nameAr: "ياس مول", type: "mall", emirate: "Abu Dhabi", lat: 24.4880, lng: 54.6088, zoom: 16 },
  { nameEn: "Sahara Centre", nameAr: "مركز الصحراء", type: "mall", emirate: "Sharjah", lat: 25.3038, lng: 55.3772, zoom: 16 },
];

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
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number; zoom: number } | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<typeof uaeLocations[0] | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();
  
  const { data: listings, isLoading } = useListings({ city: search || undefined });

  // Filter suggestions based on search input
  const filteredSuggestions = useMemo(() => {
    if (!search.trim()) {
      // Show all locations grouped by type when no search
      return uaeLocations;
    }
    const searchLower = search.toLowerCase();
    return uaeLocations.filter(loc => 
      loc.nameEn.toLowerCase().includes(searchLower) || 
      loc.nameAr.includes(search)
    );
  }, [search]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectLocation = (location: typeof uaeLocations[0]) => {
    setSearch(language === 'ar' ? location.nameAr : location.nameEn);
    setShowSuggestions(false);
    setSelectedLocation(location);
    // Pan the map to the selected location
    setMapCenter({ lat: location.lat, lng: location.lng, zoom: location.zoom });
    // Switch to map view to show the location
    setView("map");
    toast({
      title: language === 'ar' ? 'تم العثور على الموقع' : 'Location Found',
      description: language === 'ar' ? location.nameAr : location.nameEn,
    });
  };

  const getTypeIcon = (type: string) => {
    switch(type) {
      case 'emirate': return <MapPin className="w-4 h-4 text-teal-600" />;
      case 'area': return <Navigation className="w-4 h-4 text-blue-500" />;
      case 'tower': return <Building2 className="w-4 h-4 text-orange-500" />;
      case 'mall': return <Building className="w-4 h-4 text-purple-500" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    if (language === 'ar') {
      switch(type) {
        case 'emirate': return 'إمارة';
        case 'area': return 'منطقة';
        case 'tower': return 'برج';
        case 'mall': return 'مول';
        default: return '';
      }
    }
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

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
          <div className="relative w-full md:w-96 group" ref={searchRef}>
            <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors z-10`} />
            <Input 
              placeholder={t('searchPlaceholder')} 
              className={`${isRTL ? 'pr-10' : 'pl-10'} h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-teal-200 rounded-xl transition-all`}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              data-testid="input-search"
            />
            
            {/* Location Suggestions Dropdown */}
            {showSuggestions && (
              <div className={`absolute top-full mt-2 w-full bg-white rounded-xl shadow-lg border border-slate-200 max-h-80 overflow-y-auto z-50 ${isRTL ? 'text-right' : 'text-left'}`}>
                {filteredSuggestions.length === 0 ? (
                  <div className="p-4 text-center text-slate-500">
                    {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
                  </div>
                ) : (
                  <>
                    {/* Group by type */}
                    {['emirate', 'area', 'tower', 'mall'].map(type => {
                      const typeLocations = filteredSuggestions.filter(loc => loc.type === type);
                      if (typeLocations.length === 0) return null;
                      
                      return (
                        <div key={type}>
                          <div className={`px-3 py-2 bg-slate-50 text-xs font-semibold text-slate-500 uppercase sticky top-0 ${isRTL ? 'text-right' : 'text-left'}`}>
                            {getTypeLabel(type)} ({typeLocations.length})
                          </div>
                          {typeLocations.map((location, idx) => (
                            <button
                              key={`${type}-${idx}`}
                              className={`w-full px-4 py-3 flex items-center gap-3 hover-elevate cursor-pointer border-b border-slate-100 last:border-0 ${isRTL ? 'flex-row-reverse' : ''}`}
                              onClick={() => handleSelectLocation(location)}
                              data-testid={`suggestion-${location.nameEn.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              {getTypeIcon(type)}
                              <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                                <p className="font-medium text-slate-800">
                                  {language === 'ar' ? location.nameAr : location.nameEn}
                                </p>
                                <p className="text-xs text-slate-400">
                                  {language === 'ar' ? location.nameEn : location.nameAr}
                                  {location.emirate && ` • ${location.emirate}`}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            )}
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
              mapCenter={mapCenter}
            />
            
            {selectedLocation && !selectedListing && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden z-10`}
              >
                <div className="p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="font-medium text-slate-800">
                      {language === 'ar' ? selectedLocation.nameAr : selectedLocation.nameEn}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-6 h-6"
                      onClick={() => setSelectedLocation(null)}
                      data-testid="button-close-location"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`https://waze.com/ul?ll=${selectedLocation.lat},${selectedLocation.lng}&navigate=yes`, '_blank')}
                      data-testid="button-location-waze"
                    >
                      <SiWaze className="w-4 h-4" />
                      <span className={isRTL ? 'mr-1' : 'ml-1'}>Waze</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedLocation.lat},${selectedLocation.lng}`, '_blank')}
                      data-testid="button-location-google"
                    >
                      <SiGooglemaps className="w-4 h-4" />
                      <span className={isRTL ? 'mr-1' : 'ml-1'}>Google</span>
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
            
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
                  
                  <div className="flex gap-2 mb-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => window.open(`https://waze.com/ul?ll=${selectedListing.latitude},${selectedListing.longitude}&navigate=yes`, '_blank')}
                      data-testid="button-navigate-waze"
                    >
                      <SiWaze className="w-4 h-4" />
                      <span className={isRTL ? 'mr-1' : 'ml-1'}>Waze</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedListing.latitude},${selectedListing.longitude}`, '_blank')}
                      data-testid="button-navigate-google"
                    >
                      <SiGooglemaps className="w-4 h-4" />
                      <span className={isRTL ? 'mr-1' : 'ml-1'}>Google</span>
                    </Button>
                  </div>
                  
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
