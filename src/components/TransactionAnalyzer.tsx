import { useState, FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  RiskWeights,
  TransactionAIExplanation,
  TransactionAnalysisResult,
  TransactionHistoryEntry,
  TransactionInput,
  TransactionType,
} from "../types/fraudlens";
import { evaluateTransactionRisk } from "../utils/riskEngine";
import { explainTransactionAI } from "../utils/aiClient";
import { RiskScoreGauge } from "./Charts";
import { RiskBadge } from "./RiskBadge";

interface TransactionAnalyzerProps {
  weights: RiskWeights;
  transactionHistory: TransactionHistoryEntry[];
  onSaveAnalysis: (entry: TransactionHistoryEntry) => void;
  onUpdateEntryAI: (id: string, aiExplanation: TransactionAIExplanation) => void;
  onNotify: (title: string, description: string, variant?: "success" | "warning" | "error" | "info") => void;
  initialSelected?: TransactionHistoryEntry | null;
}

const TX_TYPES: TransactionType[] = [
  "UPI",
  "Debit Card",
  "Credit Card",
  "Bank Transfer",
  "Digital Wallet",
];

const DEMO_SCENARIOS: TransactionInput[] = [
  {
    amountInr: 68500,
    type: "UPI",
    date: "2026-11-26",
    time: "01:40",
    location: "Jaipur",
    isNewLocation: true,
    isNewDevice: true,
    recentTxCount10m: 4,
    isUnusualAmount: true,
    description: "Late-night high-value UPI transfer from newly added phone",
  },
  {
    amountInr: 32000,
    type: "Credit Card",
    date: "2026-11-26",
    time: "22:15",
    location: "Mumbai",
    isNewLocation: true,
    isNewDevice: false,
    recentTxCount10m: 2,
    isUnusualAmount: false,
    description: "Travel hotel booking in another city",
  },
  {
    amountInr: 1450,
    type: "UPI",
    date: "2026-11-26",
    time: "13:10",
    location: "Bengaluru",
    isNewLocation: false,
    isNewDevice: false,
    recentTxCount10m: 1,
    isUnusualAmount: false,
    description: "Afternoon cafe & groceries",
  },
];

const EMPTY_FORM: TransactionInput = {
  amountInr: 0,
  type: "UPI",
  date: "2026-11-26",
  time: "14:30",
  location: "Mumbai",
  isNewLocation: false,
  isNewDevice: false,
  recentTxCount10m: 1,
  isUnusualAmount: false,
  description: "",
};

