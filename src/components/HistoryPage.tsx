import { useMemo, useState } from "react";
import { Search, Trash2, X } from "lucide-react";
import {
  AuditLogEntry,
  HistoryEntry,
  HistoryEntryType,
  RiskCategory,
} from "../types/fraudlens";
import { AuditHistory } from "./AuditHistory";
import { RiskScoreGauge } from "./Charts";
import { RiskBadge } from "./RiskBadge";

interface HistoryPageProps {
  entries: HistoryEntry[];
  auditLog: AuditLogEntry[];
  externalSearch: string;
  onDeleteEntry: (id: string) => void;
  onRequestClearAll: () => void;
  selectedEntry: HistoryEntry | null;
  onSelectEntry: (entry: HistoryEntry | null) => void;
}

export function HistoryPage({
  entries,
  auditLog,
  externalSearch,
  onDeleteEntry,
  onRequestClearAll,
  selectedEntry,
  onSelectEntry,
}: HistoryPageProps) {
  const [activeTab, setActiveTab] = useState<"history" | "audit">("history");
  const [localSearch, setLocalSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | HistoryEntryType>("All");
  const [riskFilter, setRiskFilter] = useState<"All" | RiskCategory>("All");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "score_desc">("newest");

  const query = (localSearch || externalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return entries
      .filter((entry) => {
        if (typeFilter !== "All" && entry.entryType !== typeFilter) return false;
        if (riskFilter !== "All" && entry.riskCategory !== riskFilter) return false;
        if (query) {
          const text = `${entry.summary} ${entry.riskCategory} ${entry.entryType}`.toLowerCase();
          if (!text.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === "score_desc") return b.riskScore - a.riskScore;
        const ta = new Date(a.createdAt).getTime();
        const tb = new Date(b.createdAt).getTime();
        return sortOrder === "newest" ? tb - ta : ta - tb;
      });
  }, [entries, typeFilter, riskFilter, query, sortOrder]);

  const formatTypeLabel = (type: HistoryEntryType) => {
    if (type === "transaction") return "Transaction Analysis";
    if (type === "scam_message") return "Scam Message Scan";
    if (type === "dispute") return "Dispute Analysis";
    return "AI Fraud Detective";
  };

  return (
    <div className="space-y-6">
      {/* Segmented Switcher: Analysis History vs Application Audit Trail */}
      <div className="inline-flex items-center p-1 rounded-xl bg-[#EEE9DC] dark:bg-[#212E26]">
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
            activeTab === "history"
              ? "bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] shadow-sm"
              : "text-[#77776C] dark:text-[#A3AB9F] hover:text-[#25352B] dark:hover:text-[#F1EDE2]"
          }`}
        >
          Analysis History ({entries.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("audit")}
          className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
            activeTab === "audit"
              ? "bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] shadow-sm"
              : "text-[#77776C] dark:text-[#A3AB9F] hover:text-[#25352B] dark:hover:text-[#F1EDE2]"
          }`}
        >
          Audit History ({auditLog.length})
        </button>
      </div>

      {activeTab === "audit" ? (
        <AuditHistory entries={auditLog} />
      ) : (
        <>
          {/* Toolbar */}
          <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  Saved Analysis Records
                </h2>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                  Stored locally in your browser via LocalStorage ({entries.length} total)
                </p>
              </div>
              {entries.length > 0 && (
                <button
                  type="button"
                  onClick={onRequestClearAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2B5B0] dark:border-[#633631] text-xs font-medium text-[#B0453A] dark:text-[#E28075] hover:bg-[#FAE9E6] dark:hover:bg-[#3A211F] transition-colors whitespace-nowrap self-start sm:self-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear History</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#77776C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search summaries..."
                  aria-label="Search analysis history"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as "All" | HistoryEntryType)}
                aria-label="Filter by analysis type"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
              >
                <option value="All">All Analysis Types</option>
                <option value="transaction">Transaction Analyses</option>
                <option value="scam_message">Scam Message Scans</option>
                <option value="dispute">Dispute Analyses</option>
                <option value="detective">AI Detective Sessions</option>
              </select>

              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value as "All" | RiskCategory)}
                aria-label="Filter by risk category"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
              >
                <option value="All">All Risk Categories</option>
                <option value="Low Risk">Low Risk</option>
                <option value="Moderate Risk">Moderate Risk</option>
                <option value="High Risk">High Risk</option>
              </select>

              <select
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as "newest" | "oldest" | "score_desc")
                }
                aria-label="Sort history"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
              >
                <option value="newest">Date (Newest First)</option>
                <option value="oldest">Date (Oldest First)</option>
                <option value="score_desc">Risk Score (High–Low)</option>
              </select>
            </div>
          </section>

          {/* History List */}
          <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] overflow-hidden">
            {filtered.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="text-sm font-medium text-[#25352B] dark:text-[#F1EDE2]">
                  No matching analysis records
                </p>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                  Run a Transaction Analysis, Scam Message Scan, Dispute Check, or AI Detective review to save records here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
                {filtered.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F1E6]/60 dark:hover:bg-[#212E26]/60 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectEntry(entry)}
                      className="flex-1 text-left min-w-0 space-y-1"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#77776C] dark:text-[#A3AB9F]">
                        <span className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                          {formatTypeLabel(entry.entryType)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {new Date(entry.createdAt).toLocaleString([], {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {entry.isDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Demo Sample</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-[#58635B] dark:text-[#C4CDC0] line-clamp-2">
                        {entry.summary}
                      </p>
                    </button>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                        {entry.riskScore}/100
                      </span>
                      <RiskBadge category={entry.riskCategory} />
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Delete history entry"
                        className="p-1.5 rounded-lg text-[#77776C] hover:text-[#C2594E] hover:bg-[#FAE9E6] dark:hover:bg-[#3A211F] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Full Analysis Inspection Modal */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                  {formatTypeLabel(selectedEntry.entryType)} ·{" "}
                  {new Date(selectedEntry.createdAt).toLocaleString()}
                </p>
                <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2] mt-1">
                  Full Analysis Record
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectEntry(null)}
                aria-label="Close analysis modal"
                className="p-1.5 rounded-lg text-[#77776C] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-5 pb-4 border-b border-[#EEE9DC] dark:border-[#25322A]">
              <RiskScoreGauge
                score={selectedEntry.riskScore}
                category={selectedEntry.riskCategory}
                size={110}
              />
              <div className="space-y-2">
                <RiskBadge category={selectedEntry.riskCategory} />
                <p className="text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                  {selectedEntry.summary}
                </p>
              </div>
            </div>

            {selectedEntry.entryType === "transaction" && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <p>
                    <span className="text-[#77776C]">Amount:</span>{" "}
                    <strong className="font-mono-tabular">
                      ₹{selectedEntry.input.amountInr.toLocaleString("en-IN")}
                    </strong>
                  </p>
                  <p>
                    <span className="text-[#77776C]">Method:</span>{" "}
                    <strong>{selectedEntry.input.type}</strong>
                  </p>
                  <p>
                    <span className="text-[#77776C]">Location:</span>{" "}
                    <strong>{selectedEntry.input.location}</strong>
                  </p>
                  <p>
                    <span className="text-[#77776C]">Time:</span>{" "}
                    <strong className="font-mono-tabular">
                      {selectedEntry.input.date} · {selectedEntry.input.time}
                    </strong>
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Next Step</p>
                  <p className="text-[#77776C] dark:text-[#A3AB9F]">
                    {selectedEntry.result.suggestedNextStep}
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Triggered Factors</p>
                  <ul className="space-y-1 text-[#58635B] dark:text-[#C4CDC0]">
                    {selectedEntry.result.triggeredFactors.length === 0 ? (
                      <li>No risk factors triggered.</li>
                    ) : (
                      selectedEntry.result.triggeredFactors.map((f) => (
                        <li key={f.id}>
                          • {f.label} (+{f.points})
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>
            )}

            {selectedEntry.entryType === "scam_message" && (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-[#F5F1E6] dark:bg-[#212E26] p-3">
                  <p className="font-semibold mb-1">Submitted Message</p>
                  <p className="text-[#58635B] dark:text-[#C4CDC0] whitespace-pre-wrap">
                    {selectedEntry.fullMessage}
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Explanation</p>
                  <p className="text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                    {selectedEntry.scanResult.explanation}
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Recommended Actions</p>
                  <ul className="space-y-1 text-[#58635B] dark:text-[#C4CDC0]">
                    {selectedEntry.scanResult.recommendedActions.map((a, idx) => (
                      <li key={idx}>• {a}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {selectedEntry.entryType === "dispute" && (
              <div className="space-y-2 text-xs">
                <p>
                  <span className="text-[#77776C]">Dispute ID:</span>{" "}
                  <strong className="font-mono-tabular">{selectedEntry.disputeId}</strong>
                </p>
                <p>
                  <span className="text-[#77776C]">Reason:</span>{" "}
                  <strong>{selectedEntry.reason}</strong>
                </p>
                <p>
                  <span className="text-[#77776C]">Amount:</span>{" "}
                  <strong className="font-mono-tabular">
                    ₹{selectedEntry.amountInr.toLocaleString("en-IN")}
                  </strong>
                </p>
                <p>
                  <span className="text-[#77776C]">Evidence Completeness:</span>{" "}
                  <strong className="font-mono-tabular">{selectedEntry.completenessPct}%</strong>
                </p>
              </div>
            )}

            {selectedEntry.entryType === "detective" && (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-[#F5F1E6] dark:bg-[#212E26] p-3">
                  <p className="font-semibold mb-1">Situation Described</p>
                  <p className="text-[#58635B] dark:text-[#C4CDC0]">{selectedEntry.userPrompt}</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">AI Detective Response</p>
                  <p className="text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                    {selectedEntry.replyText}
                  </p>
                </div>
                {selectedEntry.analysis && (
                  <div>
                    <p className="font-semibold mb-1">Immediate Safety Steps</p>
                    <ul className="space-y-1 text-[#58635B] dark:text-[#C4CDC0]">
                      {selectedEntry.analysis.immediateSteps.map((s, idx) => (
                        <li key={idx}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
