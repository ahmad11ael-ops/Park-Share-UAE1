import { useBookings, useCancelBooking } from "@/hooks/use-bookings";
import { ParkingCard } from "@/components/ParkingCard";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, MoreVertical, XCircle, AlertCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

export default function Bookings() {
  const { data: bookings, isLoading } = useBookings();
  const { mutate: cancelBooking } = useCancelBooking();
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 md:px-8">
      <h1 className="text-3xl font-display font-bold text-primary mb-2">My Bookings</h1>
      <p className="text-slate-500 mb-8">Manage your upcoming and past reservations.</p>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : bookings?.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No bookings yet</h3>
          <p className="text-slate-500 mb-6">Find your perfect spot today.</p>
          <a href="/" className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors inline-block">
            Browse Spots
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings?.map((booking) => (
            <div 
              key={booking.id} 
              className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-6"
            >
              {/* Left Side: Image/Listing Info */}
              <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                <img 
                  src={booking.listing.photos?.[0] || "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=400&auto=format&fit=crop&q=60"} 
                  alt={booking.listing.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Middle: Details */}
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold font-display text-slate-800">{booking.listing.title}</h3>
                  <StatusBadge status={booking.status} />
                </div>
                
                <div className="flex items-center gap-1.5 text-slate-500 text-sm mb-4">
                  <MapPin className="w-4 h-4 text-coral-orange" />
                  <span>{booking.listing.address}, {booking.listing.city}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-bold tracking-wider mb-1">Start</span>
                    <div className="flex items-center gap-2 font-medium text-slate-700">
                      <Calendar className="w-4 h-4 text-primary" />
                      {format(new Date(booking.startTime), "MMM d, h:mm a")}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-bold tracking-wider mb-1">Total</span>
                    <div className="flex items-center gap-2 font-bold text-primary font-display">
                      {booking.totalPrice} AED
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex items-start justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger className="p-2 hover:bg-slate-50 rounded-lg transition-colors focus:outline-none">
                    <MoreVertical className="w-5 h-5 text-slate-400" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem 
                      className="text-destructive focus:text-destructive cursor-pointer"
                      onClick={() => setBookingToCancel(booking.id)}
                      disabled={booking.status === "cancelled"}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Cancel Booking
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Confirmation */}
      <AlertDialog open={!!bookingToCancel} onOpenChange={() => setBookingToCancel(null)}>
        <AlertDialogContent className="bg-white rounded-2xl">
          <AlertDialogHeader>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-destructive">
              <AlertCircle className="w-6 h-6" />
            </div>
            <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. You will forfeit your reservation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-none bg-slate-100 hover:bg-slate-200">Keep it</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (bookingToCancel) cancelBooking(bookingToCancel);
                setBookingToCancel(null);
              }}
              className="rounded-xl bg-destructive hover:bg-destructive/90 text-white shadow-lg shadow-destructive/20"
            >
              Yes, Cancel
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    confirmed: "bg-green-100 text-green-700 border-green-200",
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    completed: "bg-slate-100 text-slate-700 border-slate-200",
    cancelled: "bg-red-50 text-red-600 border-red-100",
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${styles[status as keyof typeof styles] || styles.pending} capitalize`}>
      {status}
    </span>
  );
}
