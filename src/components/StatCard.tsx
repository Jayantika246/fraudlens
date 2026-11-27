import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone?: "sage" | "yellow" | "coral" | "neutral";
}

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "neutral",
}: StatCardProps) {
  const iconToneClass =
    tone === "sage"
      ? "bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#A8C3A0]"
      : tone === "yellow"
      ? "bg-[#F8E6A5] dark:bg-[#38301B] text-[#8E6512] dark:text-[#E7C968]"
      : tone === "coral"
      ? "bg-[#FAE9E6] dark:bg-[#3A211F] text-[#C2594E] dark:text-[#E28075]"
      : "bg-[#EEE9DC] dark:bg-[#212E26] text-[#25352B] dark:text-[#F1EDE2]";

  return (
    <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 transition-colors hover:border-[#C9C1AD] dark:hover:border-[#394D41]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-[#77776C] dark:text-[#A3AB9F] leading-snug">
          {label}
        </p>
        <div className={`p-2 rounded-xl shrink-0 ${iconToneClass}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#25352B] dark:text-[#F1EDE2] font-mono-tabular">
          {value}
        </span>
      </div>
      <p className="mt-1.5 text-xs text-[#77776C] dark:text-[#A3AB9F] truncate">
        {detail}
      </p>
    </div>
  );
}
