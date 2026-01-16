import { useState } from "react";
import { useListings } from "@/hooks/use-listings";
import { ParkingCard } from "@/components/ParkingCard";
import { BookingModal } from "@/components/BookingModal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Map as MapIcon, List } from "lucide-react";
import { ParkingListing } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [view, setView] = useState<"list" | "map">("list");
  const [search, setSearch] = useState("");
  const [selectedListing, setSelectedListing] = useState<ParkingListing | null>(null);
  
  const { data: listings, isLoading } = useListings({ city: search || undefined });

  return (
    <div className="h-full bg-slate-50 flex flex-col">
      {/* Search Header */}
      <div className="sticky top-16 md:top-0 z-40 bg-white/80 backdrop-blur-md border-b px-4 py-4 md:px-8 md:py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by city (e.g. Dubai, Marina)..." 
              className="pl-10 h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-primary/20 rounded-xl transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setView("list")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                  view === "list" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <List className="w-4 h-4" /> List
              </button>
              <button
                onClick={() => setView("map")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                  view === "map" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <MapIcon className="w-4 h-4" /> Map
              </button>
            </div>
            
            <button className="h-10 w-10 flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
              <Filter className="w-4 h-4" />
            </button>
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
            <h3 className="text-xl font-bold text-slate-700 mb-2">No spots found</h3>
            <p className="text-slate-500 max-w-sm">Try adjusting your search to find available parking spaces.</p>
          </div>
        ) : view === "list" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            <AnimatePresence>
              {listings?.map((listing) => (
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
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="h-[600px] w-full rounded-3xl overflow-hidden shadow-xl border border-slate-200 bg-slate-100 flex items-center justify-center relative">
            {/* Placeholder for Map - In a real app, use react-map-gl here */}
            <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/Dubai_Marina_Skyline.jpg')] bg-cover opacity-20 bg-center" />
            <div className="z-10 text-center p-8 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg border border-white/50">
              <MapIcon className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-800">Map View Mode</h3>
              <p className="text-sm text-slate-500 mb-4">Interactive map integration coming soon.</p>
              <button 
                onClick={() => setView("list")}
                className="text-primary font-semibold hover:underline"
              >
                Switch to List View
              </button>
            </div>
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
