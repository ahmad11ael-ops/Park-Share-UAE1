import { useState } from "react";
import { useCreateListing } from "@/hooks/use-listings";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MapPin, DollarSign, UploadCloud } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AddListing() {
  const [, setLocation] = useLocation();
  const { mutate: createListing, isPending } = useCreateListing();
  const { toast } = useToast();

  const [form, setForm] = useState({
    title: "",
    description: "",
    address: "",
    city: "Dubai",
    priceHourly: "",
    type: "Covered",
    size: "Standard",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createListing({
      ...form,
      priceHourly: Number(form.priceHourly),
      latitude: "25.2048", // Placeholder lat/long
      longitude: "55.2708",
      features: ["24/7 Access", "CCTV"],
      photos: ["https://images.unsplash.com/photo-1590674899505-1c5c4195e969?w=800&auto=format&fit=crop&q=60"], // Placeholder
      priceDaily: 0,
      priceMonthly: 0,
      isAvailable: true
    }, {
      onSuccess: () => {
        toast({ title: "Success!", description: "Your parking spot is now live." });
        setLocation("/");
      },
    });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-primary">List Your Space</h1>
        <p className="text-slate-500">Earn extra income by renting out your parking spot.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        
        {/* Basic Info */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Details</h3>
          
          <div className="space-y-2">
            <Label>Listing Title</Label>
            <Input 
              value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Covered Parking in Marina Tower"
              className="bg-slate-50 border-slate-200 rounded-xl"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <select 
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                value={form.type}
                onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
              >
                <option>Covered</option>
                <option>Open-air</option>
                <option>Basement</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Size</Label>
              <select 
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                value={form.size}
                onChange={e => setForm(p => ({ ...p, size: e.target.value }))}
              >
                <option>Compact</option>
                <option>Standard</option>
                <option>Large / SUV</option>
              </select>
            </div>
          </div>
        </section>

        {/* Location */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Location</h3>
          <div className="space-y-2">
            <Label>Address</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
              <Input 
                value={form.address}
                onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                placeholder="Building Name, Street"
                className="pl-10 bg-slate-50 border-slate-200 rounded-xl"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>City</Label>
            <Input 
              value={form.city}
              onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
              className="bg-slate-50 border-slate-200 rounded-xl"
              required
            />
          </div>
        </section>

        {/* Pricing */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Pricing</h3>
          <div className="space-y-2">
            <Label>Hourly Rate (AED)</Label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 font-bold text-slate-400 text-sm">AED</span>
              <Input 
                type="number"
                value={form.priceHourly}
                onChange={e => setForm(p => ({ ...p, priceHourly: e.target.value }))}
                placeholder="10"
                className="pl-12 bg-slate-50 border-slate-200 rounded-xl"
                required
              />
            </div>
            <p className="text-xs text-slate-400">Suggested price: 10-25 AED/hr for this area.</p>
          </div>
        </section>
        
        {/* Description */}
        <div className="space-y-2">
            <Label>Description</Label>
            <Textarea 
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              className="bg-slate-50 border-slate-200 rounded-xl min-h-[100px]"
              placeholder="Access instructions, special features..."
              required
            />
        </div>

        <Button 
          type="submit" 
          disabled={isPending}
          className="w-full h-14 text-lg font-bold rounded-xl bg-primary shadow-xl shadow-primary/20 hover:bg-primary/90"
        >
          {isPending ? "Creating Listing..." : "Publish Listing"}
        </Button>
      </form>
    </div>
  );
}
