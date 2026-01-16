import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { ParkingListing } from "@shared/schema";
import { useCreateBooking } from "@/hooks/use-bookings";
import { format, addHours, differenceInHours } from "date-fns";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BookingModalProps {
  listing: ParkingListing | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BookingModal({ listing, isOpen, onClose }: BookingModalProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [hours, setHours] = useState(2);
  const { mutate: createBooking, isPending, isSuccess } = useCreateBooking();
  const { toast } = useToast();

  if (!listing) return null;

  const handleBooking = () => {
    if (!date) return;

    // Set start time to selected date + current time (simplified for demo)
    const startTime = new Date(date);
    const now = new Date();
    startTime.setHours(now.getHours() + 1, 0, 0, 0); // Start next hour

    const endTime = addHours(startTime, hours);
    const totalPrice = (listing.priceHourly || 10) * hours;

    createBooking(
      {
        listingId: listing.id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        totalPrice,
      },
      {
        onSuccess: () => {
          toast({
            title: "Booking Confirmed!",
            description: "You can pay cash upon arrival.",
          });
          setTimeout(onClose, 2000);
        },
        onError: (err) => {
          toast({
            title: "Booking Failed",
            description: err.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  const totalPrice = (listing.priceHourly || 10) * hours;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-2xl border-none shadow-2xl p-0 overflow-hidden">
        {isSuccess ? (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold font-display text-primary">Space Reserved!</h3>
            <p className="text-slate-500">Your spot is waiting for you.</p>
          </div>
        ) : (
          <>
            <div className="bg-primary p-6 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-display">Book this Spot</DialogTitle>
                <p className="text-primary-foreground/80 text-sm mt-1">{listing.title}</p>
              </DialogHeader>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Select Date</label>
                <div className="border rounded-xl p-2 bg-slate-50 flex justify-center">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border-none bg-transparent"
                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-semibold text-slate-700 block">Duration</label>
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {[1, 2, 4, 8, 24].map((h) => (
                    <button
                      key={h}
                      onClick={() => setHours(h)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                        hours === h
                          ? "bg-primary text-white shadow-lg shadow-primary/25 scale-105"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {h} Hours
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Total Price</p>
                  <p className="text-2xl font-bold text-primary font-display">{totalPrice} AED</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Cash on arrival</p>
                </div>
              </div>

              <Button 
                onClick={handleBooking} 
                disabled={isPending || !date}
                className="w-full h-12 rounded-xl text-lg font-bold bg-accent hover:bg-accent/90 shadow-lg shadow-accent/20"
              >
                {isPending ? (
                  <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Processing...</>
                ) : (
                  "Confirm Booking"
                )}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
