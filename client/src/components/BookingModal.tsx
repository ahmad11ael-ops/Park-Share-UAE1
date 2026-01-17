import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Listing } from "@shared/schema";
import { useCreateBooking } from "@/hooks/use-bookings";
import { addHours } from "date-fns";
import { Loader2, Phone, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation, useLanguage } from "@/lib/i18n";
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
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  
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
            title: t('bookingFailed'),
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
      <DialogContent className={`sm:max-w-md bg-white rounded-2xl border-none shadow-2xl p-0 overflow-hidden ${isRTL ? 'rtl' : 'ltr'}`}>
        {isSuccess && bookingResult ? (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-4">
            <DialogTitle className="sr-only">{t('bookingRequest')}</DialogTitle>
            <DialogDescription className="sr-only">{t('bookingCreated')}</DialogDescription>
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-2">
              <Clock className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold font-display text-primary">
              {t('pendingApproval')}
            </h3>
            <p className="text-slate-500">
              {t('bookingCreated')}
            </p>
            
            {(bookingResult.ownerPhone || ownerContact?.phone) && (
              <div className="w-full space-y-3 pt-4">
                <div className="bg-primary/5 p-4 rounded-xl">
                  <p className="text-sm text-slate-600 mb-1">
                    {t('phoneNumber')}
                  </p>
                  <p className="text-xl font-bold text-primary" dir="ltr">
                    {bookingResult.ownerPhone || ownerContact?.phone}
                  </p>
                </div>
                <Button 
                  onClick={handleCall}
                  className="w-full text-lg font-bold bg-green-600"
                  data-testid="button-call-owner"
                >
                  <Phone className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                  {t('callOwner')}
                </Button>
              </div>
            )}
            
            {!bookingResult.ownerPhone && !ownerContact?.phone && (
              <div className={`bg-amber-50 p-4 rounded-xl flex items-start gap-3 w-full ${isRTL ? 'flex-row-reverse' : ''}`}>
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className={`text-sm text-amber-700 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('ownerPhoneUnavailable')}
                </p>
              </div>
            )}
            
            <Button 
              variant="outline" 
              onClick={onClose}
              className="w-full mt-2"
            >
              {t('close')}
            </Button>
          </div>
        ) : (
          <>
            <div className="bg-primary p-6 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-display">
                  {t('bookThisSpot')}
                </DialogTitle>
                <DialogDescription className="text-primary-foreground/80 text-sm mt-1">{listing.title}</DialogDescription>
              </DialogHeader>
            </div>
            
            <div className="p-6 space-y-6">
              {ownerContact?.phone && (
                <div className={`bg-blue-50 p-3 rounded-xl flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div>
                    <p className="text-xs text-blue-600 font-medium">
                      {t('owner')}: {ownerContact.name}
                    </p>
                    <p className="text-sm font-bold text-blue-800" dir="ltr">{ownerContact.phone}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="border-blue-300 text-blue-700"
                    onClick={() => window.location.href = `tel:${ownerContact.phone}`}
                  >
                    <Phone className={`w-4 h-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                    {t('call')}
                  </Button>
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  {t('selectDate')}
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
                  {t('duration')}
                </label>
                <div className={`flex gap-2 overflow-x-auto pb-2 no-scrollbar ${isRTL ? 'flex-row-reverse' : ''}`}>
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
                      {h} {t('hours')}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">
                    {t('totalPrice')}
                  </p>
                  <p className="text-2xl font-bold text-primary font-display">
                    {totalPrice} {t('aed')}
                  </p>
                </div>
                <div className={isRTL ? 'text-left' : 'text-right'}>
                  <p className="text-xs text-slate-500">
                    {t('cashOnArrival')}
                  </p>
                </div>
              </div>
              
              <div className={`bg-amber-50 p-3 rounded-xl flex items-start gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Clock className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700">
                  {t('bookingRequiresApproval')}
                </p>
              </div>

              <Button 
                onClick={handleBooking} 
                disabled={isPending || !date}
                className="w-full text-lg font-bold bg-accent shadow-lg shadow-accent/20"
                data-testid="button-confirm-booking"
              >
                {isPending ? (
                  <><Loader2 className={`w-5 h-5 animate-spin ${isRTL ? 'ml-2' : 'mr-2'}`} /> {t('processing')}</>
                ) : (
                  t('sendBookingRequest')
                )}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
