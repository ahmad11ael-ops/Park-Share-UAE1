import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Listing } from "@shared/schema";
import { useCreateBooking } from "@/hooks/use-bookings";
import { format, addHours } from "date-fns";
import { Loader2, CheckCircle2, Phone, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";

interface BookingModalProps {
  listing: Listing | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BookingModal({ listing, isOpen, onClose }: BookingModalProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [hours, setHours] = useState(2);
  const [bookingResult, setBookingResult] = useState<{ ownerPhone?: string; message?: string } | null>(null);
  const { mutate: createBooking, isPending, isSuccess } = useCreateBooking();
  const { toast } = useToast();
  const { t, language } = useTranslation();
  
  const { data: ownerContact } = useQuery({
    queryKey: ['/api/listings', listing?.id, 'owner-contact'],
    queryFn: async () => {
      if (!listing) return null;
      const res = await fetch(`/api/listings/${listing.id}/owner-contact`, { credentials: 'include' });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!listing && isOpen,
  });

  if (!listing) return null;

  const handleBooking = () => {
    if (!date) return;

    const startTime = new Date(date);
    const now = new Date();
    startTime.setHours(now.getHours() + 1, 0, 0, 0);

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
        onSuccess: (data: any) => {
          setBookingResult({
            ownerPhone: data.ownerPhone || ownerContact?.phone,
            message: data.message,
          });
        },
        onError: (err) => {
          toast({
            title: language === 'ar' ? 'فشل الحجز' : 'Booking Failed',
            description: err.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleCall = () => {
    const phone = bookingResult?.ownerPhone || ownerContact?.phone;
    if (phone) {
      window.location.href = `tel:${phone}`;
    }
  };

  const totalPrice = (listing.priceHourly || 10) * hours;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-2xl border-none shadow-2xl p-0 overflow-hidden">
        {isSuccess && bookingResult ? (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-2">
              <Clock className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold font-display text-primary">
              {language === 'ar' ? 'في انتظار الموافقة' : 'Pending Approval'}
            </h3>
            <p className="text-slate-500">
              {language === 'ar' 
                ? 'تم إرسال طلب الحجز! يرجى الاتصال بالمالك للتأكيد.'
                : 'Booking request sent! Please call the owner to confirm your booking.'}
            </p>
            
            {(bookingResult.ownerPhone || ownerContact?.phone) && (
              <div className="w-full space-y-3 pt-4">
                <div className="bg-primary/5 p-4 rounded-xl">
                  <p className="text-sm text-slate-600 mb-1">
                    {language === 'ar' ? 'رقم المالك' : "Owner's Phone"}
                  </p>
                  <p className="text-xl font-bold text-primary" dir="ltr">
                    {bookingResult.ownerPhone || ownerContact?.phone}
                  </p>
                </div>
                <Button 
                  onClick={handleCall}
                  className="w-full h-12 rounded-xl text-lg font-bold bg-green-600 hover:bg-green-700"
                  data-testid="button-call-owner"
                >
                  <Phone className="w-5 h-5 mr-2" />
                  {language === 'ar' ? 'اتصل بالمالك' : 'Call Owner'}
                </Button>
              </div>
            )}
            
            {!bookingResult.ownerPhone && !ownerContact?.phone && (
              <div className="bg-amber-50 p-4 rounded-xl flex items-start gap-3 w-full">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-700 text-left">
                  {language === 'ar' 
                    ? 'رقم الهاتف غير متوفر. سيتم إخطار المالك بطلبك.'
                    : 'No phone number available. The owner will be notified of your request.'}
                </p>
              </div>
            )}
            
            <Button 
              variant="outline" 
              onClick={onClose}
              className="w-full mt-2"
            >
              {language === 'ar' ? 'إغلاق' : 'Close'}
            </Button>
          </div>
        ) : (
          <>
            <div className="bg-primary p-6 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-display">
                  {language === 'ar' ? 'احجز هذا الموقف' : 'Book this Spot'}
                </DialogTitle>
                <p className="text-primary-foreground/80 text-sm mt-1">{listing.title}</p>
              </DialogHeader>
            </div>
            
            <div className="p-6 space-y-6">
              {ownerContact?.phone && (
                <div className="bg-blue-50 p-3 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-xs text-blue-600 font-medium">
                      {language === 'ar' ? 'المالك' : 'Owner'}: {ownerContact.name}
                    </p>
                    <p className="text-sm font-bold text-blue-800" dir="ltr">{ownerContact.phone}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="border-blue-300 text-blue-700 hover:bg-blue-100"
                    onClick={() => window.location.href = `tel:${ownerContact.phone}`}
                  >
                    <Phone className="w-4 h-4 mr-1" />
                    {language === 'ar' ? 'اتصل' : 'Call'}
                  </Button>
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  {language === 'ar' ? 'اختر التاريخ' : 'Select Date'}
                </label>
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
                <label className="text-sm font-semibold text-slate-700 block">
                  {language === 'ar' ? 'المدة' : 'Duration'}
                </label>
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
                      {h} {language === 'ar' ? 'ساعة' : 'Hours'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">
                    {language === 'ar' ? 'السعر الإجمالي' : 'Total Price'}
                  </p>
                  <p className="text-2xl font-bold text-primary font-display">
                    {totalPrice} {language === 'ar' ? 'درهم' : 'AED'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    {language === 'ar' ? 'الدفع نقداً عند الوصول' : 'Cash on arrival'}
                  </p>
                </div>
              </div>
              
              <div className="bg-amber-50 p-3 rounded-xl flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700">
                  {language === 'ar' 
                    ? 'الحجز يتطلب موافقة المالك. اتصل به لتأكيد الحجز.'
                    : 'Booking requires owner approval. Call them to confirm your booking.'}
                </p>
              </div>

              <Button 
                onClick={handleBooking} 
                disabled={isPending || !date}
                className="w-full h-12 rounded-xl text-lg font-bold bg-accent hover:bg-accent/90 shadow-lg shadow-accent/20"
                data-testid="button-confirm-booking"
              >
                {isPending ? (
                  <><Loader2 className="w-5 h-5 animate-spin mr-2" /> {language === 'ar' ? 'جاري المعالجة...' : 'Processing...'}</>
                ) : (
                  language === 'ar' ? 'إرسال طلب الحجز' : 'Send Booking Request'
                )}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
