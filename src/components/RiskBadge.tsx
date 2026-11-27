import { ShieldCheck, AlertTriangle, ShieldAlert, HelpCircle } from "lucide-react";

interface RiskBadgeProps {
  category: string;
  compact?: boolean;
}

export function RiskBadge({ category, compact = false }: RiskBadgeProps) {
  const normalized = category.toLowerCase();

  if (normalized.includes("high")) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium text-[#B0453A] dark:text-[#E28075] ${
          compact ? "text-xs" : "text-xs px-2.5 py-1 rounded-md bg-[#FAE9E6] dark:bg-[#3A211F]"
        }`}
      >
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        <span className="whitespace-nowrap">{category}</span>
      </span>
    );
  }

  if (normalized.includes("moderate") || normalized.includes("medium")) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium text-[#8C6311] dark:text-[#E7C968] ${
          compact ? "text-xs" : "text-xs px-2.5 py-1 rounded-md bg-[#F8E6A5] dark:bg-[#38301B]"
        }`}
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span className="whitespace-nowrap">{category}</span>
      </span>
    );
  }

  if (normalized.includes("uncertain")) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium text-[#77776C] dark:text-[#A3AB9F] ${
          compact ? "text-xs" : "text-xs px-2.5 py-1 rounded-md bg-[#EEE9DC] dark:bg-[#212E26]"
        }`}
      >
        <HelpCircle className="w-3.5 h-3.5 shrink-0" />
        <span className="whitespace-nowrap">{category}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium text-[#2A533B] dark:text-[#98C4A3] ${
        compact ? "text-xs" : "text-xs px-2.5 py-1 rounded-md bg-[#DDE8D5] dark:bg-[#223529]"
      }`}
    >
      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
      <span className="whitespace-nowrap">{category}</span>
    </span>
  );
}
