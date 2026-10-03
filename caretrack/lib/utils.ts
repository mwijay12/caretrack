import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(
  date: Date | string | number | { seconds?: number; toDate?: () => Date } | null | undefined,
  locale: string = "en-US"
): string {
  if (!date) return "—";
  try {
    let d: Date;
    if (typeof date === "object" && date !== null) {
      if (typeof (date as { toDate?: () => Date }).toDate === "function") {
        d = (date as { toDate: () => Date }).toDate();
      } else if ("seconds" in date && typeof (date as { seconds?: number }).seconds === "number") {
        d = new Date((date as { seconds: number }).seconds * 1000);
      } else if (date instanceof Date) {
        d = date;
      } else {
        d = new Date(date as unknown as string);
      }
    } else {
      d = new Date(date);
    }

    if (isNaN(d.getTime())) return "—";

    return d.toLocaleDateString(locale === "sw" ? "sw-TZ" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
