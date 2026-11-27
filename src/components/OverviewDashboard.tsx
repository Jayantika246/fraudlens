import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  FlaskConical,
  Lightbulb,
  MessageSquareWarning,
  RefreshCw,
  Scale,
  Shield,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  DisputeRecord,
  HistoryEntry,
  NavPage,
  SyntheticTransaction,
} from "../types/fraudlens";
import { SECURITY_INSIGHTS } from "../data/safetyContent";
import { evaluateDisputeCompleteness } from "../utils/disputeEngine";
import { ActivityBucket, ActivityStackedChart } from "./Charts";
import { RiskBadge } from "./RiskBadge";
import { StatCard } from "./StatCard";

interface OverviewDashboardProps {
  history: HistoryEntry[];
  disputes: DisputeRecord[];
  syntheticData: SyntheticTransaction[];
  aiConfigured: boolean | null;
  onNavigate: (page: NavPage) => void;
  onInspectHistory: (entry: HistoryEntry) => void;
}

export function OverviewDashboard({
  history,
  disputes,
  syntheticData,
  aiConfigured,
  onNavigate,
  onInspectHistory,
}: OverviewDashboardProps) {
  const [timeframe, setTimeframe] = useState<"weekly" | "monthly">("weekly");
  const [tipIndex, setTipIndex] = useState(0);

  const stats = useMemo(() => {
    const txAnalyses = history.filter((h) => h.entryType === "transaction");
    const scamAnalyses = history.filter((h) => h.entryType === "scam_message");
    const highRiskCount = history.filter((h) => h.riskCategory === "High Risk").length;
    const demoHistoryCount = history.filter((h) => h.isDemo).length;
    const userHistoryCount = history.length - demoHistoryCount;

    const demoDisputes = disputes.filter((d) => d.isDemo).length;
    const userDisputes = disputes.length - demoDisputes;

    const disputeStatusCounts = {
      open: disputes.filter((d) => d.status === "Open").length,
      reviewed: disputes.filter((d) => d.status === "Reviewed").length,
      draftPrepared: disputes.filter((d) => d.status === "Draft Prepared").length,
      evidenceComplete: disputes.filter(
        (d) => evaluateDisputeCompleteness(d.evidenceChecklist).completenessPct >= 80
      ).length,
      evidenceMissing: disputes.filter(
        (d) => evaluateDisputeCompleteness(d.evidenceChecklist).completenessPct < 80
      ).length,
    };

    return {
      txCount: txAnalyses.length,
      highRiskCount,
      scamCount: scamAnalyses.length,
      disputesCount: disputes.length,
      demoHistoryCount,
      userHistoryCount,
      demoDisputes,
      userDisputes,
      disputeStatusCounts,
    };
  }, [history, disputes]);

  const chartData: ActivityBucket[] = useMemo(() => {
    if (timeframe === "weekly") {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const buckets: ActivityBucket[] = days.map((label) => ({
        label,
        low: 0,
        moderate: 0,
        high: 0,
      }));

      syntheticData.slice(0, 70).forEach((tx, idx) => {
        const b = buckets[idx % 7];
        if (tx.riskCategory === "Low Risk") b.low++;
        else if (tx.riskCategory === "Moderate Risk") b.moderate++;
        else b.high++;
      });

      history.forEach((h) => {
        const d = new Date(h.createdAt);
        const dayIdx = Number.isNaN(d.getTime()) ? 0 : (d.getDay() + 6) % 7;
        const b = buckets[dayIdx];
        if (h.riskCategory === "Low Risk") b.low++;
        else if (h.riskCategory === "Moderate Risk") b.moderate++;
        else b.high++;
      });

      return buckets;
    }

    const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
    const buckets: ActivityBucket[] = weeks.map((label) => ({
      label,
      low: 0,
      moderate: 0,
      high: 0,
    }));

    syntheticData.forEach((tx, idx) => {
      const b = buckets[Math.min(3, Math.floor((idx / Math.max(1, syntheticData.length)) * 4))];
      if (tx.riskCategory === "Low Risk") b.low++;
      else if (tx.riskCategory === "Moderate Risk") b.moderate++;
      else b.high++;
    });

    history.forEach((h) => {
      const b = buckets[3];
      if (h.riskCategory === "Low Risk") b.low++;
      else if (h.riskCategory === "Moderate Risk") b.moderate++;
      else b.high++;
    });

    return buckets;
  }, [timeframe, syntheticData, history]);

  const currentTip = SECURITY_INSIGHTS[tipIndex % SECURITY_INSIGHTS.length];
  const recentEntries = history.slice(0, 5);
  const maxDisputeBar = Math.max(1, stats.disputesCount);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Main Left / Center Column */}
      <div className="xl:col-span-8 space-y-6">
        {/* Hero Section */}
        <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#315C43] dark:text-[#98C4A3]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI-Powered Risk &amp; Dispute Intelligence (Educational Demo)</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#25352B] dark:text-[#F1EDE2] leading-tight">
                Your financial safety, at a glance.
              </h2>

              <p className="text-sm sm:text-base text-[#77776C] dark:text-[#A3AB9F] leading-relaxed max-w-xl">
                Understand risks. Detect suspicious patterns. Stay one step ahead.
                Score transaction signals, scan suspicious messages with AI, and organize
                merchant dispute evidence cleanly.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate("analyzer")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Analyze Transaction</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("scanner")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6] dark:bg-[#212E26] hover:bg-[#EAE4D4] dark:hover:bg-[#2A3930] text-[#25352B] dark:text-[#F1EDE2] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <MessageSquareWarning className="w-4 h-4 text-[#9E7319] dark:text-[#E7C968]" />
                  <span>Scan a Message</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("dispute")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#DDE8D5]/55 dark:bg-[#223529] hover:bg-[#DDE8D5] dark:hover:bg-[#2B4334] text-[#234735] dark:text-[#E5F2E8] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <Scale className="w-4 h-4" />
                  <span>Open Dispute Desk</span>
                </button>
              </div>
            </div>

            <div className="md:col-span-5 flex justify-center">
              <div className="w-full max-w-[260px] aspect-[4/3] rounded-2xl overflow-hidden border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6] dark:bg-[#212E26] flex items-center justify-center relative">
                <img
                  src="/src/assets/images/hero_shield_lens_1795713421658.jpg"
                  alt="FraudLens shield and magnifying lens security illustration"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.35] object-[50%_24%]"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4 Summary Statistics */}
        <section aria-label="Summary statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Transactions Analyzed"
            value={stats.txCount}
            detail={
              stats.userHistoryCount > 0
                ? `${stats.userHistoryCount} user · ${stats.demoHistoryCount} sample`
                : "Demo baseline active"
            }
            icon={Activity}
            tone="sage"
          />
          <StatCard
            label="High-Risk Patterns Detected"
            value={stats.highRiskCount}
            detail="Score 60+ across records"
            icon={AlertTriangle}
            tone="coral"
          />
          <StatCard
            label="Scam Messages Analyzed"
            value={stats.scamCount}
            detail="AI message assessments"
            icon={MessageSquareWarning}
            tone="yellow"
          />
          <StatCard
            label="Disputes Analyzed"
            value={stats.disputesCount}
            detail={
              stats.userDisputes > 0
                ? `${stats.userDisputes} user · ${stats.demoDisputes} sample`
                : `${stats.demoDisputes} sample disputes`
            }
            icon={Scale}
            tone="neutral"
          />
        </section>

        {/* Analytics Charts: Synthetic Risk Trends & Dispute Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  Transaction Risk Trends
                </h3>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
                  Synthetic dataset ({syntheticData.length}) + your analyses
                </p>
              </div>
              <div className="inline-flex items-center p-1 rounded-xl bg-[#EEE9DC] dark:bg-[#212E26] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setTimeframe("weekly")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    timeframe === "weekly"
                      ? "bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] shadow-sm"
                      : "text-[#77776C] dark:text-[#A3AB9F] hover:text-[#25352B] dark:hover:text-[#F1EDE2]"
                  }`}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  onClick={() => setTimeframe("monthly")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    timeframe === "monthly"
                      ? "bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] shadow-sm"
                      : "text-[#77776C] dark:text-[#A3AB9F] hover:text-[#25352B] dark:hover:text-[#F1EDE2]"
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            <ActivityStackedChart data={chartData} />
          </section>

          {/* Dispute Status Visual Section */}
          <section className="lg:col-span-5 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  Disputes &amp; Statuses
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate("dispute")}
                  className="text-xs font-medium text-[#315C43] dark:text-[#98C4A3] hover:underline whitespace-nowrap"
                >
                  Open Desk
                </button>
              </div>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
                {stats.disputesCount} total disputes ({stats.userDisputes} user · {stats.demoDisputes} sample)
              </p>
            </div>

            <div className="space-y-3.5 text-xs">
              {[
                {
                  label: "Open Disputes",
                  count: stats.disputeStatusCounts.open,
                  color: "bg-[#E7C968]",
                },
                {
                  label: "Reviewed",
                  count: stats.disputeStatusCounts.reviewed,
                  color: "bg-[#A8C3A0]",
                },
                {
                  label: "Draft Prepared",
                  count: stats.disputeStatusCounts.draftPrepared,
                  color: "bg-[#315C43]",
                },
                {
                  label: "Evidence Complete (80%+)",
                  count: stats.disputeStatusCounts.evidenceComplete,
                  color: "bg-[#315C43]",
                },
                {
                  label: "Evidence Missing (<80%)",
                  count: stats.disputeStatusCounts.evidenceMissing,
                  color: "bg-[#C2594E]",
                },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[#25352B] dark:text-[#F1EDE2] font-medium">
                      {row.label}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[#77776C] dark:text-[#A3AB9F]">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EEE9DC] dark:bg-[#233028] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.color}`}
                      style={{ width: `${(row.count / maxDisputeBar) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* 5 Quick Actions */}
        <section aria-label="Quick actions" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: "Analyze Transaction",
              desc: "Score amount, timing, device, and velocity patterns.",
              icon: ShieldCheck,
              page: "analyzer" as NavPage,
              accent: "bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#98C4A3]",
            },
            {
              title: "Scan Message",
              desc: "Check SMS, WhatsApp, or email text with Gemini AI.",
              icon: MessageSquareWarning,
              page: "scanner" as NavPage,
              accent: "bg-[#F8E6A5] dark:bg-[#38301B] text-[#8E6512] dark:text-[#E7C968]",
            },
            {
              title: "AI Fraud Detective",
              desc: "Describe a call or situation for guided red-flag review.",
              icon: Bot,
              page: "detective" as NavPage,
              accent: "bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#98C4A3]",
            },
            {
              title: "Manage Dispute",
              desc: "Organize evidence checklists and prepare response drafts.",
              icon: Scale,
              page: "dispute" as NavPage,
              accent: "bg-[#F8E6A5] dark:bg-[#38301B] text-[#8E6512] dark:text-[#E7C968]",
            },
            {
              title: "Explore Patterns",
              desc: "Filter 150 synthetic transactions and merchant insights.",
              icon: FlaskConical,
              page: "lab" as NavPage,
              accent: "bg-[#EEE9DC] dark:bg-[#212E26] text-[#25352B] dark:text-[#F1EDE2]",
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.title}
                type="button"
                onClick={() => onNavigate(action.page)}
                className="group text-left rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-4 hover:border-[#315C43] dark:hover:border-[#4E8A66] transition-colors flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`p-2 rounded-xl shrink-0 ${action.accent}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                      {action.title}
                    </h4>
                    <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-1 leading-relaxed">
                      {action.desc}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#77776C] group-hover:text-[#315C43] dark:group-hover:text-[#98C4A3] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
              </button>
            );
          })}
        </section>

        {/* Recent Activity Section */}
        <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                Recent Activity
              </h3>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                Updates immediately after every transaction, message, detective, or dispute analysis
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("history")}
              className="text-xs font-medium text-[#315C43] dark:text-[#98C4A3] hover:underline whitespace-nowrap"
            >
              View All History
            </button>
          </div>

          {recentEntries.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[#77776C] dark:text-[#A3AB9F]">
                No analyses recorded yet. Try analyzing a transaction, dispute, or message.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
              {recentEntries.map((entry) => {
                const typeLabel =
                  entry.entryType === "transaction"
                    ? "Transaction Analysis"
                    : entry.entryType === "scam_message"
                    ? "Scam Message Scan"
                    : entry.entryType === "dispute"
                    ? "Dispute Analysis"
                    : "AI Detective Review";
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onInspectHistory(entry)}
                    className="w-full py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-[#F5F1E6]/60 dark:hover:bg-[#212E26]/60 px-2 -mx-2 rounded-xl transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#77776C] dark:text-[#A3AB9F]">
                        <span className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                          {typeLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {new Date(entry.createdAt).toLocaleString([], {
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
                      <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] truncate">
                        {entry.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                        {entry.riskScore}/100
                      </span>
                      <RiskBadge category={entry.riskCategory} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right-Side Panel */}
      <aside className="xl:col-span-4 space-y-6">
        {/* Risk Status Card */}
        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#98C4A3]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                Risk &amp; Safety Status
              </h3>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                Educational intelligence modules
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#EEE9DC] dark:border-[#25322A] text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#77776C] dark:text-[#A3AB9F]">Rule Scoring Engine</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#315C43] dark:text-[#98C4A3]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active Locally
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#77776C] dark:text-[#A3AB9F]">Dispute Checklist Engine</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#315C43] dark:text-[#98C4A3]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Ready
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#77776C] dark:text-[#A3AB9F]">Gemini AI Service</span>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  aiConfigured === true
                    ? "text-[#315C43] dark:text-[#98C4A3]"
                    : aiConfigured === false
                    ? "text-[#9E7319] dark:text-[#E7C968]"
                    : "text-[#77776C]"
                }`}
              >
                {aiConfigured === true
                  ? "Connected"
                  : aiConfigured === false
                  ? "Not Configured"
                  : "Checking..."}
              </span>
            </div>
          </div>
        </div>

        {/* Rotating Security Insight Card */}
        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F8E6A5]/45 dark:bg-[#2B2618] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A570F] dark:text-[#E7C968]">
              <Lightbulb className="w-4 h-4" />
              Security Insight
            </span>
            <button
              type="button"
              onClick={() => setTipIndex((i) => (i + 1) % SECURITY_INSIGHTS.length)}
              aria-label="Show next security tip"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#7A570F] dark:text-[#E7C968] hover:underline"
            >
              <RefreshCw className="w-3 h-3" />
              Next tip
            </button>
          </div>
          <h4 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            {currentTip.title}
          </h4>
          <p className="text-xs text-[#545349] dark:text-[#D5CEB8] leading-relaxed">
            {currentTip.body}
          </p>
          <button
            type="button"
            onClick={() => onNavigate("safety")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-xs font-medium transition-colors"
          >
            <span>Learn More</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Recent Activity Compact Snapshot */}
        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            Latest Checks
          </h3>
          <div className="space-y-3">
            {history.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2 pb-2.5 last:pb-0 border-b last:border-b-0 border-[#EEE9DC] dark:border-[#25322A]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] truncate">
                    {item.entryType === "transaction"
                      ? "Transaction Check"
                      : item.entryType === "scam_message"
                      ? "Message Scan"
                      : item.entryType === "dispute"
                      ? "Dispute Check"
                      : "Detective Session"}
                  </p>
                  <p className="text-[11px] text-[#77776C] dark:text-[#A3AB9F] truncate mt-0.5">
                    {item.summary}
                  </p>
                </div>
                <span className="text-xs font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2] shrink-0">
                  {item.riskScore}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Tips */}
        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
            Quick Verification Habits
          </h3>
          <ul className="space-y-2 text-xs text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
            <li>• Verify payment requests directly in your official banking app.</li>
            <li>• Treat sudden urgency (&ldquo;account blocked in 2 hrs&rdquo;) as a red flag.</li>
            <li>• Keep fulfillment &amp; communication logs organized before responding to disputes.</li>
            <li>• In India, dial <span className="font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">1930</span> quickly if you suspect cyber financial fraud.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
