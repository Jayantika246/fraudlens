import { CheckCircle2, Info, Moon, RefreshCw, RotateCcw, Server, Shield, Sun, Trash2 } from "lucide-react";
import { AppSettings } from "../types/fraudlens";
import { DEFAULT_RISK_WEIGHTS } from "../utils/riskEngine";

interface SettingsPageProps {
  settings: AppSettings;
  aiConfigured: boolean | null;
  onUpdateSettings: (next: AppSettings) => void;
  onRequestResetDemo: () => void;
  onRequestClearHistory: () => void;
  onRefreshHealth: () => void;
}

export function SettingsPage({
  settings,
  aiConfigured,
  onUpdateSettings,
  onRequestResetDemo,
  onRequestClearHistory,
  onRefreshHealth,
}: SettingsPageProps) {
  const toggleTheme = (theme: "light" | "dark") => {
    onUpdateSettings({ ...settings, theme });
  };

  const updateWeight = (key: keyof typeof DEFAULT_RISK_WEIGHTS, value: number) => {
    onUpdateSettings({
      ...settings,
      riskWeights: {
        ...settings.riskWeights,
        [key]: Math.max(0, value),
      },
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Appearance */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            Appearance &amp; Theme
          </h2>
          <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
            Choose between FraudLens Calm Cream Light mode or Deep Forest Dark mode.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => toggleTheme("light")}
            className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
              settings.theme === "light"
                ? "border-[#315C43] bg-[#DDE8D5]/55 text-[#234735]"
                : "border-[#E1DAC9] dark:border-[#2A3930] hover:bg-[#F5F1E6] dark:hover:bg-[#212E26]"
            }`}
          >
            <Sun className="w-4 h-4 shrink-0" />
            <div>
              <p className="text-xs font-semibold">Light Mode</p>
              <p className="text-[11px] opacity-80">Warm beige &amp; sage</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleTheme("dark")}
            className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
              settings.theme === "dark"
                ? "border-[#4E8A66] bg-[#223529] text-[#E5F2E8]"
                : "border-[#E1DAC9] dark:border-[#2A3930] hover:bg-[#F5F1E6] dark:hover:bg-[#212E26]"
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" />
            <div>
              <p className="text-xs font-semibold">Dark Mode</p>
              <p className="text-[11px] opacity-80">Muted forest slate</p>
            </div>
          </button>
        </div>
      </section>

      {/* Rule-Engine Configurable Weights */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              Illustrative Rule Scoring Weights
            </h2>
            <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
              Customize how the local Transaction Analyzer weights each educational indicator.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, riskWeights: { ...DEFAULT_RISK_WEIGHTS } })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {[
            { key: "highAmountThresholdInr" as const, label: "Elevated Amount Threshold (₹)" },
            { key: "veryHighAmountThresholdInr" as const, label: "Very High Amount Threshold (₹)" },
            { key: "newDeviceWeight" as const, label: "New Device Weight (pts)" },
            { key: "newLocationWeight" as const, label: "New Location Weight (pts)" },
            { key: "unusualHourWeight" as const, label: "Late-Night Weight (pts)" },
            { key: "unusualBehaviorWeight" as const, label: "Unusual Amount Weight (pts)" },
          ].map((field) => (
            <div key={field.key}>
              <label className="block font-medium text-[#25352B] dark:text-[#F1EDE2] mb-1">
                {field.label}
              </label>
              <input
                type="number"
                min={0}
                value={settings.riskWeights[field.key]}
                onChange={(e) => updateWeight(field.key, Number(e.target.value))}
                className="w-full px-3 py-2 font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* AI Configuration Status */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Server className="w-5 h-5 text-[#315C43] dark:text-[#98C4A3]" />
            <div>
              <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                AI Integration Status
              </h2>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                Server-side Gemini API proxy status
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefreshHealth}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] text-xs font-medium hover:bg-[#EEE9DC] dark:hover:bg-[#212E26]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Check Status</span>
          </button>
        </div>

        <div className="rounded-xl bg-[#F5F1E6] dark:bg-[#212E26] p-4 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            <CheckCircle2
              className={`w-4 h-4 ${
                aiConfigured ? "text-[#315C43] dark:text-[#98C4A3]" : "text-[#9E7319] dark:text-[#E7C968]"
              }`}
            />
            <span>
              {aiConfigured === true
                ? "Gemini AI server endpoint is configured and ready."
                : aiConfigured === false
                ? "Gemini AI key is not configured on the server."
                : "Checking server configuration..."}
            </span>
          </div>
          <p className="text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
            For security, API keys are never entered or stored in browser UI or client code.
            Configure <code className="font-mono-tabular">GEMINI_API_KEY</code> in your host
            environment secrets (such as AI Studio Secrets, Vercel Environment Variables, or a
            local <code className="font-mono-tabular">.env</code> file) and restart the server.
          </p>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            Demo Data &amp; LocalStorage Controls
          </h2>
          <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
            Restore initial sample records or clear all locally stored analyses.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRequestResetDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6] dark:bg-[#212E26] hover:bg-[#EAE4D4] dark:hover:bg-[#2A3930] text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>

          <button
            type="button"
            onClick={onRequestClearHistory}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2B5B0] dark:border-[#633631] text-xs font-medium text-[#B0453A] dark:text-[#E28075] hover:bg-[#FAE9E6] dark:hover:bg-[#3A211F] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Analysis History</span>
          </button>
        </div>
      </section>

      {/* About & Disclaimer */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-[#315C43] dark:text-[#98C4A3]" />
          <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            About FraudLens &amp; Disclaimer
          </h2>
        </div>
        <p className="text-xs text-[#58635B] dark:text-[#C4CDC0] leading-relaxed">
          FraudLens is an educational financial safety and fraud-awareness application designed
          to help users understand transaction risk indicators, practice spotting social-engineering
          messages, and learn protective financial habits.
        </p>
        <p className="flex items-start gap-2 text-xs text-[#77776C] dark:text-[#A3AB9F] leading-relaxed pt-2 border-t border-[#EEE9DC] dark:border-[#25322A]">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Disclaimer: FraudLens does not connect to live banking networks, does not monitor real
            accounts, and does not provide certified legal, banking, or fraud-investigation rulings.
            All rule weights and dataset patterns are illustrative educational simulations.
          </span>
        </p>
      </section>
    </div>
  );
}
