import { Badge } from "@/components/ui/badge";
import { Sparkles, Zap, Cpu, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

interface AIProviderBadgeProps {
  provider: string;
  model?: string;
  size?: "sm" | "xs";
}

const PROVIDER_CONFIG = {
  gemini: {
    label: "Gemini 1.5",
    sublabel: "Google AI",
    icon: Sparkles,
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  groq: {
    label: "Groq",
    sublabel: "Llama 3.1",
    icon: Zap,
    badge: "bg-amber-50 text-amber-700 border-amber-200",
  },
  cerebras: {
    label: "Cerebras",
    sublabel: "Ultra Fast",
    icon: Cpu,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  openrouter: {
    label: "Claude",
    sublabel: "OpenRouter",
    icon: Globe,
    badge: "bg-gray-100 text-gray-700 border-gray-200",
  },
} as const;

export default function AIProviderBadge({
  provider,
  model,
  size = "sm",
}: AIProviderBadgeProps) {
  const config =
    PROVIDER_CONFIG[provider as keyof typeof PROVIDER_CONFIG] ||
    PROVIDER_CONFIG.openrouter;

  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "flex items-center gap-1 font-medium",
        config.badge,
        size === "xs" ? "text-[9px] px-1.5 py-0.5" : "text-[10px] px-2 py-0.5"
      )}
    >
      <Icon className={size === "xs" ? "w-2.5 h-2.5" : "w-3 h-3"} />
      <span>
        {config.label}
        {model && size !== "xs" && (
          <span className="opacity-70 ml-1 font-normal">
            ({model})
          </span>
        )}
      </span>
    </Badge>
  );
}
