import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeConfig = {
  sm: {
    wrapper: "py-8",
    iconBox: "w-10 h-10",
    icon: "w-5 h-5",
    title: "text-sm",
    desc: "text-xs",
  },
  md: {
    wrapper: "py-12",
    iconBox: "w-14 h-14",
    icon: "w-7 h-7",
    title: "text-base",
    desc: "text-sm",
  },
  lg: {
    wrapper: "py-16",
    iconBox: "w-16 h-16",
    icon: "w-8 h-8",
    title: "text-lg",
    desc: "text-sm",
  },
};

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  size = "md",
  className,
}: EmptyStateProps) {
  const s = sizeConfig[size];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        s.wrapper,
        className
      )}
    >
      <div
        className={cn(
          "rounded-2xl bg-gray-100 border-2 border-gray-200",
          "flex items-center justify-center mb-4",
          s.iconBox
        )}
      >
        <Icon className={cn("text-gray-400", s.icon)} />
      </div>

      <h3 className={cn("font-bold text-gray-700 mb-1", s.title)}>
        {title}
      </h3>
      <p
        className={cn(
          "text-muted-foreground max-w-xs leading-relaxed mb-5",
          s.desc
        )}
      >
        {description}
      </p>

      {actionLabel && (onAction || actionHref) && (
        <>
          {actionHref ? (
            <a href={actionHref}>
              <Button
                size="sm"
                className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-9 px-5 font-semibold"
              >
                {actionLabel}
              </Button>
            </a>
          ) : (
            <Button
              size="sm"
              onClick={onAction}
              className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-9 px-5 font-semibold"
            >
              {actionLabel}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
