import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  
  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };
  
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleLanguage}
      data-testid="button-language-toggle"
      title={language === 'en' ? 'عربي' : 'English'}
    >
      <Globe className="h-5 w-5" />
      <span className="sr-only">{language === 'en' ? 'Switch to Arabic' : 'Switch to English'}</span>
    </Button>
  );
}
