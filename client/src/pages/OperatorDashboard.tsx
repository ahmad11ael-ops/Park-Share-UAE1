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
  AlertCircle, TrendingUp, Users
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation, useLanguage } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import type { Listing, SpecialOffer } from "@shared/schema";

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

  if (profileLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;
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
            <Building2 className="w-8 h-8 text-primary" />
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
              <MapPin className="w-10 h-10 text-primary/20" />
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
      <Tabs defaultValue="listings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="listings" data-testid="tab-listings">
            <MapPin className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'المواقف' : 'Listings'}
          </TabsTrigger>
          <TabsTrigger value="offers" data-testid="tab-offers">
            <Tag className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'العروض' : 'Offers'}
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            <BarChart3 className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'التحليلات' : 'Analytics'}
          </TabsTrigger>
        </TabsList>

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
                      <div className="flex gap-2">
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
                  <Button className="bg-coral-orange hover:bg-coral-orange/90" data-testid="button-create-offer">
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
                            <span className="font-bold text-primary">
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
                          variant="ghost" 
                          size="sm" 
                          className="text-red-500 hover:text-red-700"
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
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'تحليلات الأداء' : 'Performance Analytics'}</CardTitle>
              <CardDescription>
                {language === 'ar' ? 'نظرة عامة على أداء منشأتك' : 'Overview of your facility performance'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-slate-500">
                <BarChart3 className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                <p className="text-lg font-medium mb-2">
                  {language === 'ar' ? 'التحليلات المتقدمة قريباً' : 'Advanced Analytics Coming Soon'}
                </p>
                <p className="text-sm">
                  {language === 'ar' 
                    ? 'سيتم إضافة رسوم بيانية تفصيلية وتقارير شهرية قريباً'
                    : 'Detailed charts and monthly reports will be available soon'}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
