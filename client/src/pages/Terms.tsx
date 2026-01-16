import { useTranslation, useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Terms() {
  const { language } = useTranslation();
  const { isRTL } = useLanguage();

  const termsEN = {
    title: "Terms and Conditions",
    lastUpdated: "Last Updated: January 2026",
    sections: [
      {
        title: "1. Introduction and Acceptance",
        content: `Welcome to ParkShare UAE. By accessing or using our platform, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions. If you do not agree to these terms, you must not use our services.

ParkShare UAE is a peer-to-peer marketplace platform that connects parking space owners with individuals seeking parking. We do not own, operate, or manage any parking spaces listed on our platform.`
      },
      {
        title: "2. Platform Role and Disclaimer",
        content: `ParkShare UAE acts solely as an intermediary platform facilitating connections between parking space owners and renters. 

IMPORTANT DISCLAIMER:
• We do NOT guarantee the availability, condition, safety, legality, or suitability of any parking space listed on our platform.
• We do NOT verify the accuracy of listings, descriptions, photos, or any information provided by users.
• We are NOT responsible for any disputes, damages, losses, injuries, theft, or incidents that occur during the use of any parking space.
• We do NOT provide any insurance coverage for vehicles, property, or persons.
• All transactions and payments between owners and renters are conducted directly between the parties. We are NOT a party to these transactions.`
      },
      {
        title: "3. Parking Space Owner (Lessor) Responsibilities",
        content: `As a parking space owner listing on ParkShare UAE, you represent, warrant, and agree that:

LEGAL AUTHORIZATION:
• You have full legal authority and all necessary permissions, approvals, and licenses to rent out the parking space
• You have obtained consent from any relevant property management, building administration, homeowners association, or landlord to sublease or rent the parking space
• The parking space is legally registered and complies with all UAE municipal regulations
• You are solely responsible for any legal consequences arising from unauthorized rental of the parking space

ACCESS AND ENTRY RESPONSIBILITIES:
• You are solely responsible for granting the renter access to the parking space
• You must provide the renter with any necessary access cards, keys, codes, or entry permissions
• You must ensure the renter can access the parking space during the agreed booking period
• Any issues with access are between you and the renter; ParkShare UAE has no responsibility for access problems

BOOKING APPROVAL:
• You must review and approve or reject booking requests from renters
• By approving a booking, you confirm that the parking space is available and accessible
• You are responsible for honoring approved bookings
• Failure to honor approved bookings is a dispute between you and the renter

LISTING ACCURACY:
• All information in your listing must be accurate and current
• You are responsible for updating availability status
• Misrepresentation of parking space features, location, or availability is your sole responsibility`
      },
      {
        title: "4. Renter Responsibilities",
        content: `As a renter using ParkShare UAE, you agree to:
• Provide accurate and truthful information in your profile
• Verify the legality and suitability of any parking arrangement before booking
• Conduct your own due diligence before booking any parking space
• Obtain appropriate insurance coverage for your vehicle and belongings
• Comply with all applicable laws, regulations, and local ordinances
• Respect the property of others and use parking spaces responsibly
• Coordinate directly with the parking space owner for access and entry
• Make cash payments directly to the owner as agreed
• Resolve disputes directly with the owner without involving ParkShare UAE`
      },
      {
        title: "5. Limitation of Liability",
        content: `TO THE MAXIMUM EXTENT PERMITTED BY LAW:

ParkShare UAE, its owners, directors, employees, agents, and affiliates shall NOT be liable for:
• Any direct, indirect, incidental, special, consequential, or punitive damages
• Any loss of profits, revenue, data, or use
• Any damage to vehicles, property, or personal belongings
• Any personal injury, death, or harm to any person
• Any theft, vandalism, or criminal activity
• Any disputes between users
• Any breach of contract between users
• Any losses arising from reliance on information provided on the platform
• Any technical failures, errors, or service interruptions

Our total liability, if any, shall not exceed the amount of fees paid by you to ParkShare UAE in the 12 months preceding the claim.`
      },
      {
        title: "6. Indemnification",
        content: `You agree to indemnify, defend, and hold harmless ParkShare UAE, its owners, directors, employees, agents, and affiliates from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorney fees) arising out of or related to:
• Your use of the platform
• Your violation of these Terms and Conditions
• Your violation of any rights of any third party
• Any dispute between you and any other user
• Any parking arrangement you enter into through the platform`
      },
      {
        title: "7. No Warranty",
        content: `THE PLATFORM IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT ANY WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO:
• Warranties of merchantability
• Fitness for a particular purpose
• Non-infringement
• Accuracy or completeness of information
• Reliability or availability of the service

We do not warrant that the platform will be uninterrupted, secure, or error-free.`
      },
      {
        title: "8. Payments and Subscriptions",
        content: `SUBSCRIPTION PAYMENTS (Paid to ParkShare UAE):
• Subscription fees are paid to ParkShare UAE for the listing service only
• Subscription payments go directly to ParkShare UAE and are non-refundable
• Subscriptions enable parking space owners to list their spaces on the platform
• ParkShare UAE provides only the listing and connection service
• Accepted payment methods: Credit/Debit Cards, Apple Pay, Google Pay, Samsung Pay

AUTO-RENEWAL:
• All subscriptions automatically renew at the end of each billing period
• Subscriptions will continue to renew until canceled by you
• You may cancel your subscription at any time through the Manage Subscription feature
• Cancellation takes effect at the end of the current billing period
• No refunds will be provided for partial billing periods

RENTAL PAYMENTS (Between Owner and Renter):
• All rental payments for parking usage are made directly between owners and renters in cash
• Rental payments are NOT processed by ParkShare UAE
• ParkShare UAE does not collect, hold, or manage any rental payments
• The amount and terms of rental payments are agreed directly between the owner and renter
• ParkShare UAE has no responsibility for rental payment disputes

TAX OBLIGATIONS:
• You are solely responsible for reporting and paying any applicable taxes
• ParkShare UAE does not provide tax advice or handle tax matters for users`
      },
      {
        title: "9. Account Termination",
        content: `We reserve the right to suspend or terminate your account at any time, for any reason, without notice or liability. Upon termination, your right to use the platform ceases immediately.`
      },
      {
        title: "10. Governing Law and Dispute Resolution",
        content: `These Terms and Conditions shall be governed by and construed in accordance with the laws of the United Arab Emirates. Any disputes arising from these terms shall be resolved through arbitration in Dubai, UAE, in accordance with the rules of the Dubai International Arbitration Centre.`
      },
      {
        title: "11. Changes to Terms",
        content: `We reserve the right to modify these Terms and Conditions at any time. Continued use of the platform after any changes constitutes acceptance of the new terms.`
      },
      {
        title: "12. Contact",
        content: `For questions about these Terms and Conditions, please contact us through the platform.`
      }
    ]
  };

  const termsAR = {
    title: "الشروط والأحكام",
    lastUpdated: "آخر تحديث: يناير 2026",
    sections: [
      {
        title: "1. المقدمة والقبول",
        content: `مرحباً بك في ParkShare UAE. باستخدامك لمنصتنا أو الوصول إليها، فإنك تقر بأنك قد قرأت وفهمت ووافقت على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق على هذه الشروط، يجب عليك عدم استخدام خدماتنا.

ParkShare UAE هي منصة سوق نظير إلى نظير تربط أصحاب مواقف السيارات بالأفراد الباحثين عن مواقف. نحن لا نملك أو نشغل أو ندير أي مواقف سيارات مدرجة على منصتنا.`
      },
      {
        title: "2. دور المنصة وإخلاء المسؤولية",
        content: `تعمل ParkShare UAE فقط كمنصة وسيطة تسهل الاتصالات بين أصحاب مواقف السيارات والمستأجرين.

إخلاء المسؤولية المهم:
• نحن لا نضمن توفر أو حالة أو سلامة أو قانونية أو ملاءمة أي موقف سيارات مدرج على منصتنا.
• نحن لا نتحقق من دقة القوائم أو الأوصاف أو الصور أو أي معلومات يقدمها المستخدمون.
• نحن غير مسؤولين عن أي نزاعات أو أضرار أو خسائر أو إصابات أو سرقات أو حوادث تحدث أثناء استخدام أي موقف سيارات.
• نحن لا نقدم أي تغطية تأمينية للمركبات أو الممتلكات أو الأشخاص.
• جميع المعاملات والمدفوعات بين الملاك والمستأجرين تتم مباشرة بين الأطراف. نحن لسنا طرفاً في هذه المعاملات.`
      },
      {
        title: "3. مسؤوليات مالك موقف السيارات (المؤجر)",
        content: `كمالك موقف سيارات يدرج على ParkShare UAE، أنت تقر وتضمن وتوافق على ما يلي:

التفويض القانوني:
• لديك السلطة القانونية الكاملة وجميع التصاريح والموافقات والتراخيص اللازمة لتأجير موقف السيارات
• حصلت على موافقة من أي إدارة عقارية أو إدارة مبنى أو جمعية ملاك أو مالك ذات صلة للتأجير من الباطن أو تأجير موقف السيارات
• موقف السيارات مسجل قانونياً ويتوافق مع جميع اللوائح البلدية في الإمارات
• أنت وحدك المسؤول عن أي عواقب قانونية ناتجة عن تأجير موقف السيارات غير المصرح به

مسؤوليات الوصول والدخول:
• أنت وحدك المسؤول عن منح المستأجر الوصول إلى موقف السيارات
• يجب عليك تزويد المستأجر بأي بطاقات وصول أو مفاتيح أو رموز أو تصاريح دخول ضرورية
• يجب عليك التأكد من أن المستأجر يمكنه الوصول إلى موقف السيارات خلال فترة الحجز المتفق عليها
• أي مشاكل في الوصول هي بينك وبين المستأجر؛ ParkShare UAE ليس لديها أي مسؤولية عن مشاكل الوصول

الموافقة على الحجز:
• يجب عليك مراجعة طلبات الحجز من المستأجرين والموافقة عليها أو رفضها
• بموافقتك على الحجز، أنت تؤكد أن موقف السيارات متاح ويمكن الوصول إليه
• أنت مسؤول عن الوفاء بالحجوزات الموافق عليها
• عدم الوفاء بالحجوزات الموافق عليها هو نزاع بينك وبين المستأجر

دقة الإعلان:
• يجب أن تكون جميع المعلومات في إعلانك دقيقة وحديثة
• أنت مسؤول عن تحديث حالة التوفر
• التحريف لميزات موقف السيارات أو الموقع أو التوفر هو مسؤوليتك وحدك`
      },
      {
        title: "4. مسؤوليات المستأجر",
        content: `كمستأجر يستخدم ParkShare UAE، توافق على:
• تقديم معلومات دقيقة وصادقة في ملفك الشخصي
• التحقق من قانونية وملاءمة أي ترتيب لمواقف السيارات قبل الحجز
• إجراء العناية الواجبة الخاصة بك قبل حجز أي موقف سيارات
• الحصول على تغطية تأمينية مناسبة لمركبتك وممتلكاتك
• الامتثال لجميع القوانين واللوائح والأنظمة المحلية المعمول بها
• احترام ممتلكات الآخرين واستخدام مواقف السيارات بمسؤولية
• التنسيق مباشرة مع مالك موقف السيارات للوصول والدخول
• الدفع نقداً مباشرة للمالك كما هو متفق عليه
• حل النزاعات مباشرة مع المالك دون إشراك ParkShare UAE`
      },
      {
        title: "5. تحديد المسؤولية",
        content: `إلى أقصى حد يسمح به القانون:

لن تكون ParkShare UAE ومالكوها ومديروها وموظفوها ووكلاؤها والشركات التابعة لها مسؤولين عن:
• أي أضرار مباشرة أو غير مباشرة أو عرضية أو خاصة أو تبعية أو عقابية
• أي خسارة في الأرباح أو الإيرادات أو البيانات أو الاستخدام
• أي ضرر للمركبات أو الممتلكات أو المتعلقات الشخصية
• أي إصابة شخصية أو وفاة أو ضرر لأي شخص
• أي سرقة أو تخريب أو نشاط إجرامي
• أي نزاعات بين المستخدمين
• أي خرق للعقد بين المستخدمين
• أي خسائر ناتجة عن الاعتماد على المعلومات المقدمة على المنصة
• أي أعطال فنية أو أخطاء أو انقطاعات في الخدمة

مسؤوليتنا الإجمالية، إن وجدت، لن تتجاوز مبلغ الرسوم التي دفعتها لـ ParkShare UAE في الـ 12 شهراً السابقة للمطالبة.`
      },
      {
        title: "6. التعويض",
        content: `توافق على تعويض وحماية ParkShare UAE ومالكيها ومديريها وموظفيها ووكلائها والشركات التابعة لها من وضد أي وجميع المطالبات والأضرار والخسائر والمسؤوليات والتكاليف والنفقات (بما في ذلك أتعاب المحاماة المعقولة) الناشئة عن أو المتعلقة بـ:
• استخدامك للمنصة
• انتهاكك لهذه الشروط والأحكام
• انتهاكك لأي حقوق لأي طرف ثالث
• أي نزاع بينك وبين أي مستخدم آخر
• أي ترتيب لمواقف السيارات تدخله من خلال المنصة`
      },
      {
        title: "7. عدم الضمان",
        content: `يتم توفير المنصة "كما هي" و"حسب التوفر" دون أي ضمانات من أي نوع، صريحة أو ضمنية، بما في ذلك على سبيل المثال لا الحصر:
• ضمانات قابلية التسويق
• الملاءمة لغرض معين
• عدم الانتهاك
• دقة أو اكتمال المعلومات
• موثوقية أو توفر الخدمة

نحن لا نضمن أن المنصة ستكون بدون انقطاع أو آمنة أو خالية من الأخطاء.`
      },
      {
        title: "8. المدفوعات والاشتراكات",
        content: `مدفوعات الاشتراك (تُدفع إلى ParkShare UAE):
• تُدفع رسوم الاشتراك إلى ParkShare UAE مقابل خدمة الإدراج فقط
• تذهب مدفوعات الاشتراك مباشرة إلى ParkShare UAE وهي غير قابلة للاسترداد
• تمكّن الاشتراكات أصحاب مواقف السيارات من إدراج مواقفهم على المنصة
• ParkShare UAE تقدم خدمة الإدراج والربط فقط
• طرق الدفع المقبولة: بطاقات الائتمان/الخصم، Apple Pay، Google Pay، Samsung Pay

التجديد التلقائي:
• جميع الاشتراكات تتجدد تلقائياً في نهاية كل فترة فوترة
• ستستمر الاشتراكات في التجديد حتى يتم إلغاؤها من قبلك
• يمكنك إلغاء اشتراكك في أي وقت من خلال ميزة إدارة الاشتراك
• يسري الإلغاء في نهاية فترة الفوترة الحالية
• لن يتم تقديم أي استردادات لفترات الفوترة الجزئية

مدفوعات الإيجار (بين المالك والمستأجر):
• جميع مدفوعات الإيجار لاستخدام مواقف السيارات تتم مباشرة بين الملاك والمستأجرين نقداً
• لا تتم معالجة مدفوعات الإيجار من قبل ParkShare UAE
• ParkShare UAE لا تجمع أو تحتفظ أو تدير أي مدفوعات إيجار
• يتم الاتفاق على مبلغ وشروط مدفوعات الإيجار مباشرة بين المالك والمستأجر
• ParkShare UAE ليس لديها أي مسؤولية عن نزاعات مدفوعات الإيجار

الالتزامات الضريبية:
• أنت وحدك المسؤول عن الإبلاغ عن أي ضرائب مطبقة ودفعها
• ParkShare UAE لا تقدم استشارات ضريبية أو تتعامل مع المسائل الضريبية للمستخدمين`
      },
      {
        title: "9. إنهاء الحساب",
        content: `نحتفظ بالحق في تعليق أو إنهاء حسابك في أي وقت، لأي سبب، دون إشعار أو مسؤولية. عند الإنهاء، ينتهي حقك في استخدام المنصة فوراً.`
      },
      {
        title: "10. القانون الحاكم وحل النزاعات",
        content: `تخضع هذه الشروط والأحكام وتفسر وفقاً لقوانين دولة الإمارات العربية المتحدة. أي نزاعات ناشئة عن هذه الشروط يتم حلها من خلال التحكيم في دبي، الإمارات العربية المتحدة، وفقاً لقواعد مركز دبي للتحكيم الدولي.`
      },
      {
        title: "11. التغييرات على الشروط",
        content: `نحتفظ بالحق في تعديل هذه الشروط والأحكام في أي وقت. يشكل الاستمرار في استخدام المنصة بعد أي تغييرات قبولاً للشروط الجديدة.`
      },
      {
        title: "12. الاتصال",
        content: `للاستفسارات حول هذه الشروط والأحكام، يرجى التواصل معنا من خلال المنصة.`
      }
    ]
  };

  const terms = language === 'ar' ? termsAR : termsEN;

  return (
    <div className={`min-h-screen bg-slate-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back">
              <ArrowLeft className={`w-4 h-4 ${isRTL ? 'ml-2 rotate-180' : 'mr-2'}`} />
              {language === 'ar' ? 'العودة' : 'Back'}
            </Button>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">{terms.title}</h1>
          <p className="text-slate-500 mb-8">{terms.lastUpdated}</p>

          <div className="space-y-8">
            {terms.sections.map((section, index) => (
              <div key={index}>
                <h2 className="text-xl font-bold text-slate-800 mb-3">{section.title}</h2>
                <div className="text-slate-600 whitespace-pre-line leading-relaxed">
                  {section.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