export function TransactionAnalyzer({
  weights,
  transactionHistory,
  onSaveAnalysis,
  onUpdateEntryAI,
  onNotify,
  initialSelected,
}: TransactionAnalyzerProps) {
  const [form, setForm] = useState<TransactionInput>(
    initialSelected ? initialSelected.input : DEMO_SCENARIOS[0]
  );
  const [demoCursor, setDemoCursor] = useState(1);
  const [formError, setFormError] = useState<string | null>(null);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(
    initialSelected?.id ?? null
  );
  const [result, setResult] = useState<TransactionAnalysisResult | null>(
    initialSelected?.result ?? null
  );
  const [analyzedInput, setAnalyzedInput] = useState<TransactionInput | null>(
    initialSelected?.input ?? null
  );
  const [aiExplanation, setAiExplanation] = useState<TransactionAIExplanation | null>(
    initialSelected?.aiExplanation ?? null
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAnalyze = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setAiError(null);

    if (!Number.isFinite(form.amountInr) || form.amountInr <= 0) {
      setFormError("Please enter a valid transaction amount greater than ₹0.");
      return;
    }
    if (!form.location.trim()) {
      setFormError("Please enter a transaction city or location.");
      return;
    }

    const evaluation = evaluateTransactionRisk(form, weights);
    const id = `tx-${Date.now()}`;
    const entry: TransactionHistoryEntry = {
      id,
      entryType: "transaction",
      createdAt: new Date().toISOString(),
      riskScore: evaluation.score,
      riskCategory: evaluation.category,
      summary: evaluation.summary,
      input: { ...form, location: form.location.trim() },
      result: evaluation,
      isDemo: false,
    };

    setResult(evaluation);
    setAnalyzedInput(entry.input);
    setActiveRecordId(id);
    setAiExplanation(null);
    onSaveAnalysis(entry);
    onNotify(
      `Transaction Scored: ${evaluation.score}/100`,
      `${evaluation.category} · ${entry.input.type} ₹${entry.input.amountInr.toLocaleString("en-IN")}`,
      evaluation.category === "High Risk"
        ? "warning"
        : evaluation.category === "Moderate Risk"
        ? "info"
        : "success"
    );
  };

  const handleTryDemo = () => {
    const sample = DEMO_SCENARIOS[demoCursor % DEMO_SCENARIOS.length];
    setForm(sample);
    setDemoCursor((c) => c + 1);
    setFormError(null);
    onNotify("Demo transaction loaded", "Click Analyze Transaction to score this scenario.", "info");
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setResult(null);
    setAnalyzedInput(null);
    setActiveRecordId(null);
    setAiExplanation(null);
    setFormError(null);
    setAiError(null);
  };

  const handleExplainWithAI = async () => {
    if (!result || !analyzedInput) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await explainTransactionAI(analyzedInput, result);
      setAiExplanation(response);
      if (activeRecordId) {
        onUpdateEntryAI(activeRecordId, response);
      }
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "AI explanation is currently unavailable."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleSelectHistory = (entry: TransactionHistoryEntry) => {
    setForm(entry.input);
    setAnalyzedInput(entry.input);
    setResult(entry.result);
    setActiveRecordId(entry.id);
    setAiExplanation(entry.aiExplanation ?? null);
    setAiError(null);
    setFormError(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-6 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                Transaction Details
              </h2>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
                Evaluated locally using transparent illustrative risk weights
              </p>
            </div>
            <button
              type="button"
              onClick={handleTryDemo}
              className="px-3 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6] dark:bg-[#212E26] hover:bg-[#EAE4D4] dark:hover:bg-[#2A3930] text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] transition-colors whitespace-nowrap"
            >
              Try Demo Transaction
            </button>
          </div>

          {formError && (
            <div className="rounded-xl border border-[#E2B5B0] dark:border-[#633631] bg-[#FAE9E6] dark:bg-[#3A211F] px-3.5 py-2.5 text-xs text-[#B0453A] dark:text-[#E28075] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tx-amount"
                className="block text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] mb-1.5"
              >
                Amount (INR)
              </label>
              <input
                id="tx-amount"
                type="number"
                min={1}
                step="any"
                value={form.amountInr || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, amountInr: Number(e.target.value) }))
                }
                placeholder="e.g. 25000"
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
              />
            </div>

            <div>
              <label
                htmlFor="tx-type"
                className="block text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] mb-1.5"
              >
                Transaction Type
              </label>
              <select
                id="tx-type"
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, type: e.target.value as TransactionType }))
                }
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
              >
                {TX_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] mb-1.5"
              >
                Transaction Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
              />
            </div>

            <div>
              <label
                htmlFor="tx-time"
                className="block text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] mb-1.5"
              >
                Transaction Time
              </label>
              <input
                id="tx-time"
                type="time"
                value={form.time}
                onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
              />
            </div>

            <div>
              <label
                htmlFor="tx-location"
                className="block text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] mb-1.5"
              >
                Transaction Location
              </label>
              <input
                id="tx-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="City or region"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
              />
            </div>

            <div>
              <label
                htmlFor="tx-velocity"
                className="block text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] mb-1.5"
              >
                Transactions in Last 10 Mins
              </label>
              <input
                id="tx-velocity"
                type="number"
                min={0}
                max={50}
                value={form.recentTxCount10m}
                onChange={(e) =>
                  setForm((f) => ({ ...f, recentTxCount10m: Number(e.target.value) }))
                }
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
              />
            </div>
          </div>

          {/* Yes/No Segmented Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: "New Location?",
                value: form.isNewLocation,
                onChange: (val: boolean) => setForm((f) => ({ ...f, isNewLocation: val })),
              },
              {
                label: "New Device?",
                value: form.isNewDevice,
                onChange: (val: boolean) => setForm((f) => ({ ...f, isNewDevice: val })),
              },
              {
                label: "Unusual Amount?",
                value: form.isUnusualAmount,
                onChange: (val: boolean) => setForm((f) => ({ ...f, isUnusualAmount: val })),
              },
            ].map((toggle) => (
              <div key={toggle.label} className="space-y-1.5">
                <span className="block text-xs font-medium text-[#25352B] dark:text-[#F1EDE2]">
                  {toggle.label}
                </span>
                <div className="grid grid-cols-2 p-1 rounded-xl bg-[#EEE9DC] dark:bg-[#212E26]">
                  <button
                    type="button"
                    onClick={() => toggle.onChange(false)}
                    className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      !toggle.value
                        ? "bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] shadow-sm"
                        : "text-[#77776C] dark:text-[#A3AB9F]"
                    }`}
                  >
                    No
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle.onChange(true)}
                    className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      toggle.value
                        ? "bg-[#315C43] text-[#FFFCF6] shadow-sm"
                        : "text-[#77776C] dark:text-[#A3AB9F]"
                    }`}
                  >
                    Yes
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div>
            <label
              htmlFor="tx-desc"
              className="block text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] mb-1.5"
            >
              Optional Transaction Note
            </label>
            <input
              id="tx-desc"
              type="text"
              maxLength={160}
              value={form.description ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="e.g., Marketplace advance payment or utility bill"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-sm font-medium transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Analyze Transaction</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] text-sm font-medium text-[#77776C] dark:text-[#A3AB9F] hover:text-[#25352B] dark:hover:text-[#F1EDE2] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </form>

        {/* Right: Results Panel */}
        <div className="lg:col-span-6 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-5">
          {!result || !analyzedInput ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#98C4A3] mx-auto flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                Ready to evaluate transaction patterns
              </h3>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] max-w-sm mx-auto leading-relaxed">
                Enter details on the left or click &ldquo;Try Demo Transaction&rdquo; and run
                an analysis to inspect score weights and risk factors.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row items-center gap-6 pb-5 border-b border-[#EEE9DC] dark:border-[#25322A]">
                <RiskScoreGauge score={result.score} category={result.category} />
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="flex items-center justify-center sm:justify-start gap-2.5">
                    <RiskBadge category={result.category} />
                    <span className="text-xs font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
                      {analyzedInput.type} · ₹{analyzedInput.amountInr.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                    {result.suggestedNextStep}
                  </h3>
                  <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                    {result.plainExplanation}
                  </p>
                </div>
              </div>

              {/* Factor breakdown */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  Evaluated Rule Factors
                </h4>
                <div className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
                  {result.factors.map((factor) => (
                    <div key={factor.id} className="py-2.5 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2 min-w-0">
                        {factor.triggered ? (
                          <AlertCircle className="w-4 h-4 text-[#9E7319] dark:text-[#E7C968] shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#25352B] dark:text-[#F1EDE2]">
                            {factor.label}
                          </p>
                          <p className="text-[11px] text-[#77776C] dark:text-[#A3AB9F] mt-0.5 leading-relaxed">
                            {factor.explanation}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono-tabular font-semibold shrink-0 ${
                          factor.points > 0
                            ? "text-[#B0453A] dark:text-[#E28075]"
                            : "text-[#77776C] dark:text-[#A3AB9F]"
                        }`}
                      >
                        +{factor.points}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Optional AI explanation */}
              <div className="pt-3 border-t border-[#EEE9DC] dark:border-[#25322A] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                    Want plain-language context on these indicators?
                  </span>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleExplainWithAI}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8E6A5] dark:bg-[#38301B] hover:bg-[#E7C968]/80 text-[#5C410A] dark:text-[#F8E6A5] text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    {aiLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{aiLoading ? "Generating..." : "Explain with AI"}</span>
                  </button>
                </div>

                {aiError && (
                  <div className="rounded-xl border border-[#E2D29B] dark:border-[#4C4122] bg-[#F8E6A5]/45 dark:bg-[#2B2618] p-3 text-xs text-[#7A570F] dark:text-[#E7C968]">
                    {aiError}
                  </div>
                )}

                {aiExplanation && (
                  <div className="rounded-xl border border-[#DCE5D5] dark:border-[#2E4235] bg-[#DDE8D5]/35 dark:bg-[#223529]/50 p-4 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#315C43] dark:text-[#98C4A3]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Pattern Context</span>
                    </div>
                    <p className="text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                      {aiExplanation.explanation}
                    </p>
                    {aiExplanation.verificationChecklist.length > 0 && (
                      <ul className="space-y-1 text-xs text-[#58635B] dark:text-[#C4CDC0]">
                        {aiExplanation.verificationChecklist.map((step, idx) => (
                          <li key={idx}>• {step}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <p className="flex items-start gap-1.5 text-[11px] text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Educational simulation only: these illustrative rules are not statistically
                    validated and do not represent live bank fraud-detection models.
                  </span>
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              Recent Transaction Analyses
            </h3>
            <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
              Click any record to reload its complete risk factor breakdown
            </p>
          </div>
          <span className="text-xs font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
            {transactionHistory.length} saved
          </span>
        </div>

        {transactionHistory.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#77776C] dark:text-[#A3AB9F]">
            No transaction analyses yet. Submit the form above to record your first check.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E1DAC9] dark:border-[#2A3930] text-[#77776C] dark:text-[#A3AB9F]">
                  <th className="py-2.5 pr-4 font-medium">Amount</th>
                  <th className="py-2.5 px-3 font-medium">Method</th>
                  <th className="py-2.5 px-3 font-medium">Date &amp; Time</th>
                  <th className="py-2.5 px-3 font-medium">Location</th>
                  <th className="py-2.5 px-3 font-medium text-right">Score</th>
                  <th className="py-2.5 pl-3 font-medium">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
                {transactionHistory.slice(0, 10).map((entry) => (
                  <tr
                    key={entry.id}
                    onClick={() => handleSelectHistory(entry)}
                    className={`cursor-pointer transition-colors hover:bg-[#F5F1E6] dark:hover:bg-[#212E26] ${
                      activeRecordId === entry.id ? "bg-[#DDE8D5]/35 dark:bg-[#223529]/50" : ""
                    }`}
                  >
                    <td className="py-3 pr-4 font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                      ₹{entry.input.amountInr.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-3 text-[#25352B] dark:text-[#F1EDE2]">
                      {entry.input.type}
                      {entry.isDemo && (
                        <span className="ml-1.5 text-[10px] text-[#77776C]">(Demo)</span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
                      {entry.input.date} · {entry.input.time}
                    </td>
                    <td className="py-3 px-3 text-[#77776C] dark:text-[#A3AB9F]">
                      {entry.input.location}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                      {entry.riskScore}
                    </td>
                    <td className="py-3 pl-3">
                      <RiskBadge category={entry.riskCategory} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
