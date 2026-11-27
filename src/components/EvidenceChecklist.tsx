import { Info } from "lucide-react";
import { EvidenceItem, EvidenceStatus } from "../types/fraudlens";

interface EvidenceChecklistProps {
  items: EvidenceItem[];
  onChangeStatus: (id: string, status: EvidenceStatus) => void;
  onChangeNotes: (id: string, notes: string) => void;
}

const STATUS_OPTIONS: EvidenceStatus[] = ["Available", "Missing", "Not applicable"];

export function EvidenceChecklist({
  items,
  onChangeStatus,
  onChangeNotes,
}: EvidenceChecklistProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#F5F1E6] dark:bg-[#212E26] px-4 py-3 flex items-start gap-2.5 text-xs text-[#58635B] dark:text-[#C4CDC0]">
        <Info className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Illustrative checklist only—not a definitive card-network requirement. Evidence rules
          vary by payment provider, card network, and dispute reason. Use demo descriptions only.
        </p>
      </div>

      <div className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
        {items.map((item) => (
          <div key={item.id} className="py-4 first:pt-1 last:pb-1 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  {item.label}
                </p>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
                  {item.guidance}
                </p>
              </div>

              <div className="inline-flex items-center p-1 rounded-xl bg-[#EEE9DC] dark:bg-[#212E26] shrink-0 self-start sm:self-auto">
                {STATUS_OPTIONS.map((opt) => {
                  const active = item.status === opt;
                  let activeClass =
                    "bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] shadow-sm";
                  if (active && opt === "Available") {
                    activeClass = "bg-[#315C43] text-[#FFFCF6] shadow-sm";
                  } else if (active && opt === "Missing") {
                    activeClass = "bg-[#C2594E] text-[#FFFCF6] shadow-sm";
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChangeStatus(item.id, opt)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-colors whitespace-nowrap ${
                        active
                          ? activeClass
                          : "text-[#77776C] dark:text-[#A3AB9F] hover:text-[#25352B] dark:hover:text-[#F1EDE2]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {item.status === "Available" && (
              <input
                type="text"
                maxLength={200}
                value={item.notes}
                onChange={(e) => onChangeNotes(item.id, e.target.value)}
                placeholder={`Optional demo note for ${item.label.toLowerCase()} (avoid real customer PII)...`}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
