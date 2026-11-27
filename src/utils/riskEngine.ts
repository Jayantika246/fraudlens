import {
  RiskCategory,
  RiskFactorResult,
  RiskWeights,
  TransactionAnalysisResult,
  TransactionInput,
} from "../types/fraudlens";

export const DEFAULT_RISK_WEIGHTS: RiskWeights = {
  highAmountThresholdInr: 25000,
  veryHighAmountThresholdInr: 75000,
  highAmountWeight: 16,
  veryHighAmountWeight: 26,
  unusualHourWeight: 15,
  newDeviceWeight: 22,
  newLocationWeight: 16,
  frequentTxWeight: 15,
  burstTxWeight: 24,
  unusualBehaviorWeight: 18,
};

export function classifyRiskScore(score: number): RiskCategory {
  if (score >= 60) return "High Risk";
  if (score >= 30) return "Moderate Risk";
  return "Low Risk";
}

export function parseHourFromTime(timeStr: string): number {
  const parts = timeStr.split(":");
  const hour = Number(parts[0]);
  if (!Number.isFinite(hour) || hour < 0 || hour > 23) return 12;
  return hour;
}

export function isUnusualHour(timeStr: string): boolean {
  const hour = parseHourFromTime(timeStr);
  return hour >= 23 || hour < 5;
}

export function evaluateTransactionRisk(
  input: TransactionInput,
  weights: RiskWeights = DEFAULT_RISK_WEIGHTS
): TransactionAnalysisResult {
  const factors: RiskFactorResult[] = [];
  const amount = Math.max(0, Number(input.amountInr) || 0);

  // 1. Amount factor
  const isVeryHigh = amount >= weights.veryHighAmountThresholdInr;
  const isHigh = amount >= weights.highAmountThresholdInr && !isVeryHigh;

  if (isVeryHigh) {
    factors.push({
      id: "very_high_amount",
      label: `Very high amount (₹${amount.toLocaleString("en-IN")})`,
      points: weights.veryHighAmountWeight,
      triggered: true,
      explanation: `Exceeds the illustrative ₹${weights.veryHighAmountThresholdInr.toLocaleString("en-IN")} elevated-value threshold, increasing potential impact if unauthorized.`,
    });
  } else if (isHigh) {
    factors.push({
      id: "high_amount",
      label: `Elevated amount (₹${amount.toLocaleString("en-IN")})`,
      points: weights.highAmountWeight,
      triggered: true,
      explanation: `Above the illustrative ₹${weights.highAmountThresholdInr.toLocaleString("en-IN")} benchmark for routine everyday transfers.`,
    });
  } else {
    factors.push({
      id: "normal_amount",
      label: "Routine transaction amount",
      points: 0,
      triggered: false,
      explanation: `Within the illustrative routine band below ₹${weights.highAmountThresholdInr.toLocaleString("en-IN")}.`,
    });
  }

  // 2. Time of day factor
  const lateNight = isUnusualHour(input.time);
  factors.push({
    id: "unusual_hours",
    label: lateNight ? `Late-night timing (${input.time})` : `Standard hours (${input.time})`,
    points: lateNight ? weights.unusualHourWeight : 0,
    triggered: lateNight,
    explanation: lateNight
      ? "Transactions between 23:00 and 05:00 fall outside typical daytime activity windows and warrant a quick double-check."
      : "Completed during standard waking hours.",
  });

  // 3. New device factor
  factors.push({
    id: "new_device",
    label: input.isNewDevice ? "Unrecognized / new device" : "Recognized device",
    points: input.isNewDevice ? weights.newDeviceWeight : 0,
    triggered: input.isNewDevice,
    explanation: input.isNewDevice
      ? "Activity initiated from a newly seen device carries higher uncertainty if you did not recently upgrade or switch phones."
      : "Matches an expected personal device.",
  });

  // 4. New location factor
  factors.push({
    id: "new_location",
    label: input.isNewLocation ? `New location (${input.location})` : `Familiar location (${input.location})`,
    points: input.isNewLocation ? weights.newLocationWeight : 0,
    triggered: input.isNewLocation,
    explanation: input.isNewLocation
      ? "Location differs from usual baseline. This is common while traveling, or when a remote login occurs."
      : "Matches your usual geographic area.",
  });

  // 5. Velocity / frequency in last 10 minutes
  const count10m = Math.max(0, Number(input.recentTxCount10m) || 0);
  if (count10m >= 5) {
    factors.push({
      id: "burst_velocity",
      label: `Rapid burst (${count10m} tx in 10 mins)`,
      points: weights.burstTxWeight,
      triggered: true,
      explanation: "Five or more consecutive transactions within 10 minutes can signal automated retries or hurried social-engineering pressure.",
    });
  } else if (count10m >= 3) {
    factors.push({
      id: "elevated_velocity",
      label: `Elevated frequency (${count10m} tx in 10 mins)`,
      points: weights.frequentTxWeight,
      triggered: true,
      explanation: "Three or more transactions in 10 minutes indicates rapid back-to-back activity.",
    });
  } else {
    factors.push({
      id: "normal_velocity",
      label: `Normal cadence (${count10m} in 10 mins)`,
      points: 0,
      triggered: false,
      explanation: "Transaction spacing appears calm and unhurried.",
    });
  }

  // 6. Declared unusual behavior
  factors.push({
    id: "unusual_behavior",
    label: input.isUnusualAmount ? "Unusual relative to typical spending" : "Consistent with typical spending",
    points: input.isUnusualAmount ? weights.unusualBehaviorWeight : 0,
    triggered: input.isUnusualAmount,
    explanation: input.isUnusualAmount
      ? "Marked as unusual compared to your normal transaction pattern."
      : "Aligned with your usual spending expectations.",
  });

  // 7. Compound pattern note (new device + new location + instant channel like UPI/Digital Wallet)
  const compoundMatch =
    input.isNewDevice &&
    input.isNewLocation &&
    (input.type === "UPI" || input.type === "Digital Wallet");
  if (compoundMatch) {
    factors.push({
      id: "compound_instant_channel",
      label: "New device + new location on instant rail",
      points: 8,
      triggered: true,
      explanation: `Instant transfer methods like ${input.type} settle rapidly, making combined device and location changes especially worth verifying first.`,
    });
  }

  const rawScore = factors.reduce((sum, f) => sum + f.points, 0);
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const category = classifyRiskScore(score);
  const triggeredFactors = factors.filter((f) => f.triggered);

  let suggestedNextStep = "Review normal transaction details.";
  let plainExplanation =
    "Few or no illustrative risk signals were triggered. Keep routine awareness of recipient names and amounts.";

  if (category === "Moderate Risk") {
    suggestedNextStep = "Verify transaction details if unfamiliar.";
    plainExplanation =
      "A couple of notable pattern shifts are present (such as a higher amount, new location, or rapid cadence). Confirm you recognize the recipient and initiated this yourself.";
  } else if (category === "High Risk") {
    suggestedNextStep = "Pause and independently verify the transaction before proceeding.";
    plainExplanation =
      "Several overlapping risk indicators appeared together. While legitimate purchases can still trigger these rules, it is wise to pause and double-check through your official banking app before confirming.";
  }

  const summary = `₹${amount.toLocaleString("en-IN")} via ${input.type} in ${input.location} — ${triggeredFactors.length} indicator${triggeredFactors.length === 1 ? "" : "s"} flagged (${score}/100).`;

  return {
    score,
    category,
    factors,
    triggeredFactors,
    suggestedNextStep,
    plainExplanation,
    summary,
  };
}
