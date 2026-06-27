// Currency + date formatters.
import dayjs from "dayjs";
import { Language, tDay } from "@/src/lib/i18n";

export function formatINR(n: number, compact = false): string {
  if (Number.isNaN(n) || n === undefined || n === null) return "₹0";
  if (compact && Math.abs(n) >= 100000) {
    const lakh = n / 100000;
    return `₹${lakh.toFixed(lakh >= 10 ? 1 : 2)}L`;
  }
  if (compact && Math.abs(n) >= 1000) {
    return `₹${(n / 1000).toFixed(n >= 10000 ? 1 : 2)}K`;
  }
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export function formatDate(iso: string | Date): string {
  return dayjs(iso).format("DD MMM, hh:mm A");
}

export function formatDateShort(iso: string | Date): string {
  return dayjs(iso).format("DD MMM");
}

export function relativeDay(iso: string | Date, lang: Language = "en"): string {
  const d = dayjs(iso);
  const diff = dayjs().diff(d, "day");
  if (diff < 7 && diff >= 0) return tDay(diff, lang);
  return d.format("DD MMM");
}
