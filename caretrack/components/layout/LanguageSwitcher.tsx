"use client";

import { Globe, Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  variant?: "dropdown" | "button" | "compact";
  className?: string;
}

export default function LanguageSwitcher({
  variant = "dropdown",
  className,
}: LanguageSwitcherProps) {
  const { language, setLanguage, toggleLanguage, isSwahili } = useLanguage();

  const handleSelect = (lang: "en" | "sw") => {
    if (lang === language) return;
    setLanguage(lang);
    toast.success(
      lang === "sw"
        ? "Lugha imebadilishwa kuwa Kiswahili"
        : "Language changed to English"
    );
  };

  const handleQuickToggle = () => {
    toggleLanguage();
    const nextLang = language === "en" ? "sw" : "en";
    toast.success(
      nextLang === "sw"
        ? "Lugha imebadilishwa kuwa Kiswahili"
        : "Language changed to English"
    );
  };

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={handleQuickToggle}
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer",
          isSwahili
            ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100",
          className
        )}
        title={isSwahili ? "Badili kwenda English" : "Badili kwenda Kiswahili"}
      >
        <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        <span>{isSwahili ? "SW" : "EN"}</span>
      </button>
    );
  }

  if (variant === "button") {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleQuickToggle}
        className={cn(
          "h-8 text-xs font-semibold gap-1.5 border-blue-200 bg-white hover:bg-blue-50 text-blue-700 shadow-2xs cursor-pointer",
          className
        )}
      >
        <Globe className="w-3.5 h-3.5 text-blue-600" />
        <span>{isSwahili ? "Kiswahili" : "English"}</span>
        <span className="text-[10px] uppercase font-mono px-1 py-0.2 bg-blue-100 text-blue-800 rounded">
          {isSwahili ? "SW" : "EN"}
        </span>
      </Button>
    );
  }

  // Default: Dropdown Menu with instant selection
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            "h-8 px-2 sm:px-2.5 text-xs font-semibold gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs cursor-pointer",
            className
          )}
          title="Badili Lugha / Switch Language"
        >
          <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="font-bold">{isSwahili ? "SW" : "EN"}</span>
          <span className="hidden lg:inline text-slate-500 font-normal">
            ({isSwahili ? "Kiswahili" : "English"})
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 p-1 shadow-lg border-slate-200">
        <DropdownMenuItem
          onClick={() => handleSelect("sw")}
          className={cn(
            "text-xs font-medium cursor-pointer flex items-center justify-between px-2.5 py-2 rounded-md",
            isSwahili && "bg-blue-50 text-blue-800 font-bold"
          )}
        >
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-1 rounded bg-blue-100 text-blue-800">SW</span>
            <span>Kiswahili</span>
          </div>
          {isSwahili && <Check className="w-3.5 h-3.5 text-blue-600" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleSelect("en")}
          className={cn(
            "text-xs font-medium cursor-pointer flex items-center justify-between px-2.5 py-2 rounded-md",
            !isSwahili && "bg-blue-50 text-blue-800 font-bold"
          )}
        >
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-1 rounded bg-slate-100 text-slate-700">EN</span>
            <span>English</span>
          </div>
          {!isSwahili && <Check className="w-3.5 h-3.5 text-blue-600" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
