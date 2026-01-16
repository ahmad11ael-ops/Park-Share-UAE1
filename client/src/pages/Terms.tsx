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
        title: "3. User Responsibilities",
        content: `As a user of ParkShare UAE, you agree to:
• Provide accurate and truthful information in your profile and listings
• Verify the legality of any parking arrangement before entering into it
• Conduct your own due diligence before booking or listing any parking space
• Obtain appropriate insurance coverage for your vehicle and belongings
• Comply with all applicable laws, regulations, and local ordinances
• Respect the property of others and use parking spaces responsibly
• Resolve disputes directly with other users without involving ParkShare UAE`
      },
      {
        title: "4. Limitation of Liability",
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
        title: "5. Indemnification",
        content: `You agree to indemnify, defend, and hold harmless ParkShare UAE, its owners, directors, employees, agents, and affiliates from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorney fees) arising out of or related to:
• Your use of the platform
• Your violation of these Terms and Conditions
• Your violation of any rights of any third party
• Any dispute between you and any other user
• Any parking arrangement you enter into through the platform`
      },
      {
        title: "6. No Warranty",
        content: `THE PLATFORM IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT ANY WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO:
• Warranties of merchantability
• Fitness for a particular purpose
• Non-infringement
• Accuracy or completeness of information
• Reliability or availability of the service

We do not warrant that the platform will be uninterrupted, secure, or error-free.`
      },
      {
        title: "7. Payments and Subscriptions",
        content: `• Subscription fees for listing parking spaces are non-refundable
• All rental payments are made directly between owners and renters in cash
• ParkShare UAE does not process, hold, or manage rental payments
• You are solely responsible for reporting and paying any applicable taxes`
      },
      {
        title: "8. Account Termination",
        content: `We reserve the right to suspend or terminate your account at any time, for any reason, without notice or liability. Upon termination, your right to use the platform ceases immediately.`
      },
      {
        title: "9. Governing Law and Dispute Resolution",
        content: `These Terms and Conditions shall be governed by and construed in accordance with the laws of the United Arab Emirates. Any disputes arising from these terms shall be resolved through arbitration in Dubai, UAE, in accordance with the rules of the Dubai International Arbitration Centre.`
      },
      {
        title: "10. Changes to Terms",
        content: `We reserve the right to modify these Terms and Conditions at any time. Continued use of the platform after any changes constitutes acceptance of the new terms.`
      },
      {
        title: "11. Contact",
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
        title: "3. مسؤوليات المستخدم",
        content: `كمستخدم لـ ParkShare UAE، توافق على:
• تقديم معلومات دقيقة وصادقة في ملفك الشخصي وقوائمك
• التحقق من قانونية أي ترتيب لمواقف السيارات قبل الدخول فيه
• إجراء العناية الواجبة الخاصة بك قبل حجز أو إدراج أي موقف سيارات
• الحصول على تغطية تأمينية مناسبة لمركبتك وممتلكاتك
• الامتثال لجميع القوانين واللوائح والأنظمة المحلية المعمول بها
• احترام ممتلكات الآخرين واستخدام مواقف السيارات بمسؤولية
• حل النزاعات مباشرة مع المستخدمين الآخرين دون إشراك ParkShare UAE`
      },
      {
        title: "4. تحديد المسؤولية",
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
        title: "5. التعويض",
        content: `توافق على تعويض وحماية ParkShare UAE ومالكيها ومديريها وموظفيها ووكلائها والشركات التابعة لها من وضد أي وجميع المطالبات والأضرار والخسائر والمسؤوليات والتكاليف والنفقات (بما في ذلك أتعاب المحاماة المعقولة) الناشئة عن أو المتعلقة بـ:
• استخدامك للمنصة
• انتهاكك لهذه الشروط والأحكام
• انتهاكك لأي حقوق لأي طرف ثالث
• أي نزاع بينك وبين أي مستخدم آخر
• أي ترتيب لمواقف السيارات تدخله من خلال المنصة`
      },
      {
        title: "6. عدم الضمان",
        content: `يتم توفير المنصة "كما هي" و"حسب التوفر" دون أي ضمانات من أي نوع، صريحة أو ضمنية، بما في ذلك على سبيل المثال لا الحصر:
• ضمانات قابلية التسويق
• الملاءمة لغرض معين
• عدم الانتهاك
• دقة أو اكتمال المعلومات
• موثوقية أو توفر الخدمة

نحن لا نضمن أن المنصة ستكون بدون انقطاع أو آمنة أو خالية من الأخطاء.`
      },
      {
        title: "7. المدفوعات والاشتراكات",
        content: `• رسوم الاشتراك لإدراج مواقف السيارات غير قابلة للاسترداد
• جميع مدفوعات الإيجار تتم مباشرة بين الملاك والمستأجرين نقداً
• ParkShare UAE لا تعالج أو تحتفظ أو تدير مدفوعات الإيجار
• أنت وحدك المسؤول عن الإبلاغ عن أي ضرائب مطبقة ودفعها`
      },
      {
        title: "8. إنهاء الحساب",
        content: `نحتفظ بالحق في تعليق أو إنهاء حسابك في أي وقت، لأي سبب، دون إشعار أو مسؤولية. عند الإنهاء، ينتهي حقك في استخدام المنصة فوراً.`
      },
      {
        title: "9. القانون الحاكم وحل النزاعات",
        content: `تخضع هذه الشروط والأحكام وتفسر وفقاً لقوانين دولة الإمارات العربية المتحدة. أي نزاعات ناشئة عن هذه الشروط يتم حلها من خلال التحكيم في دبي، الإمارات العربية المتحدة، وفقاً لقواعد مركز دبي للتحكيم الدولي.`
      },
      {
        title: "10. التغييرات على الشروط",
        content: `نحتفظ بالحق في تعديل هذه الشروط والأحكام في أي وقت. يشكل الاستمرار في استخدام المنصة بعد أي تغييرات قبولاً للشروط الجديدة.`
      },
      {
        title: "11. الاتصال",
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
