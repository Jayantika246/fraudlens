import { useState } from "react";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Eraser,
  Info,
  Loader2,
  MessageSquareWarning,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { SCAM_MESSAGE_PRESETS } from "../data/safetyContent";
import {
  RiskCategory,
  ScamMessageHistoryEntry,
  ScamScanResult,
} from "../types/fraudlens";
import { scanMessageWithAI } from "../utils/aiClient";
import { RiskScoreGauge } from "./Charts";
import { RiskBadge } from "./RiskBadge";

interface ScamMessageScannerProps {
  onSaveScan: (entry: ScamMessageHistoryEntry) => void;
  onNotify: (title: string, description: string, variant?: "success" | "warning" | "error" | "info") => void;
  initialEntry?: ScamMessageHistoryEntry | null;
}

export function ScamMessageScanner({
  onSaveScan,
  onNotify,
  initialEntry,
}: ScamMessageScannerProps) {
  const [message, setMessage] = useState(initialEntry?.fullMessage ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScamScanResult | null>(
    initialEntry?.scanResult ?? null
  );

  const handleScan = async () => {
    const trimmed = message.trim();
    if (!trimmed) {
      setError("Please paste an SMS, WhatsApp message, email, or payment request to analyze.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const scanResult = await scanMessageWithAI(trimmed);
      setResult(scanResult);

      const category: RiskCategory =
        scanResult.riskScore >= 60
          ? "High Risk"
          : scanResult.riskScore >= 30
          ? "Moderate Risk"
          : "Low Risk";

      const entry: ScamMessageHistoryEntry = {
        id: `scan-${Date.now()}`,
        entryType: "scam_message",
        createdAt: new Date().toISOString(),
        riskScore: scanResult.riskScore,
        riskCategory: category,
        summary: `${scanResult.possibleCategory}: ${scanResult.summary}`,
        messageExcerpt: trimmed.slice(0, 120) + (trimmed.length > 120 ? "..." : ""),
        fullMessage: trimmed,
        scanResult,
        isDemo: false,
      };
      onSaveScan(entry);
      onNotify(
        `Scan Complete (${scanResult.scamLikelihood} Likelihood)`,
        scanResult.possibleCategory,
        category === "High Risk" ? "warning" : "success"
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the AI scanner right now."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Input & Examples */}
      <div className="lg:col-span-5 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            Paste Suspicious Message
          </h2>
          <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
            SMS, WhatsApp, email, payment request, job offer, or investment pitch. Links are never opened.
          </p>
        </div>

        {/* Example buttons */}
        <div className="space-y-2">
          <span className="block text-xs font-medium text-[#77776C] dark:text-[#A3AB9F]">
            Load an example message:
          </span>
          <div className="flex flex-wrap gap-2">
            {SCAM_MESSAGE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setMessage(preset.text);
                  setError(null);
                }}
                className="px-3 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6] dark:bg-[#212E26] hover:bg-[#DDE8D5] dark:hover:bg-[#263B2E] text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] transition-colors whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="scam-textarea" className="sr-only">
            Suspicious message text
          </label>
          <textarea
            id="scam-textarea"
            rows={8}
            maxLength={4000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste the message text here to check for urgency tactics, impersonation signals, and suspicious payment requests..."
            className="w-full rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] p-3.5 text-sm text-[#25352B] dark:text-[#F1EDE2] placeholder:text-[#77776C] focus:outline-none focus:ring-2 focus:ring-[#315C43] leading-relaxed"
          />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#77776C] dark:text-[#A3AB9F]">
            <span>Only this message is sent to AI for analysis.</span>
            <span className="font-mono-tabular">{message.length}/4000</span>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-[#E2D29B] dark:border-[#4C4122] bg-[#F8E6A5]/50 dark:bg-[#2B2618] p-3.5 text-xs text-[#7A570F] dark:text-[#E7C968] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleScan}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-sm font-medium transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{loading ? "Scanning with AI..." : "Scan Message with AI"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage("");
              setResult(null);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] text-sm font-medium text-[#77776C] dark:text-[#A3AB9F] hover:text-[#25352B] dark:hover:text-[#F1EDE2] transition-colors whitespace-nowrap"
          >
            <Eraser className="w-4 h-4" />
            <span>Clear</span>
          </button>
        </div>

        <p className="flex items-start gap-2 text-[11px] text-[#77776C] dark:text-[#A3AB9F] pt-2 border-t border-[#EEE9DC] dark:border-[#25322A] leading-relaxed">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            AI analysis is an educational assessment, not a guarantee that a message is genuine
            or fraudulent.
          </span>
        </p>
      </div>

      {/* Right: Structured AI Results Card */}
      <div className="lg:col-span-7 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6">
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#315C43] dark:text-[#98C4A3] mx-auto" />
            <p className="text-sm font-medium text-[#25352B] dark:text-[#F1EDE2]">
              Evaluating language patterns and urgency signals...
            </p>
            <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
              Treating message content strictly as untrusted data.
            </p>
          </div>
        ) : !result ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F8E6A5] dark:bg-[#38301B] text-[#8E6512] dark:text-[#E7C968] mx-auto flex items-center justify-center">
              <MessageSquareWarning className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              No message scanned yet
            </h3>
            <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] max-w-md mx-auto leading-relaxed">
              Select an example preset or paste any suspicious SMS, email, or WhatsApp text
              to receive a structured breakdown of red flags and safe next steps.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header score & likelihood */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-5 border-b border-[#EEE9DC] dark:border-[#25322A]">
              <RiskScoreGauge score={result.riskScore} category={result.scamLikelihood} />
              <div className="flex-1 text-center sm:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <RiskBadge category={`${result.scamLikelihood} Likelihood`} />
                  <span className="text-xs font-medium text-[#77776C] dark:text-[#A3AB9F]">
                    {result.possibleCategory}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  {result.summary}
                </h3>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                  {result.explanation}
                </p>
              </div>
            </div>

            {/* Suspicious Phrases */}
            {result.suspiciousPhrases.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  Suspicious Phrases Noted
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.suspiciousPhrases.map((phrase, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-lg bg-[#F8E6A5]/70 dark:bg-[#38301B] text-[#5C410A] dark:text-[#F8E6A5] font-mono-tabular"
                    >
                      &ldquo;{phrase}&rdquo;
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Warning signs & Manipulation tactics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B0453A] dark:text-[#E28075]">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Warning Signs Detected
                </h4>
                <ul className="space-y-1.5 text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                  {result.warningSigns.length > 0 ? (
                    result.warningSigns.map((sign, idx) => <li key={idx}>• {sign}</li>)
                  ) : (
                    <li className="text-[#77776C]">No strong warning signs highlighted.</li>
                  )}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E6512] dark:text-[#E7C968]">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Urgency &amp; Manipulation Tactics
                </h4>
                <ul className="space-y-1.5 text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                  {result.manipulationTactics.length > 0 ? (
                    result.manipulationTactics.map((tac, idx) => <li key={idx}>• {tac}</li>)
                  ) : (
                    <li className="text-[#77776C]">No obvious manipulation tactics detected.</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Recommended Actions & What to Avoid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#EEE9DC] dark:border-[#25322A]">
              <div className="space-y-2">
                <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#315C43] dark:text-[#98C4A3]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Recommended Safe Actions
                </h4>
                <ul className="space-y-1.5 text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                  {result.recommendedActions.map((act, idx) => (
                    <li key={idx}>• {act}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B0453A] dark:text-[#E28075]">
                  <Ban className="w-3.5 h-3.5" />
                  What to Avoid Doing
                </h4>
                <ul className="space-y-1.5 text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                  {result.whatToAvoid.map((avoid, idx) => (
                    <li key={idx}>• {avoid}</li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="pt-3 border-t border-[#EEE9DC] dark:border-[#25322A] text-[11px] text-[#77776C] dark:text-[#A3AB9F]">
              Disclaimer: AI analysis is an educational assessment, not a guarantee that a
              message is genuine or fraudulent.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
