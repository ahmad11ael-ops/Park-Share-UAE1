import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Listing } from "@shared/schema";

interface ParkingMapProps {
  listings: Listing[];
  onMarkerClick: (listing: Listing) => void;
  selectedListing?: Listing | null;
  userLocation?: { lat: number; lng: number } | null;
  mapCenter?: { lat: number; lng: number; zoom: number } | null;
}

export function ParkingMap({ listings, onMarkerClick, selectedListing, userLocation, mapCenter }: ParkingMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const searchMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = L.map(mapContainerRef.current).setView([25.2048, 55.2708], 11);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(mapRef.current);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    listings.forEach((listing) => {
      const lat = parseFloat(listing.latitude as string);
      const lng = parseFloat(listing.longitude as string);
      
      if (isNaN(lat) || isNaN(lng)) return;

      const isSelected = selectedListing?.id === listing.id;
      
      const priceColor = (listing.priceHourly || 0) <= 10 
        ? "#10b981" 
        : (listing.priceHourly || 0) <= 20 
          ? "#f59e0b" 
          : "#ef4444";

      const icon = L.divIcon({
        className: "custom-marker",
        html: `
          <div style="
            background: ${isSelected ? '#0D7377' : priceColor};
            color: white;
            padding: 6px 10px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            border: 2px solid white;
            white-space: nowrap;
            transform: ${isSelected ? 'scale(1.2)' : 'scale(1)'};
            transition: transform 0.2s ease;
          ">
            AED ${listing.priceHourly}/hr
          </div>
        `,
        iconSize: [80, 30],
        iconAnchor: [40, 15],
      });

      const marker = L.marker([lat, lng], { icon })
        .addTo(mapRef.current!)
        .on("click", () => onMarkerClick(listing));

      markersRef.current.push(marker);
    });
  }, [listings, selectedListing, onMarkerClick]);

  useEffect(() => {
    if (!mapRef.current || !selectedListing) return;
    
    const lat = parseFloat(selectedListing.latitude as string);
    const lng = parseFloat(selectedListing.longitude as string);
    
    if (!isNaN(lat) && !isNaN(lng)) {
      mapRef.current.setView([lat, lng], 14, { animate: true });
    }
  }, [selectedListing]);

  // Handle user location marker
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove existing user marker
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation) {
      const userIcon = L.divIcon({
        className: "user-location-marker",
        html: `
          <div style="
            width: 20px;
            height: 20px;
            background: #3b82f6;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 10px rgba(59, 130, 246, 0.5);
          "></div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(mapRef.current)
        .bindPopup("Your Location");

      // Center map on user location
      mapRef.current.setView([userLocation.lat, userLocation.lng], 13, { animate: true });
    }
  }, [userLocation]);

  // Handle map center change (when user selects a location from search)
  useEffect(() => {
    if (!mapRef.current || !mapCenter) return;
    
    // Remove existing search marker
    if (searchMarkerRef.current) {
      searchMarkerRef.current.remove();
      searchMarkerRef.current = null;
    }
    
    // Create a pulsing marker for the selected location
    const searchIcon = L.divIcon({
      className: "search-location-marker",
      html: `
        <div style="
          position: relative;
          width: 24px;
          height: 24px;
        ">
          <div style="
            position: absolute;
            width: 24px;
            height: 24px;
            background: #0D7377;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 4px 15px rgba(13, 115, 119, 0.4);
          "></div>
          <div style="
            position: absolute;
            width: 40px;
            height: 40px;
            left: -8px;
            top: -8px;
            background: rgba(13, 115, 119, 0.3);
            border-radius: 50%;
            animation: pulse 2s infinite;
          "></div>
        </div>
        <style>
          @keyframes pulse {
            0% { transform: scale(0.8); opacity: 1; }
            50% { transform: scale(1.2); opacity: 0.5; }
            100% { transform: scale(0.8); opacity: 1; }
          }
        </style>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    
    searchMarkerRef.current = L.marker([mapCenter.lat, mapCenter.lng], { icon: searchIcon })
      .addTo(mapRef.current);
    
    mapRef.current.setView([mapCenter.lat, mapCenter.lng], mapCenter.zoom, { animate: true });
  }, [mapCenter]);

  return (
    <div 
      ref={mapContainerRef} 
      className="h-full w-full rounded-2xl overflow-hidden"
      data-testid="parking-map"
    />
  );
}
