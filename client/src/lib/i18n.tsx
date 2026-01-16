import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  isRTL: false,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('parkshare-language');
      return (saved === 'ar' ? 'ar' : 'en') as Language;
    }
    return 'en';
  });

  const isRTL = language === 'ar';

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('parkshare-language', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language, isRTL]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export const translations = {
  en: {
    home: 'Home',
    bookings: 'Bookings',
    pricing: 'Pricing',
    profile: 'Profile',
    addListing: 'Add Listing',
    login: 'Login',
    logout: 'Logout',
    getStarted: 'Get Started',
    heroTitle: 'Find Your Perfect Parking Spot',
    heroSubtitle: 'Connect with parking space owners across the UAE. Secure, affordable, and convenient parking at your fingertips.',
    findParking: 'Find Parking',
    listYourSpace: 'List Your Space',
    perHour: 'per hour',
    perDay: 'per day',
    perMonth: 'per month',
    viewDetails: 'View Details',
    bookNow: 'Book Now',
    bookThisSpot: 'Book This Spot',
    bookingRequest: 'Booking Request',
    pendingApproval: 'Pending Approval',
    approved: 'Approved',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    completed: 'Completed',
    callOwner: 'Call Owner',
    callToConfirm: 'Call the owner to confirm your booking',
    bookingCreated: 'Booking request sent! Please call the owner to confirm.',
    noPhone: 'No phone number available',
    myBookingRequests: 'Booking Requests',
    approveBooking: 'Approve',
    rejectBooking: 'Reject',
    renterName: 'Renter',
    requestedDate: 'Requested Date',
    subscriptionPlans: 'Subscription Plans',
    individualPlans: 'Individual Plans',
    operatorPlan: 'Operator Plan',
    subscribe: 'Subscribe',
    monthlyPrice: '/month',
    cashPayment: 'Cash Payment',
    payOnArrival: 'Pay directly to the parking owner when you arrive',
    myProfile: 'My Profile',
    editProfile: 'Edit Profile',
    phoneNumber: 'Phone Number',
    saveChanges: 'Save Changes',
    yourListings: 'Your Listings',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    confirm: 'Confirm',
    aed: 'AED',
    dubai: 'Dubai',
    abuDhabi: 'Abu Dhabi',
    sharjah: 'Sharjah',
    ajman: 'Ajman',
    available: 'Available',
    booked: 'Booked',
    features: 'Features',
    cctv: 'CCTV',
    security: '24/7 Security',
    covered: 'Covered',
    evCharging: 'EV Charging',
  },
  ar: {
    home: 'الرئيسية',
    bookings: 'الحجوزات',
    pricing: 'الأسعار',
    profile: 'الملف الشخصي',
    addListing: 'إضافة موقف',
    login: 'تسجيل الدخول',
    logout: 'تسجيل الخروج',
    getStarted: 'ابدأ الآن',
    heroTitle: 'اعثر على موقف السيارات المثالي',
    heroSubtitle: 'تواصل مع أصحاب مواقف السيارات في جميع أنحاء الإمارات. مواقف آمنة ومعقولة التكلفة ومريحة.',
    findParking: 'ابحث عن موقف',
    listYourSpace: 'أدرج موقفك',
    perHour: 'في الساعة',
    perDay: 'في اليوم',
    perMonth: 'في الشهر',
    viewDetails: 'عرض التفاصيل',
    bookNow: 'احجز الآن',
    bookThisSpot: 'احجز هذا الموقف',
    bookingRequest: 'طلب الحجز',
    pendingApproval: 'في انتظار الموافقة',
    approved: 'تمت الموافقة',
    rejected: 'مرفوض',
    cancelled: 'ملغي',
    completed: 'مكتمل',
    callOwner: 'اتصل بالمالك',
    callToConfirm: 'اتصل بالمالك لتأكيد حجزك',
    bookingCreated: 'تم إرسال طلب الحجز! يرجى الاتصال بالمالك للتأكيد.',
    noPhone: 'رقم الهاتف غير متوفر',
    myBookingRequests: 'طلبات الحجز',
    approveBooking: 'موافقة',
    rejectBooking: 'رفض',
    renterName: 'المستأجر',
    requestedDate: 'تاريخ الطلب',
    subscriptionPlans: 'خطط الاشتراك',
    individualPlans: 'الخطط الفردية',
    operatorPlan: 'خطة المشغل',
    subscribe: 'اشترك',
    monthlyPrice: '/شهر',
    cashPayment: 'الدفع نقداً',
    payOnArrival: 'ادفع مباشرة لصاحب الموقف عند وصولك',
    myProfile: 'ملفي الشخصي',
    editProfile: 'تعديل الملف',
    phoneNumber: 'رقم الهاتف',
    saveChanges: 'حفظ التغييرات',
    yourListings: 'مواقفك',
    loading: 'جاري التحميل...',
    error: 'خطأ',
    success: 'نجاح',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    aed: 'درهم',
    dubai: 'دبي',
    abuDhabi: 'أبوظبي',
    sharjah: 'الشارقة',
    ajman: 'عجمان',
    available: 'متاح',
    booked: 'محجوز',
    features: 'المميزات',
    cctv: 'كاميرات مراقبة',
    security: 'حراسة على مدار الساعة',
    covered: 'مغطى',
    evCharging: 'شحن السيارات الكهربائية',
  }
};

export function useTranslation() {
  const { language } = useLanguage();
  
  const t = (key: keyof typeof translations.en): string => {
    return translations[language]?.[key] || translations.en[key] || key;
  };
  
  return { t, language };
}
