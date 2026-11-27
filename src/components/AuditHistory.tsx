import { Info, Shield } from "lucide-react";
import { AuditLogEntry } from "../types/fraudlens";

interface AuditHistoryProps {
  entries: AuditLogEntry[];
}

export function AuditHistory({ entries }: AuditHistoryProps) {
  return (
    <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#EEE9DC] dark:bg-[#212E26] text-[#25352B] dark:text-[#F1EDE2] shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              Application Audit Trail
            </h3>
            <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
              Append-style activity log tracking key analyses and dispute actions ({entries.length}{" "}
              entries)
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-[#F8E6A5]/45 dark:bg-[#2B2618] px-4 py-3 flex items-start gap-2.5 text-xs text-[#545349] dark:text-[#D5CEB8]">
        <Info className="w-4 h-4 text-[#7A570F] dark:text-[#E7C968] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          This is a local demo audit trail stored in browser LocalStorage. It is provided for
          educational inspection and is not tamper-proof or legally compliant audit infrastructure.
        </p>
      </div>

      {entries.length === 0 ? (
        <p className="py-8 text-center text-xs text-[#77776C] dark:text-[#A3AB9F]">
          No audit events logged yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E1DAC9] dark:border-[#2A3930] text-[#77776C] dark:text-[#A3AB9F]">
                <th className="py-2.5 pr-3 font-medium">Event ID</th>
                <th className="py-2.5 px-3 font-medium">Timestamp</th>
                <th className="py-2.5 px-3 font-medium">Event Type</th>
                <th className="py-2.5 px-3 font-medium">Record ID</th>
                <th className="py-2.5 pl-3 font-medium">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
              {entries.map((ev) => (
                <tr key={ev.eventId} className="hover:bg-[#F5F1E6]/50 dark:hover:bg-[#212E26]/50">
                  <td className="py-2.5 pr-3 font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
                    {ev.eventId}
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular text-[#77776C] dark:text-[#A3AB9F] whitespace-nowrap">
                    {new Date(ev.timestamp).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#25352B] dark:text-[#F1EDE2] whitespace-nowrap">
                    {ev.eventType}
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular text-[#315C43] dark:text-[#98C4A3]">
                    {ev.recordId || "—"}
                  </td>
                  <td className="py-2.5 pl-3 text-[#58635B] dark:text-[#C4CDC0]">
                    {ev.summary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
