import { useState } from "react";
import { SyntheticTransaction } from "../types/fraudlens";

interface RiskScoreGaugeProps {
  score: number;
  category: string;
  size?: number;
}

export function RiskScoreGauge({ score, category, size = 148 }: RiskScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 60 ? "#C2594E" : clamped >= 30 ? "#D6A83A" : "#315C43";

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Risk score ${clamped} out of 100, ${category}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[#EAE4D4] dark:text-[#27362D]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold font-mono-tabular text-[#25352B] dark:text-[#F1EDE2] leading-none">
          {clamped}
        </span>
        <span className="text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] mt-1">
          of 100
        </span>
      </div>
    </div>
  );
}

export interface ActivityBucket {
  label: string;
  low: number;
  moderate: number;
  high: number;
}

export function ActivityStackedChart({ data }: { data: ActivityBucket[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const maxTotal = Math.max(
    4,
    ...data.map((d) => d.low + d.moderate + d.high)
  );

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#77776C] dark:text-[#A3AB9F] mb-4">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#315C43]" />
          Low Risk
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#E7C968]" />
          Moderate Risk
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#C2594E]" />
          High Risk
        </span>
      </div>

      <div className="relative h-56 flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-[#E1DAC9] dark:border-[#2A3930]">
        {/* Grid lines */}
        <div className="absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between pointer-events-none">
          {[1, 0.66, 0.33, 0].map((tick, idx) => (
            <div
              key={idx}
              className="w-full border-t border-dashed border-[#E7E1D1] dark:border-[#25322A] relative"
            >
              <span className="absolute -top-2.5 right-0 text-[10px] font-mono-tabular text-[#77776C] dark:text-[#8E988B]">
                {Math.round(maxTotal * tick)}
              </span>
            </div>
          ))}
        </div>

        {data.map((bucket, idx) => {
          const total = bucket.low + bucket.moderate + bucket.high;
          const heightPct = total > 0 ? Math.max(6, (total / maxTotal) * 100) : 0;
          const lowPct = total > 0 ? (bucket.low / total) * 100 : 0;
          const modPct = total > 0 ? (bucket.moderate / total) * 100 : 0;
          const highPct = total > 0 ? (bucket.high / total) * 100 : 0;
          const isHovered = hoverIdx === idx;

          return (
            <div
              key={bucket.label}
              className="relative flex-1 h-full flex flex-col items-center justify-end group"
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
            >
              {isHovered && (
                <div className="absolute -top-2 z-20 -translate-y-full rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1E2B23] px-3 py-2 shadow-md text-[11px] whitespace-nowrap pointer-events-none">
                  <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
                    {bucket.label} · {total} total
                  </p>
                  <p className="text-[#315C43] dark:text-[#98C4A3] font-mono-tabular">
                    Low: {bucket.low}
                  </p>
                  <p className="text-[#9E7319] dark:text-[#E7C968] font-mono-tabular">
                    Moderate: {bucket.moderate}
                  </p>
                  <p className="text-[#C2594E] dark:text-[#E28075] font-mono-tabular">
                    High: {bucket.high}
                  </p>
                </div>
              )}

              <div
                className="w-full max-w-[38px] rounded-t-lg overflow-hidden flex flex-col-reverse transition-transform duration-150 group-hover:scale-x-105 cursor-pointer"
                style={{ height: `${heightPct}%` }}
                aria-label={`${bucket.label}: ${bucket.low} low, ${bucket.moderate} moderate, ${bucket.high} high risk`}
              >
                {bucket.low > 0 && (
                  <div
                    className="w-full bg-[#315C43] dark:bg-[#4E8A66]"
                    style={{ height: `${lowPct}%` }}
                  />
                )}
                {bucket.moderate > 0 && (
                  <div
                    className="w-full bg-[#E7C968] dark:bg-[#D9B854]"
                    style={{ height: `${modPct}%` }}
                  />
                )}
                {bucket.high > 0 && (
                  <div
                    className="w-full bg-[#C2594E] dark:bg-[#D96B5F]"
                    style={{ height: `${highPct}%` }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 pt-2">
        {data.map((bucket) => (
          <div
            key={bucket.label}
            className="flex-1 text-center text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] truncate"
          >
            {bucket.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DistributionHistogram({ items }: { items: SyntheticTransaction[] }) {
  const buckets = [
    { label: "0–19", min: 0, max: 19, color: "bg-[#315C43]" },
    { label: "20–39", min: 20, max: 39, color: "bg-[#6C967B]" },
    { label: "40–59", min: 40, max: 59, color: "bg-[#E7C968]" },
    { label: "60–79", min: 60, max: 79, color: "bg-[#D98A64]" },
    { label: "80–100", min: 80, max: 100, color: "bg-[#C2594E]" },
  ].map((b) => ({
    ...b,
    count: items.filter((t) => t.riskScore >= b.min && t.riskScore <= b.max).length,
  }));

  const maxCount = Math.max(1, ...buckets.map((b) => b.count));

  return (
    <div className="space-y-3">
      <div className="h-40 flex items-end gap-3 pt-4 border-b border-[#E1DAC9] dark:border-[#2A3930]">
        {buckets.map((b) => {
          const pct = b.count > 0 ? Math.max(8, (b.count / maxCount) * 100) : 2;
          return (
            <div key={b.label} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
              <span className="text-[11px] font-mono-tabular font-medium text-[#25352B] dark:text-[#F1EDE2]">
                {b.count}
              </span>
              <div
                className={`w-full max-w-[44px] rounded-t-lg transition-all duration-300 ${
                  b.count > 0 ? b.color : "bg-[#E7E1D1] dark:bg-[#25322A]"
                }`}
                style={{ height: `${pct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-3">
        {buckets.map((b) => (
          <div
            key={b.label}
            className="flex-1 text-center text-[11px] font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]"
          >
            {b.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function VolumeByWindowChart({ items }: { items: SyntheticTransaction[] }) {
  const windows = [
    { label: "Night (00–05)", test: (h: number) => h >= 0 && h < 5 },
    { label: "Morning (05–12)", test: (h: number) => h >= 5 && h < 12 },
    { label: "Afternoon (12–17)", test: (h: number) => h >= 12 && h < 17 },
    { label: "Evening (17–23)", test: (h: number) => h >= 17 && h < 23 },
    { label: "Late (23–24)", test: (h: number) => h >= 23 },
  ].map((w) => {
    const subset = items.filter((t) => w.test(t.hour));
    return {
      label: w.label,
      total: subset.length,
      high: subset.filter((t) => t.riskCategory === "High Risk").length,
    };
  });

  const maxTotal = Math.max(1, ...windows.map((w) => w.total));

  return (
    <div className="space-y-3">
      {windows.map((w) => (
        <div key={w.label} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#25352B] dark:text-[#F1EDE2] font-medium">{w.label}</span>
            <span className="font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
              {w.total} tx · {w.high} high
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#EEE9DC] dark:bg-[#233028] overflow-hidden flex">
            <div
              className="h-full bg-[#315C43] dark:bg-[#4E8A66] transition-all duration-300"
              style={{ width: `${((w.total - w.high) / maxTotal) * 100}%` }}
            />
            <div
              className="h-full bg-[#C2594E] dark:bg-[#D96B5F] transition-all duration-300"
              style={{ width: `${(w.high / maxTotal) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TypeDistributionChart({ items }: { items: SyntheticTransaction[] }) {
  const types = ["UPI", "Debit Card", "Credit Card", "Bank Transfer", "Digital Wallet"] as const;
  const rows = types.map((t) => {
    const sub = items.filter((i) => i.type === t);
    return {
      type: t,
      total: sub.length,
      low: sub.filter((i) => i.riskCategory === "Low Risk").length,
      mod: sub.filter((i) => i.riskCategory === "Moderate Risk").length,
      high: sub.filter((i) => i.riskCategory === "High Risk").length,
    };
  });
  const max = Math.max(1, ...rows.map((r) => r.total));

  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.type} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#25352B] dark:text-[#F1EDE2]">{r.type}</span>
            <span className="font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
              {r.total} ({r.high} high)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#EEE9DC] dark:bg-[#233028] overflow-hidden flex">
            <div
              className="h-full bg-[#315C43]"
              style={{ width: `${(r.low / max) * 100}%` }}
            />
            <div
              className="h-full bg-[#E7C968]"
              style={{ width: `${(r.mod / max) * 100}%` }}
            />
            <div
              className="h-full bg-[#C2594E]"
              style={{ width: `${(r.high / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RiskComparisonChart({ items }: { items: SyntheticTransaction[] }) {
  const total = Math.max(1, items.length);
  const low = items.filter((i) => i.riskCategory === "Low Risk").length;
  const mod = items.filter((i) => i.riskCategory === "Moderate Risk").length;
  const high = items.filter((i) => i.riskCategory === "High Risk").length;

  const groups = [
    { label: "Low Risk", count: low, pct: Math.round((low / total) * 100), color: "bg-[#315C43]" },
    { label: "Moderate Risk", count: mod, pct: Math.round((mod / total) * 100), color: "bg-[#E7C968]" },
    { label: "High Risk", count: high, pct: Math.round((high / total) * 100), color: "bg-[#C2594E]" },
  ];

  return (
    <div className="space-y-4">
      <div className="h-4 w-full rounded-full bg-[#EEE9DC] dark:bg-[#233028] overflow-hidden flex">
        {groups.map((g) => (
          <div
            key={g.label}
            className={`h-full ${g.color} transition-all duration-300`}
            style={{ width: `${(g.count / total) * 100}%` }}
            title={`${g.label}: ${g.count}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {groups.map((g) => (
          <div key={g.label} className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs text-[#77776C] dark:text-[#A3AB9F]">
              <span className={`w-2 h-2 rounded-sm ${g.color}`} />
              <span className="truncate">{g.label}</span>
            </div>
            <p className="text-base font-semibold font-mono-tabular text-[#25352B] dark:text-[#F1EDE2]">
              {g.count}{" "}
              <span className="text-xs font-normal text-[#77776C] dark:text-[#A3AB9F]">
                ({g.pct}%)
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FactorFrequencyChart({ items }: { items: SyntheticTransaction[] }) {
  const counts: Record<string, number> = {
    "Unrecognized / new device": 0,
    "New location": 0,
    "Late-night timing": 0,
    "Elevated / very high amount": 0,
    "Rapid transaction velocity": 0,
    "Unusual spending pattern": 0,
  };

  for (const tx of items) {
    if (tx.isNewDevice) counts["Unrecognized / new device"]++;
    if (tx.isNewLocation) counts["New location"]++;
    if (tx.hour >= 23 || tx.hour < 5) counts["Late-night timing"]++;
    if (tx.amountInr >= 25000) counts["Elevated / very high amount"]++;
    if (tx.recentTxCount10m >= 3) counts["Rapid transaction velocity"]++;
    if (tx.isUnusualAmount) counts["Unusual spending pattern"]++;
  }

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const maxVal = Math.max(1, ...entries.map(([, v]) => v));

  return (
    <div className="space-y-3">
      {entries.map(([name, val]) => (
        <div key={name} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#25352B] dark:text-[#F1EDE2] font-medium truncate pr-2">
              {name}
            </span>
            <span className="font-mono-tabular text-[#77776C] dark:text-[#A3AB9F] shrink-0">
              {val}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#EEE9DC] dark:bg-[#233028] overflow-hidden">
            <div
              className="h-full bg-[#A8C3A0] dark:bg-[#4E8A66] rounded-full transition-all duration-300"
              style={{ width: `${(val / maxVal) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
