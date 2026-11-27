import { useMemo, useState } from "react";
import {
  FlaskConical,
  Info,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";
import {
  RiskCategory,
  SyntheticTransaction,
  TransactionType,
} from "../types/fraudlens";
import { generateSyntheticMerchants } from "../utils/syntheticData";
import {
  DistributionHistogram,
  FactorFrequencyChart,
  RiskComparisonChart,
  RiskScoreGauge,
  TypeDistributionChart,
  VolumeByWindowChart,
} from "./Charts";
import { MerchantInsights } from "./MerchantInsights";
import { RiskBadge } from "./RiskBadge";

interface FraudPatternLabProps {
  dataset: SyntheticTransaction[];
  searchQuery: string;
  onGenerateNew: () => void;
  onResetDataset: () => void;
}

export function FraudPatternLab({
  dataset,
  searchQuery,
  onGenerateNew,
  onResetDataset,
}: FraudPatternLabProps) {
  const [riskFilter, setRiskFilter] = useState<"All" | RiskCategory>("All");
  const [typeFilter, setTypeFilter] = useState<"All" | TransactionType>("All");
  const [amountFilter, setAmountFilter] = useState<"All" | "low" | "mid" | "high">("All");
  const [timeFilter, setTimeFilter] = useState<"All" | "night" | "day" | "evening">("All");
  const [deviceFilter, setDeviceFilter] = useState<"All" | "known" | "new">("All");
  const [sortBy, setSortBy] = useState<"score_desc" | "score_asc" | "amount_desc" | "date_desc">(
    "score_desc"
  );
  const [page, setPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<SyntheticTransaction | null>(null);
  const merchants = useMemo(() => generateSyntheticMerchants(), []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dataset
      .filter((tx) => {
        if (q) {
          const hay = `${tx.id} ${tx.location} ${tx.type} ${tx.riskCategory}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (riskFilter !== "All" && tx.riskCategory !== riskFilter) return false;
        if (typeFilter !== "All" && tx.type !== typeFilter) return false;
        if (amountFilter === "low" && tx.amountInr >= 10000) return false;
        if (amountFilter === "mid" && (tx.amountInr < 10000 || tx.amountInr > 50000)) return false;
        if (amountFilter === "high" && tx.amountInr <= 50000) return false;
        if (timeFilter === "night" && !(tx.hour >= 23 || tx.hour < 5)) return false;
        if (timeFilter === "day" && !(tx.hour >= 5 && tx.hour < 17)) return false;
        if (timeFilter === "evening" && !(tx.hour >= 17 && tx.hour < 23)) return false;
        if (deviceFilter === "known" && tx.isNewDevice) return false;
        if (deviceFilter === "new" && !tx.isNewDevice) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "score_desc") return b.riskScore - a.riskScore;
        if (sortBy === "score_asc") return a.riskScore - b.riskScore;
        if (sortBy === "amount_desc") return b.amountInr - a.amountInr;
        return a.date < b.date ? 1 : -1;
      });
  }, [dataset, searchQuery, riskFilter, typeFilter, amountFilter, timeFilter, deviceFilter, sortBy]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const clearFilters = () => {
    setRiskFilter("All");
    setTypeFilter("All");
    setAmountFilter("All");
    setTimeFilter("All");
    setDeviceFilter("All");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Synthetic Notice & Dataset Controls */}
      <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F8E6A5]/45 dark:bg-[#2B2618] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <FlaskConical className="w-5 h-5 text-[#7A570F] dark:text-[#E7C968] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              Educational simulation using synthetic data. This is not real financial data.
            </p>
            <p className="text-xs text-[#545349] dark:text-[#D5CEB8] mt-0.5">
              Showing <span className="font-mono-tabular font-semibold">{filtered.length}</span> of{" "}
              <span className="font-mono-tabular font-semibold">{dataset.length}</span> simulated
              transactions scored via the FraudLens rule engine.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onGenerateNew();
              setPage(1);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-xs font-medium transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Generate Demo Dataset</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResetDataset();
              clearFilters();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D8CEA9] dark:border-[#4C4122] bg-[#FFFCF6] dark:bg-[#1A241E] text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Dataset</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            Filter &amp; Sort Synthetic Activity
          </h2>
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-medium text-[#315C43] dark:text-[#98C4A3] hover:underline"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] mb-1">
              Risk Category
            </label>
            <select
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value as "All" | RiskCategory);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
            >
              <option value="All">All Categories</option>
              <option value="Low Risk">Low Risk</option>
              <option value="Moderate Risk">Moderate Risk</option>
              <option value="High Risk">High Risk</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] mb-1">
              Payment Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as "All" | TransactionType);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
            >
              <option value="All">All Types</option>
              <option value="UPI">UPI</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Digital Wallet">Digital Wallet</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] mb-1">
              Amount Range
            </label>
            <select
              value={amountFilter}
              onChange={(e) => {
                setAmountFilter(e.target.value as "All" | "low" | "mid" | "high");
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
            >
              <option value="All">Any Amount</option>
              <option value="low">Under ₹10,000</option>
              <option value="mid">₹10,000 – ₹50,000</option>
              <option value="high">Above ₹50,000</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] mb-1">
              Time Window
            </label>
            <select
              value={timeFilter}
              onChange={(e) => {
                setTimeFilter(e.target.value as "All" | "night" | "day" | "evening");
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
            >
              <option value="All">All Hours</option>
              <option value="night">Late Night (23–05)</option>
              <option value="day">Daytime (05–17)</option>
              <option value="evening">Evening (17–23)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] mb-1">
              Device Status
            </label>
            <select
              value={deviceFilter}
              onChange={(e) => {
                setDeviceFilter(e.target.value as "All" | "known" | "new");
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
            >
              <option value="All">All Devices</option>
              <option value="known">Known Device</option>
              <option value="new">New Device</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] mb-1">
              Sort Order
            </label>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "score_desc" | "score_asc" | "amount_desc" | "date_desc"
                )
              }
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
            >
              <option value="score_desc">Risk Score (High–Low)</option>
              <option value="score_asc">Risk Score (Low–High)</option>
              <option value="amount_desc">Amount (High–Low)</option>
              <option value="date_desc">Date (Newest)</option>
            </select>
          </div>
        </div>
      </section>

      {/* 5 Responsive Visualizations */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5">
          <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
            Risk Score Distribution
          </h3>
          <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mb-4">
            Score histogram across filtered records
          </p>
          <DistributionHistogram items={filtered} />
        </div>

        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5">
          <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
            Transaction Volume by Time
          </h3>
          <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mb-4">
            Day vs. late-night high-risk density
          </p>
          <VolumeByWindowChart items={filtered} />
        </div>

        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5">
          <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
            Payment Type Breakdown
          </h3>
          <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mb-4">
            Volume split across Low, Moderate &amp; High risk
          </p>
          <TypeDistributionChart items={filtered} />
        </div>

        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 md:col-span-1">
          <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
            Risk Category Comparison
          </h3>
          <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mb-5">
            Share of simulated risk tiers
          </p>
          <RiskComparisonChart items={filtered} />
        </div>

        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 md:col-span-1 xl:col-span-2">
          <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
            Risk Factor Frequency
          </h3>
          <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mb-4">
            How often each rule indicator appears in filtered data
          </p>
          <FactorFrequencyChart items={filtered} />
        </div>
      </section>

      {/* Interactive Table */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              Synthetic Transactions Explorer
            </h3>
            <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
              Click any row to inspect detected indicators and explanation
            </p>
          </div>
          <span className="text-xs font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
            Page {safePage} of {totalPages}
          </span>
        </div>

        {visibleRows.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-medium text-[#25352B] dark:text-[#F1EDE2]">
              No synthetic transactions match those filters
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[#315C43] dark:text-[#98C4A3] hover:underline"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E1DAC9] dark:border-[#2A3930] text-[#77776C] dark:text-[#A3AB9F]">
                    <th className="py-2.5 pr-3 font-medium">ID</th>
                    <th className="py-2.5 px-3 font-medium">Amount</th>
                    <th className="py-2.5 px-3 font-medium">Payment Type</th>
                    <th className="py-2.5 px-3 font-medium">Date &amp; Time</th>
                    <th className="py-2.5 px-3 font-medium">Location</th>
                    <th className="py-2.5 px-3 font-medium">Device</th>
                    <th className="py-2.5 px-3 font-medium text-right">Score</th>
                    <th className="py-2.5 pl-3 font-medium">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
                  {visibleRows.map((tx) => (
                    <tr
                      key={tx.id}
                      onClick={() => setSelectedTx(tx)}
                      className="cursor-pointer transition-colors hover:bg-[#F5F1E6] dark:hover:bg-[#212E26]"
                    >
                      <td className="py-3 pr-3 font-mono-tabular font-medium text-[#77776C] dark:text-[#A3AB9F]">
                        {tx.id}
                      </td>
                      <td className="py-3 px-3 font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                        ₹{tx.amountInr.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-3 text-[#25352B] dark:text-[#F1EDE2]">
                        {tx.type}
                      </td>
                      <td className="py-3 px-3 font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
                        {tx.date} · {tx.time}
                      </td>
                      <td className="py-3 px-3 text-[#77776C] dark:text-[#A3AB9F]">
                        {tx.location}
                        {tx.isNewLocation && " (New)"}
                      </td>
                      <td className="py-3 px-3 text-[#77776C] dark:text-[#A3AB9F]">
                        {tx.isNewDevice ? "New Device" : "Known"}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                        {tx.riskScore}
                      </td>
                      <td className="py-3 pl-3">
                        <RiskBadge category={tx.riskCategory} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#EEE9DC] dark:border-[#25322A]">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] text-xs font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] text-xs font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Inspection Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
                  Synthetic Record · {selectedTx.id}
                </p>
                <h3 className="text-lg font-semibold text-[#25352B] dark:text-[#F1EDE2] mt-0.5">
                  ₹{selectedTx.amountInr.toLocaleString("en-IN")} via {selectedTx.type}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                aria-label="Close transaction details"
                className="p-1.5 rounded-lg text-[#77776C] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-5 pb-4 border-b border-[#EEE9DC] dark:border-[#25322A]">
              <RiskScoreGauge
                score={selectedTx.riskScore}
                category={selectedTx.riskCategory}
                size={112}
              />
              <div className="space-y-1.5">
                <RiskBadge category={selectedTx.riskCategory} />
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                  {selectedTx.explanation}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#77776C] dark:text-[#A3AB9F]">Date &amp; Time</span>
                <p className="font-mono-tabular font-medium text-[#25352B] dark:text-[#F1EDE2] mt-0.5">
                  {selectedTx.date} · {selectedTx.time}
                </p>
              </div>
              <div>
                <span className="text-[#77776C] dark:text-[#A3AB9F]">Location</span>
                <p className="font-medium text-[#25352B] dark:text-[#F1EDE2] mt-0.5">
                  {selectedTx.location} ({selectedTx.isNewLocation ? "New" : "Familiar"})
                </p>
              </div>
              <div>
                <span className="text-[#77776C] dark:text-[#A3AB9F]">Device Status</span>
                <p className="font-medium text-[#25352B] dark:text-[#F1EDE2] mt-0.5">
                  {selectedTx.isNewDevice ? "New Device" : "Known Device"}
                </p>
              </div>
              <div>
                <span className="text-[#77776C] dark:text-[#A3AB9F]">10-Min Frequency</span>
                <p className="font-mono-tabular font-medium text-[#25352B] dark:text-[#F1EDE2] mt-0.5">
                  {selectedTx.recentTxCount10m} transaction(s)
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                Triggered Synthetic Indicators
              </h4>
              {selectedTx.riskFactors.length === 0 ? (
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                  None — all attributes fell within normal baseline thresholds.
                </p>
              ) : (
                <ul className="space-y-1 text-xs text-[#25352B] dark:text-[#F1EDE2]">
                  {selectedTx.riskFactors.map((rf, i) => (
                    <li key={i}>• {rf}</li>
                  ))}
                </ul>
              )}
            </div>

            <p className="flex items-start gap-1.5 text-[11px] text-[#77776C] dark:text-[#A3AB9F] pt-3 border-t border-[#EEE9DC] dark:border-[#25322A]">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>Educational simulation record generated for pattern exploration.</span>
            </p>
          </div>
        </div>
      )}

      {/* Synthetic Merchant Risk Insights */}
      <MerchantInsights merchants={merchants} />
    </div>
  );
}
