import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profiles";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Building2, BarChart3, Tag, MapPin, Calendar, Percent, 
  DollarSign, Plus, Loader2, Trash2, Edit, Clock, CheckCircle2,
  AlertCircle, TrendingUp, Users, Phone, XCircle, Check
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation, useLanguage } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import type { Listing, SpecialOffer, Booking } from "@shared/schema";

interface OperatorStats {
  totalListings: number;
  totalBookings: number;
  pendingBookings: number;
  revenue: number;
}

export default function OperatorDashboard() {
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { t, language } = useTranslation();
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [showOfferDialog, setShowOfferDialog] = useState(false);
  const [newOffer, setNewOffer] = useState({
    title: "",
    titleAr: "",
    description: "",
    descriptionAr: "",
    discountType: "percentage",
    discountValue: 10,
    minDuration: "",
    maxUsage: "",
    validFrom: "",
    validUntil: "",
    listingId: ""
  });

  const { data: stats, isLoading: statsLoading } = useQuery<OperatorStats>({
    queryKey: ['/api/operator/stats'],
    enabled: profile?.subscriptionTier === 'operator'
  });

  const { data: listings, isLoading: listingsLoading } = useQuery<Listing[]>({
    queryKey: ['/api/operator/listings'],
    enabled: profile?.subscriptionTier === 'operator'
  });

  const { data: offers, isLoading: offersLoading } = useQuery<SpecialOffer[]>({
    queryKey: ['/api/operator/offers'],
    enabled: profile?.subscriptionTier === 'operator'
  });

  // Fetch operator's bookings (for booking management)
  const { data: operatorBookings, isLoading: bookingsLoading } = useQuery<(Booking & { listing: Listing | null })[]>({
    queryKey: ['/api/bookings/owner'],
    enabled: profile?.subscriptionTier === 'operator'
  });

  // Mutation to update booking status
  const updateBookingStatusMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: number; status: string }) => {
      return apiRequest('PUT', `/api/bookings/${bookingId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings/owner'] });
      queryClient.invalidateQueries({ queryKey: ['/api/operator/stats'] });
      toast({ title: language === 'ar' ? 'تم تحديث الحجز' : 'Booking Updated' });
    },
    onError: () => {
      toast({ title: language === 'ar' ? 'خطأ' : 'Error', variant: 'destructive' });
    }
  });

  const createOfferMutation = useMutation({
    mutationFn: async (offer: typeof newOffer) => {
      return apiRequest('POST', '/api/operator/offers', {
        ...offer,
        discountValue: Number(offer.discountValue),
        maxUsage: offer.maxUsage ? Number(offer.maxUsage) : null,
        listingId: offer.listingId ? Number(offer.listingId) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/operator/offers'] });
      setShowOfferDialog(false);
      setNewOffer({
        title: "", titleAr: "", description: "", descriptionAr: "",
        discountType: "percentage", discountValue: 10, minDuration: "",
        maxUsage: "", validFrom: "", validUntil: "", listingId: ""
      });
      toast({ title: language === 'ar' ? 'تم إنشاء العرض' : 'Offer Created' });
    },
    onError: () => {
      toast({ title: language === 'ar' ? 'خطأ' : 'Error', variant: 'destructive' });
    }
  });

  const deleteOfferMutation = useMutation({
    mutationFn: async (offerId: number) => {
      return apiRequest('DELETE', `/api/operator/offers/${offerId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/operator/offers'] });
      toast({ title: language === 'ar' ? 'تم حذف العرض' : 'Offer Deleted' });
    }
  });

  // Mutation to toggle listing availability
  const toggleListingMutation = useMutation({
    mutationFn: async ({ listingId, isAvailable }: { listingId: number; isAvailable: boolean }) => {
      return apiRequest('PUT', `/api/listings/${listingId}`, { isAvailable });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/operator/listings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/listings'] });
      toast({ title: language === 'ar' ? 'تم التحديث' : 'Updated' });
    },
    onError: () => {
      toast({ title: language === 'ar' ? 'خطأ' : 'Error', variant: 'destructive' });
    }
  });

  if (profileLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-slate-400" /></div>;
  }

  if (profile?.subscriptionTier !== 'operator') {
    return (
      <div className={`max-w-2xl mx-auto px-4 py-12 text-center ${isRTL ? 'rtl' : 'ltr'}`}>
        <Building2 className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h1 className="text-2xl font-bold text-slate-800 mb-2">
          {language === 'ar' ? 'لوحة تحكم مشغلي الساحات' : 'Operator Dashboard'}
        </h1>
        <p className="text-slate-600 mb-6">
          {language === 'ar' 
            ? 'هذه الميزة متاحة فقط لمشغلي الساحات المرخصين. اشترك في باقة المشغلين للوصول.'
            : 'This feature is only available for licensed parking facility operators. Subscribe to the Operator plan to access.'}
        </p>
        <Link href="/pricing">
          <Button className="bg-primary" data-testid="button-view-pricing">
            {language === 'ar' ? 'عرض الباقات' : 'View Plans'}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className={`max-w-6xl mx-auto px-4 py-8 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Building2 className="w-8 h-8 text-teal-600" />
            {language === 'ar' ? 'لوحة تحكم المشغل' : 'Operator Dashboard'}
          </h1>
          <p className="text-slate-600 mt-1">
            {profile?.businessName || (language === 'ar' ? 'ساحة الانتظار' : 'Parking Facility')}
          </p>
        </div>
        {profile?.operatorVerified ? (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <CheckCircle2 className="w-4 h-4 mr-1" />
            {language === 'ar' ? 'موثق' : 'Verified'}
          </Badge>
        ) : (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <AlertCircle className="w-4 h-4 mr-1" />
            {language === 'ar' ? 'قيد التحقق' : 'Pending Verification'}
          </Badge>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{language === 'ar' ? 'إجمالي المواقف' : 'Total Listings'}</p>
                <p className="text-3xl font-bold text-slate-900">{stats?.totalListings || 0}</p>
              </div>
              <MapPin className="w-10 h-10 text-teal-200" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{language === 'ar' ? 'إجمالي الحجوزات' : 'Total Bookings'}</p>
                <p className="text-3xl font-bold text-slate-900">{stats?.totalBookings || 0}</p>
              </div>
              <Users className="w-10 h-10 text-blue-500/20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{language === 'ar' ? 'طلبات معلقة' : 'Pending Requests'}</p>
                <p className="text-3xl font-bold text-orange-500">{stats?.pendingBookings || 0}</p>
              </div>
              <Clock className="w-10 h-10 text-orange-500/20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{language === 'ar' ? 'الإيرادات (AED)' : 'Revenue (AED)'}</p>
                <p className="text-3xl font-bold text-green-600">{stats?.revenue?.toLocaleString() || 0}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-500/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="bookings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 max-w-lg">
          <TabsTrigger value="bookings" data-testid="tab-bookings">
            <Calendar className="w-4 h-4 mr-1" />
            {language === 'ar' ? 'الحجوزات' : 'Bookings'}
          </TabsTrigger>
          <TabsTrigger value="listings" data-testid="tab-listings">
            <MapPin className="w-4 h-4 mr-1" />
            {language === 'ar' ? 'المواقف' : 'Listings'}
          </TabsTrigger>
          <TabsTrigger value="offers" data-testid="tab-offers">
            <Tag className="w-4 h-4 mr-1" />
            {language === 'ar' ? 'العروض' : 'Offers'}
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            <BarChart3 className="w-4 h-4 mr-1" />
            {language === 'ar' ? 'التحليلات' : 'Analytics'}
          </TabsTrigger>
        </TabsList>

        {/* Bookings Tab */}
        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'إدارة الحجوزات' : 'Booking Management'}</CardTitle>
              <CardDescription>
                {language === 'ar' ? 'الموافقة على أو رفض طلبات الحجز' : 'Approve or reject booking requests'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {bookingsLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="animate-spin" /></div>
              ) : !operatorBookings || operatorBookings.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                  {language === 'ar' ? 'لا توجد حجوزات بعد' : 'No bookings yet'}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Pending Bookings Section */}
                  {operatorBookings.filter(b => b.status === 'pending').length > 0 && (
                    <div>
                      <h3 className="font-semibold text-orange-600 mb-3 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {language === 'ar' ? 'طلبات معلقة' : 'Pending Requests'} ({operatorBookings.filter(b => b.status === 'pending').length})
                      </h3>
                      <div className="space-y-3">
                        {operatorBookings.filter(b => b.status === 'pending').map((booking) => (
                          <div key={booking.id} className="border-2 border-orange-200 rounded-lg p-4 bg-orange-50" data-testid={`booking-pending-${booking.id}`}>
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-semibold">{booking.listing?.title || (language === 'ar' ? 'موقف محذوف' : 'Deleted Listing')}</h4>
                                <p className="text-sm text-slate-600">{booking.listing?.address}</p>
                                <div className="mt-2 text-sm text-slate-500">
                                  <span>{new Date(booking.startTime).toLocaleDateString()}</span>
                                  <span className="mx-2">•</span>
                                  <span className="font-semibold text-green-600">AED {booking.totalPrice}</span>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  className="bg-green-600"
                                  onClick={() => updateBookingStatusMutation.mutate({ bookingId: booking.id, status: 'approved' })}
                                  disabled={updateBookingStatusMutation.isPending}
                                  data-testid={`button-approve-${booking.id}`}
                                >
                                  <Check className="w-4 h-4 mr-1" />
                                  {language === 'ar' ? 'قبول' : 'Approve'}
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => updateBookingStatusMutation.mutate({ bookingId: booking.id, status: 'rejected' })}
                                  disabled={updateBookingStatusMutation.isPending}
                                  data-testid={`button-reject-${booking.id}`}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  {language === 'ar' ? 'رفض' : 'Reject'}
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Approved Bookings Section */}
                  {operatorBookings.filter(b => b.status === 'approved').length > 0 && (
                    <div>
                      <h3 className="font-semibold text-green-600 mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        {language === 'ar' ? 'حجوزات مقبولة' : 'Approved Bookings'} ({operatorBookings.filter(b => b.status === 'approved').length})
                      </h3>
                      <div className="space-y-2">
                        {operatorBookings.filter(b => b.status === 'approved').slice(0, 5).map((booking) => (
                          <div key={booking.id} className="border rounded-lg p-3 bg-green-50/50" data-testid={`booking-approved-${booking.id}`}>
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium text-sm">{booking.listing?.title}</h4>
                                <p className="text-xs text-slate-500">
                                  {new Date(booking.startTime).toLocaleDateString()} • AED {booking.totalPrice}
                                </p>
                              </div>
                              <Badge className="bg-green-100 text-green-700">{language === 'ar' ? 'مقبول' : 'Approved'}</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recent Bookings (all statuses) */}
                  <div className="pt-4 border-t">
                    <h3 className="font-semibold text-slate-700 mb-3">
                      {language === 'ar' ? 'جميع الحجوزات' : 'All Bookings'} ({operatorBookings.length})
                    </h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {operatorBookings.slice(0, 10).map((booking) => (
                        <div key={booking.id} className="flex items-center justify-between p-2 border rounded text-sm">
                          <div>
                            <span className="font-medium">{booking.listing?.title}</span>
                            <span className="text-slate-400 mx-2">•</span>
                            <span className="text-slate-500">{new Date(booking.startTime).toLocaleDateString()}</span>
                          </div>
                          <Badge className={
                            booking.status === 'approved' ? 'bg-green-100 text-green-700' :
                            booking.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                            booking.status === 'rejected' ? 'bg-red-100 text-red-700' :
                            'bg-slate-100 text-slate-600'
                          }>
                            {booking.status === 'approved' ? (language === 'ar' ? 'مقبول' : 'Approved') :
                             booking.status === 'pending' ? (language === 'ar' ? 'معلق' : 'Pending') :
                             booking.status === 'rejected' ? (language === 'ar' ? 'مرفوض' : 'Rejected') :
                             booking.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Listings Tab */}
        <TabsContent value="listings">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{language === 'ar' ? 'مواقف الساحة' : 'Facility Listings'}</CardTitle>
                <CardDescription>
                  {language === 'ar' ? 'إدارة جميع مواقف السيارات في منشأتك' : 'Manage all parking spaces in your facility'}
                </CardDescription>
              </div>
              <Link href="/add-listing">
                <Button className="bg-primary" data-testid="button-add-listing">
                  <Plus className="w-4 h-4 mr-2" />
                  {language === 'ar' ? 'إضافة موقف' : 'Add Listing'}
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {listingsLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="animate-spin" /></div>
              ) : listings?.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  {language === 'ar' ? 'لا توجد مواقف بعد' : 'No listings yet'}
                </div>
              ) : (
                <div className="space-y-4">
                  {listings?.map((listing) => (
                    <div key={listing.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`listing-item-${listing.id}`}>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100">
                          {listing.photos?.[0] && (
                            <img src={listing.photos[0]} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold">{listing.title}</h3>
                          <p className="text-sm text-slate-500">{listing.address}</p>
                          <div className="flex gap-2 mt-1">
                            {listing.priceHourly && (
                              <Badge variant="outline">AED {listing.priceHourly}/hr</Badge>
                            )}
                            {listing.priceDaily && (
                              <Badge variant="outline">AED {listing.priceDaily}/day</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleListingMutation.mutate({ listingId: listing.id, isAvailable: !listing.isAvailable })}
                          disabled={toggleListingMutation.isPending}
                          data-testid={`button-toggle-listing-${listing.id}`}
                        >
                          {listing.isAvailable 
                            ? (language === 'ar' ? 'تعطيل' : 'Disable') 
                            : (language === 'ar' ? 'تفعيل' : 'Enable')}
                        </Button>
                        <Badge className={listing.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                          {listing.isAvailable ? (language === 'ar' ? 'متاح' : 'Available') : (language === 'ar' ? 'محجوز' : 'Occupied')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Offers Tab */}
        <TabsContent value="offers">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{language === 'ar' ? 'العروض الخاصة' : 'Special Offers'}</CardTitle>
                <CardDescription>
                  {language === 'ar' ? 'إنشاء عروض وخصومات لجذب المزيد من العملاء' : 'Create promotions and discounts to attract more customers'}
                </CardDescription>
              </div>
              <Dialog open={showOfferDialog} onOpenChange={setShowOfferDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-coral-orange" data-testid="button-create-offer">
                    <Plus className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'إنشاء عرض' : 'Create Offer'}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{language === 'ar' ? 'إنشاء عرض جديد' : 'Create New Offer'}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'العنوان (إنجليزي)' : 'Title (English)'}</Label>
                        <Input 
                          value={newOffer.title}
                          onChange={(e) => setNewOffer({...newOffer, title: e.target.value})}
                          placeholder="Weekend Special"
                          data-testid="input-offer-title"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'العنوان (عربي)' : 'Title (Arabic)'}</Label>
                        <Input 
                          value={newOffer.titleAr}
                          onChange={(e) => setNewOffer({...newOffer, titleAr: e.target.value})}
                          placeholder="عرض نهاية الأسبوع"
                          dir="rtl"
                          data-testid="input-offer-title-ar"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'الوصف' : 'Description'}</Label>
                      <Textarea 
                        value={newOffer.description}
                        onChange={(e) => setNewOffer({...newOffer, description: e.target.value})}
                        placeholder="Get 20% off on weekend bookings"
                        data-testid="input-offer-description"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'نوع الخصم' : 'Discount Type'}</Label>
                        <Select 
                          value={newOffer.discountType} 
                          onValueChange={(v) => setNewOffer({...newOffer, discountType: v})}
                        >
                          <SelectTrigger data-testid="select-discount-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="percentage">{language === 'ar' ? 'نسبة مئوية' : 'Percentage'}</SelectItem>
                            <SelectItem value="fixed_amount">{language === 'ar' ? 'مبلغ ثابت' : 'Fixed Amount'}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'قيمة الخصم' : 'Discount Value'}</Label>
                        <div className="relative">
                          <Input 
                            type="number"
                            value={newOffer.discountValue}
                            onChange={(e) => setNewOffer({...newOffer, discountValue: Number(e.target.value)})}
                            data-testid="input-discount-value"
                          />
                          <span className="absolute right-3 top-2.5 text-slate-400">
                            {newOffer.discountType === 'percentage' ? '%' : 'AED'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'تاريخ البدء' : 'Start Date'}</Label>
                        <Input 
                          type="date"
                          value={newOffer.validFrom}
                          onChange={(e) => setNewOffer({...newOffer, validFrom: e.target.value})}
                          data-testid="input-valid-from"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'تاريخ الانتهاء' : 'End Date'}</Label>
                        <Input 
                          type="date"
                          value={newOffer.validUntil}
                          onChange={(e) => setNewOffer({...newOffer, validUntil: e.target.value})}
                          data-testid="input-valid-until"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'تطبيق على موقف معين (اختياري)' : 'Apply to specific listing (optional)'}</Label>
                      <Select 
                        value={newOffer.listingId} 
                        onValueChange={(v) => setNewOffer({...newOffer, listingId: v})}
                      >
                        <SelectTrigger data-testid="select-listing">
                          <SelectValue placeholder={language === 'ar' ? 'جميع المواقف' : 'All Listings'} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">{language === 'ar' ? 'جميع المواقف' : 'All Listings'}</SelectItem>
                          {listings?.map((l) => (
                            <SelectItem key={l.id} value={String(l.id)}>{l.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      className="w-full bg-primary"
                      onClick={() => createOfferMutation.mutate(newOffer)}
                      disabled={createOfferMutation.isPending || !newOffer.title || !newOffer.description || !newOffer.validFrom || !newOffer.validUntil}
                      data-testid="button-submit-offer"
                    >
                      {createOfferMutation.isPending ? <Loader2 className="animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                      {language === 'ar' ? 'إنشاء العرض' : 'Create Offer'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {offersLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="animate-spin" /></div>
              ) : offers?.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Tag className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                  {language === 'ar' ? 'لا توجد عروض حالياً' : 'No offers yet'}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {offers?.map((offer) => (
                    <Card key={offer.id} className="border-2" data-testid={`offer-card-${offer.id}`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{language === 'ar' && offer.titleAr ? offer.titleAr : offer.title}</CardTitle>
                            <CardDescription>{language === 'ar' && offer.descriptionAr ? offer.descriptionAr : offer.description}</CardDescription>
                          </div>
                          <Badge className={offer.isActive ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}>
                            {offer.isActive ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'غير نشط' : 'Inactive')}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            {offer.discountType === 'percentage' ? <Percent className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
                            <span className="font-bold text-green-600">
                              {offer.discountValue}{offer.discountType === 'percentage' ? '%' : ' AED'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-500">
                            <Calendar className="w-4 h-4" />
                            {new Date(offer.validFrom).toLocaleDateString()} - {new Date(offer.validUntil).toLocaleDateString()}
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter className="pt-2">
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={() => deleteOfferMutation.mutate(offer.id)}
                          data-testid={`button-delete-offer-${offer.id}`}
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          {language === 'ar' ? 'حذف' : 'Delete'}
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          {statsLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin w-8 h-8 text-slate-400" /></div>
          ) : (
          <div className="space-y-6">
            {/* Key Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>{language === 'ar' ? 'مؤشرات الأداء الرئيسية' : 'Key Performance Indicators'}</CardTitle>
                <CardDescription>
                  {language === 'ar' ? 'نظرة عامة على أداء منشأتك' : 'Overview of your facility performance'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-3xl font-bold text-teal-600">{stats?.totalListings || 0}</p>
                    <p className="text-sm text-slate-500">{language === 'ar' ? 'إجمالي المواقف' : 'Total Listings'}</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-3xl font-bold text-blue-600">{stats?.totalBookings || 0}</p>
                    <p className="text-sm text-slate-500">{language === 'ar' ? 'إجمالي الحجوزات' : 'Total Bookings'}</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-3xl font-bold text-green-600">AED {stats?.revenue?.toLocaleString() || 0}</p>
                    <p className="text-sm text-slate-500">{language === 'ar' ? 'الإيرادات' : 'Revenue'}</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-3xl font-bold text-orange-500">{stats?.pendingBookings || 0}</p>
                    <p className="text-sm text-slate-500">{language === 'ar' ? 'معلقة' : 'Pending'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Booking Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>{language === 'ar' ? 'توزيع حالة الحجوزات' : 'Booking Status Distribution'}</CardTitle>
              </CardHeader>
              <CardContent>
                {!operatorBookings || operatorBookings.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    {language === 'ar' ? 'لا توجد بيانات بعد' : 'No data yet'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Approved */}
                    <div className="flex items-center gap-3">
                      <div className="w-24 text-sm text-slate-600">{language === 'ar' ? 'مقبولة' : 'Approved'}</div>
                      <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                        <div 
                          className="h-full bg-green-500 rounded-full flex items-center justify-end px-2"
                          style={{ width: `${Math.max((operatorBookings.filter(b => b.status === 'approved').length / operatorBookings.length) * 100, 5)}%` }}
                        >
                          <span className="text-xs text-white font-medium">{operatorBookings.filter(b => b.status === 'approved').length}</span>
                        </div>
                      </div>
                    </div>
                    {/* Pending */}
                    <div className="flex items-center gap-3">
                      <div className="w-24 text-sm text-slate-600">{language === 'ar' ? 'معلقة' : 'Pending'}</div>
                      <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                        <div 
                          className="h-full bg-orange-500 rounded-full flex items-center justify-end px-2"
                          style={{ width: `${Math.max((operatorBookings.filter(b => b.status === 'pending').length / operatorBookings.length) * 100, 5)}%` }}
                        >
                          <span className="text-xs text-white font-medium">{operatorBookings.filter(b => b.status === 'pending').length}</span>
                        </div>
                      </div>
                    </div>
                    {/* Rejected */}
                    <div className="flex items-center gap-3">
                      <div className="w-24 text-sm text-slate-600">{language === 'ar' ? 'مرفوضة' : 'Rejected'}</div>
                      <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                        <div 
                          className="h-full bg-red-500 rounded-full flex items-center justify-end px-2"
                          style={{ width: `${Math.max((operatorBookings.filter(b => b.status === 'rejected').length / operatorBookings.length) * 100, 5)}%` }}
                        >
                          <span className="text-xs text-white font-medium">{operatorBookings.filter(b => b.status === 'rejected').length}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Listings Performance */}
            <Card>
              <CardHeader>
                <CardTitle>{language === 'ar' ? 'أداء المواقف' : 'Listings Performance'}</CardTitle>
              </CardHeader>
              <CardContent>
                {!listings || listings.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    {language === 'ar' ? 'لا توجد مواقف بعد' : 'No listings yet'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {listings.slice(0, 5).map((listing) => {
                      const listingBookings = operatorBookings?.filter(b => b.listingId === listing.id) || [];
                      const listingRevenue = listingBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
                      return (
                        <div key={listing.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded bg-slate-100 overflow-hidden">
                              {listing.photos?.[0] && <img src={listing.photos[0]} alt="" className="w-full h-full object-cover" />}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{listing.title}</p>
                              <p className="text-xs text-slate-500">{listingBookings.length} {language === 'ar' ? 'حجز' : 'bookings'}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-green-600">AED {listingRevenue.toLocaleString()}</p>
                            <Badge className={listing.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} variant="outline">
                              {listing.isAvailable ? (language === 'ar' ? 'متاح' : 'Available') : (language === 'ar' ? 'مشغول' : 'Occupied')}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
