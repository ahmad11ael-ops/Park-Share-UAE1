import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

export function LanguageSwitcher({ variant = "default" }: { variant?: "default" | "landing" }) {
  const { language, setLanguage } = useLanguage();
  
  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  if (variant === "landing") {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={toggleLanguage}
        data-testid="button-language-toggle"
        className="font-bold text-white bg-white/20 backdrop-blur-sm border-white/30 min-w-[90px]"
      >
        {language === 'en' ? 'العربية' : 'English'}
      </Button>
    );
  }
  
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleLanguage}
      data-testid="button-language-toggle"
      className="font-semibold min-w-[90px]"
    >
      {language === 'en' ? 'العربية' : 'English'}
    </Button>
  );
}
