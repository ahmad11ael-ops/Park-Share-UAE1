import { useBookings, useCancelBooking } from "@/hooks/use-bookings";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, MoreVertical, XCircle, AlertCircle, Phone, Check, X, Users } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Bookings() {
  const { data: bookings, isLoading } = useBookings();
  const { mutate: cancelBooking } = useCancelBooking();
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null);
  const { t, language } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: ownerBookings, isLoading: ownerLoading } = useQuery({
    queryKey: ['/api/bookings/owner'],
    queryFn: async () => {
      const res = await fetch('/api/bookings/owner', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const updateBookingStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return apiRequest('PUT', `/api/bookings/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings/owner'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      toast({
        title: language === 'ar' ? 'تم التحديث' : 'Updated',
        description: language === 'ar' ? 'تم تحديث حالة الحجز' : 'Booking status updated',
      });
    },
    onError: () => {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحديث الحجز' : 'Failed to update booking',
        variant: 'destructive',
      });
    }
  });

  const pendingOwnerBookings = ownerBookings?.filter((b: any) => b.status === 'pending') || [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 md:px-8">
      <h1 className="text-3xl font-display font-bold text-primary mb-2">
        {language === 'ar' ? 'حجوزاتي' : 'My Bookings'}
      </h1>
      <p className="text-slate-500 mb-8">
        {language === 'ar' ? 'إدارة حجوزاتك القادمة والسابقة.' : 'Manage your upcoming and past reservations.'}
      </p>

      <Tabs defaultValue="my-bookings" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="my-bookings" data-testid="tab-my-bookings">
            <Calendar className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'حجوزاتي' : 'My Bookings'}
          </TabsTrigger>
          <TabsTrigger value="requests" data-testid="tab-requests" className="relative">
            <Users className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'طلبات الحجز' : 'Booking Requests'}
            {pendingOwnerBookings.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {pendingOwnerBookings.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="my-bookings">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-32 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : bookings?.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900">
                {language === 'ar' ? 'لا توجد حجوزات بعد' : 'No bookings yet'}
              </h3>
              <p className="text-slate-500 mb-6">
                {language === 'ar' ? 'ابحث عن موقفك المثالي اليوم.' : 'Find your perfect spot today.'}
              </p>
              <a href="/" className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors inline-block">
                {language === 'ar' ? 'تصفح المواقف' : 'Browse Spots'}
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              {bookings?.map((booking) => (
                <BookingCard 
                  key={booking.id} 
                  booking={booking} 
                  language={language}
                  onCancel={() => setBookingToCancel(booking.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="requests">
          {ownerLoading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-32 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : pendingOwnerBookings.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900">
                {language === 'ar' ? 'لا توجد طلبات حجز' : 'No booking requests'}
              </h3>
              <p className="text-slate-500">
                {language === 'ar' 
                  ? 'عندما يطلب شخص ما حجز موقفك، ستظهر الطلبات هنا.' 
                  : 'When someone requests to book your parking, requests will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {pendingOwnerBookings.map((booking: any) => (
                <div 
                  key={booking.id} 
                  className="bg-white rounded-2xl p-4 sm:p-6 border border-amber-200 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <img 
                        src={booking.listing?.photos?.[0] || "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=400"} 
                        alt={booking.listing?.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold font-display text-slate-800">
                          {booking.listing?.title}
                        </h3>
                        <StatusBadge status={booking.status} language={language} />
                      </div>
                      
                      <div className="text-sm text-slate-600 mb-3">
                        <Calendar className="w-4 h-4 inline mr-1" />
                        {format(new Date(booking.startTime), "MMM d, h:mm a")} - {format(new Date(booking.endTime), "h:mm a")}
                      </div>
                      
                      <div className="bg-amber-50 p-3 rounded-lg mb-4">
                        <p className="text-sm text-amber-800 font-medium">
                          {language === 'ar' ? 'المبلغ المطلوب:' : 'Amount:'} {booking.totalPrice} {language === 'ar' ? 'درهم' : 'AED'} ({language === 'ar' ? 'نقداً' : 'Cash'})
                        </p>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          onClick={() => updateBookingStatus.mutate({ id: booking.id, status: 'approved' })}
                          className="bg-green-600 hover:bg-green-700"
                          disabled={updateBookingStatus.isPending}
                          data-testid={`button-approve-${booking.id}`}
                        >
                          <Check className="w-4 h-4 mr-2" />
                          {language === 'ar' ? 'موافقة' : 'Approve'}
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => updateBookingStatus.mutate({ id: booking.id, status: 'rejected' })}
                          disabled={updateBookingStatus.isPending}
                          data-testid={`button-reject-${booking.id}`}
                        >
                          <X className="w-4 h-4 mr-2" />
                          {language === 'ar' ? 'رفض' : 'Reject'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!bookingToCancel} onOpenChange={() => setBookingToCancel(null)}>
        <AlertDialogContent className="bg-white rounded-2xl">
          <AlertDialogHeader>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-destructive">
              <AlertCircle className="w-6 h-6" />
            </div>
            <AlertDialogTitle>
              {language === 'ar' ? 'إلغاء الحجز؟' : 'Cancel Booking?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'ar' 
                ? 'لا يمكن التراجع عن هذا الإجراء. ستفقد حجزك.'
                : 'This action cannot be undone. You will forfeit your reservation.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-none bg-slate-100 hover:bg-slate-200">
              {language === 'ar' ? 'إبقاء' : 'Keep it'}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (bookingToCancel) cancelBooking(bookingToCancel);
                setBookingToCancel(null);
              }}
              className="rounded-xl bg-destructive hover:bg-destructive/90 text-white shadow-lg shadow-destructive/20"
            >
              {language === 'ar' ? 'نعم، إلغاء' : 'Yes, Cancel'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function BookingCard({ booking, language, onCancel }: { booking: any; language: string; onCancel: () => void }) {
  const { data: ownerContact } = useQuery({
    queryKey: ['/api/listings', booking.listingId, 'owner-contact'],
    queryFn: async () => {
      const res = await fetch(`/api/listings/${booking.listingId}/owner-contact`, { credentials: 'include' });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: booking.status === 'pending',
  });

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-6">
      <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
        <img 
          src={booking.listing?.photos?.[0] || "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=400&auto=format&fit=crop&q=60"} 
          alt={booking.listing?.title}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold font-display text-slate-800">{booking.listing?.title}</h3>
          <StatusBadge status={booking.status} language={language} />
        </div>
        
        <div className="flex items-center gap-1.5 text-slate-500 text-sm mb-4">
          <MapPin className="w-4 h-4 text-coral-orange" />
          <span>{booking.listing?.address}, {booking.listing?.city}</span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-3 rounded-lg border border-slate-100 mb-3">
          <div>
            <span className="text-slate-400 block text-xs uppercase font-bold tracking-wider mb-1">
              {language === 'ar' ? 'البداية' : 'Start'}
            </span>
            <div className="flex items-center gap-2 font-medium text-slate-700">
              <Calendar className="w-4 h-4 text-primary" />
              {format(new Date(booking.startTime), "MMM d, h:mm a")}
            </div>
          </div>
          <div>
            <span className="text-slate-400 block text-xs uppercase font-bold tracking-wider mb-1">
              {language === 'ar' ? 'المجموع' : 'Total'}
            </span>
            <div className="flex items-center gap-2 font-bold text-primary font-display">
              {booking.totalPrice} {language === 'ar' ? 'درهم' : 'AED'}
            </div>
          </div>
        </div>
        
        {booking.status === 'pending' && ownerContact?.phone && (
          <div className="bg-blue-50 p-3 rounded-lg flex items-center justify-between mb-2">
            <div>
              <p className="text-xs text-blue-600 font-medium">
                {language === 'ar' ? 'اتصل بالمالك للتأكيد' : 'Call owner to confirm'}
              </p>
              <p className="text-sm font-bold text-blue-800" dir="ltr">{ownerContact.phone}</p>
            </div>
            <Button 
              size="sm" 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => window.location.href = `tel:${ownerContact.phone}`}
              data-testid="button-call-owner"
            >
              <Phone className="w-4 h-4 mr-1" />
              {language === 'ar' ? 'اتصل' : 'Call'}
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-start justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger className="p-2 hover:bg-slate-50 rounded-lg transition-colors focus:outline-none">
            <MoreVertical className="w-5 h-5 text-slate-400" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem 
              className="text-destructive focus:text-destructive cursor-pointer"
              onClick={onCancel}
              disabled={booking.status === "cancelled"}
            >
              <XCircle className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إلغاء الحجز' : 'Cancel Booking'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

function StatusBadge({ status, language }: { status: string; language: string }) {
  const styles = {
    approved: "bg-green-100 text-green-700 border-green-200",
    confirmed: "bg-green-100 text-green-700 border-green-200",
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    completed: "bg-slate-100 text-slate-700 border-slate-200",
    cancelled: "bg-red-50 text-red-600 border-red-100",
    rejected: "bg-red-50 text-red-600 border-red-100",
  };

  const labels: Record<string, { en: string; ar: string }> = {
    pending: { en: 'Pending', ar: 'قيد الانتظار' },
    approved: { en: 'Approved', ar: 'تمت الموافقة' },
    confirmed: { en: 'Confirmed', ar: 'مؤكد' },
    rejected: { en: 'Rejected', ar: 'مرفوض' },
    cancelled: { en: 'Cancelled', ar: 'ملغي' },
    completed: { en: 'Completed', ar: 'مكتمل' },
  };

  const label = labels[status]?.[language === 'ar' ? 'ar' : 'en'] || status;

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${styles[status as keyof typeof styles] || styles.pending}`}>
      {label}
    </span>
  );
}
