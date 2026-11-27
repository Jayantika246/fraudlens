import { useMemo, useState } from "react";
import { Building2, Store } from "lucide-react";
import { DisputeReason, RiskCategory, SyntheticMerchantMetric } from "../types/fraudlens";
import { RiskBadge } from "./RiskBadge";

interface MerchantInsightsProps {
  merchants: SyntheticMerchantMetric[];
}

export function MerchantInsights({ merchants }: MerchantInsightsProps) {
  const [riskFilter, setRiskFilter] = useState<"All" | RiskCategory>("All");
  const [reasonFilter, setReasonFilter] = useState<"All" | DisputeReason>("All");

  const filtered = useMemo(() => {
    return merchants.filter((m) => {
      if (riskFilter !== "All" && m.riskIndicator !== riskFilter) return false;
      if (reasonFilter !== "All" && m.primaryReason !== reasonFilter) return false;
      return true;
    });
  }, [merchants, riskFilter, reasonFilter]);

  const maxRatio = Math.max(1, ...filtered.map((m) => m.disputeRatioPct));

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#98C4A3] shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                Synthetic Merchant Risk Insights
              </h3>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
                Merchant-level metrics calculated strictly from synthetic demo data—not real
                merchant performance or validated against live payment processors.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as "All" | RiskCategory)}
              aria-label="Filter merchants by risk"
              className="px-3 py-1.5 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
            >
              <option value="All">All Risk Levels</option>
              <option value="Low Risk">Low Risk</option>
              <option value="Moderate Risk">Moderate Risk</option>
              <option value="High Risk">High Risk</option>
            </select>

            <select
              value={reasonFilter}
              onChange={(e) => setReasonFilter(e.target.value as "All" | DisputeReason)}
              aria-label="Filter merchants by primary dispute reason"
              className="px-3 py-1.5 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
            >
              <option value="All">All Dispute Reasons</option>
              <option value="Product not received">Product not received</option>
              <option value="Service not provided">Service not provided</option>
              <option value="Duplicate transaction">Duplicate transaction</option>
              <option value="Credit not processed">Credit not processed</option>
              <option value="Unauthorized transaction">Unauthorized transaction</option>
              <option value="Subscription-related dispute">Subscription-related dispute</option>
            </select>
          </div>
        </div>

        {/* Visual comparison chart */}
        <div className="space-y-3 pt-2">
          <p className="text-xs font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            Synthetic Dispute Ratio Comparison (%)
          </p>
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#77776C] dark:text-[#A3AB9F]">
              No sample merchants match those filters.
            </p>
          ) : (
            <div className="space-y-3">
              {filtered.map((m) => {
                const barColor =
                  m.riskIndicator === "High Risk"
                    ? "bg-[#C2594E]"
                    : m.riskIndicator === "Moderate Risk"
                    ? "bg-[#E7C968]"
                    : "bg-[#315C43]";
                return (
                  <div key={m.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-[#25352B] dark:text-[#F1EDE2] truncate">
                        {m.merchantName}{" "}
                        <span className="text-[#77776C] dark:text-[#A3AB9F] font-normal">
                          · {m.category}
                        </span>
                      </span>
                      <span className="font-mono-tabular text-[#25352B] dark:text-[#F1EDE2] shrink-0">
                        {m.disputeRatioPct.toFixed(2)}% ({m.syntheticDisputeCount}/{m.transactionVolume})
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#EEE9DC] dark:bg-[#233028] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${(m.disputeRatioPct / maxRatio) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Merchant table */}
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E1DAC9] dark:border-[#2A3930] text-[#77776C] dark:text-[#A3AB9F]">
                <th className="py-2.5 pr-3 font-medium">Sample Merchant</th>
                <th className="py-2.5 px-3 font-medium text-right">Tx Volume</th>
                <th className="py-2.5 px-3 font-medium text-right">Synthetic Disputes</th>
                <th className="py-2.5 px-3 font-medium text-right">Dispute Ratio</th>
                <th className="py-2.5 px-3 font-medium">Primary Pattern</th>
                <th className="py-2.5 pl-3 font-medium">Risk Indicator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-[#F5F1E6]/50 dark:hover:bg-[#212E26]/50">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-[#77776C] shrink-0" />
                      <div>
                        <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                          {m.merchantName}
                        </p>
                        <p className="text-[11px] text-[#77776C] dark:text-[#A3AB9F]">
                          {m.category}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular text-[#25352B] dark:text-[#F1EDE2]">
                    {m.transactionVolume.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular text-[#25352B] dark:text-[#F1EDE2]">
                    {m.syntheticDisputeCount}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                    {m.disputeRatioPct.toFixed(2)}%
                  </td>
                  <td className="py-3 px-3 text-[#77776C] dark:text-[#A3AB9F]">
                    {m.primaryReason}
                  </td>
                  <td className="py-3 pl-3">
                    <RiskBadge category={m.riskIndicator} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
