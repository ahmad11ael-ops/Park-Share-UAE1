import type { Listing } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { MapPin, Car, Shield, Ruler, Navigation2 } from "lucide-react";
import { motion } from "framer-motion";

interface ParkingCardProps {
  listing: Listing;
  onClick?: () => void;
  compact?: boolean;
  distance?: number;
}

export function ParkingCard({ listing, onClick, compact = false, distance }: ParkingCardProps) {
  // Use first photo or placeholder
  const imageUrl = listing.photos && listing.photos.length > 0 
    ? listing.photos[0] 
    : "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=60"; // parking garage placeholder

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={`group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:border-primary/20 transition-all cursor-pointer ${
        compact ? "flex flex-row h-32" : "flex flex-col"
      }`}
    >
      <div className={`relative ${compact ? "w-32 h-full shrink-0" : "w-full aspect-video"}`}>
        <img
          src={imageUrl}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className="backdrop-blur-md bg-white/90 text-primary font-bold shadow-sm">
            {listing.priceHourly} AED/hr
          </Badge>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-display font-bold text-lg text-slate-800 line-clamp-1 group-hover:text-primary transition-colors">
              {listing.title}
            </h3>
          </div>
          
          <div className="flex items-center gap-1.5 text-slate-500 text-sm mb-3">
            <MapPin className="w-3.5 h-3.5 text-coral-orange" />
            <span className="truncate">{listing.address}, {listing.city}</span>
            {distance !== undefined && (
              <span 
                className="flex items-center gap-1 text-primary font-medium ml-auto shrink-0"
                data-testid={`text-distance-${listing.id}`}
              >
                <Navigation2 className="w-3 h-3" />
                {distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`}
              </span>
            )}
          </div>

          {!compact && (
            <div className="flex gap-2 flex-wrap mb-4">
              <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-600 font-normal">
                <Car className="w-3 h-3 mr-1" />
                {listing.type}
              </Badge>
              <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-600 font-normal">
                <Ruler className="w-3 h-3 mr-1" />
                {listing.size}
              </Badge>
              {listing.features?.includes("CCTV") && (
                <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700 font-normal">
                  <Shield className="w-3 h-3 mr-1" />
                  Secure
                </Badge>
              )}
            </div>
          )}
        </div>

        {!compact && (
          <div className="pt-3 border-t flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Available Now</span>
            <span className="text-sm font-semibold text-accent hover:underline">View Details →</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
