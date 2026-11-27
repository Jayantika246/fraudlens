import {
  AuditLogEntry,
  HistoryEntry,
  SyntheticMerchantMetric,
  SyntheticTransaction,
  TransactionType,
} from "../types/fraudlens";
import { evaluateDisputeCompleteness, createInitialDemoDisputes } from "./disputeEngine";
import { DEFAULT_RISK_WEIGHTS, evaluateTransactionRisk } from "./riskEngine";

const PAYMENT_TYPES: TransactionType[] = [
  "UPI",
  "Debit Card",
  "Credit Card",
  "Bank Transfer",
  "Digital Wallet",
];

const CITIES = [
  "Mumbai",
  "Bengaluru",
  "Delhi NCR",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Jaipur",
  "Kolkata",
  "Ahmedabad",
];

function createSeededRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function generateSyntheticDataset(count = 150, seed = 20261126): SyntheticTransaction[] {
  const rand = createSeededRng(seed);
  const items: SyntheticTransaction[] = [];

  for (let i = 0; i < count; i++) {
    const profileRoll = rand();
    const archetype = profileRoll < 0.58 ? "low" : profileRoll < 0.84 ? "mod" : "high";

    const type = PAYMENT_TYPES[Math.floor(rand() * PAYMENT_TYPES.length)];
    const location = CITIES[Math.floor(rand() * CITIES.length)];

    const dayOffset = Math.floor(rand() * 28);
    const dateObj = new Date(Date.UTC(2026, 10, 26 - dayOffset));
    const date = dateObj.toISOString().slice(0, 10);

    let hour: number;
    let amountInr: number;
    let isNewLocation: boolean;
    let isNewDevice: boolean;
    let recentTxCount10m: number;
    let isUnusualAmount: boolean;

    if (archetype === "low") {
      hour = 8 + Math.floor(rand() * 13);
      amountInr = Math.round((250 + rand() * 14500) / 10) * 10;
      isNewLocation = rand() < 0.08;
      isNewDevice = false;
      recentTxCount10m = rand() < 0.85 ? 1 : 2;
      isUnusualAmount = false;
    } else if (archetype === "mod") {
      hour = rand() < 0.35 ? (rand() < 0.5 ? 23 : Math.floor(rand() * 5)) : 9 + Math.floor(rand() * 12);
      amountInr = Math.round((18000 + rand() * 48000) / 50) * 50;
      isNewLocation = rand() < 0.45;
      isNewDevice = rand() < 0.35;
      recentTxCount10m = rand() < 0.45 ? 3 : 1;
      isUnusualAmount = rand() < 0.5;
    } else {
      hour = rand() < 0.65 ? (rand() < 0.4 ? 23 : Math.floor(rand() * 5)) : 10 + Math.floor(rand() * 11);
      amountInr = Math.round((42000 + rand() * 110000) / 100) * 100;
      isNewLocation = rand() < 0.78;
      isNewDevice = rand() < 0.82;
      recentTxCount10m = rand() < 0.6 ? 5 + Math.floor(rand() * 3) : 3;
      isUnusualAmount = true;
    }

    const minute = Math.floor(rand() * 60);
    const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

    const analysis = evaluateTransactionRisk(
      {
        amountInr,
        type,
        date,
        time,
        location,
        isNewLocation,
        isNewDevice,
        recentTxCount10m,
        isUnusualAmount,
      },
      DEFAULT_RISK_WEIGHTS
    );

    items.push({
      id: `SYN-${String(i + 1).padStart(4, "0")}`,
      amountInr,
      type,
      date,
      time,
      hour,
      location,
      isNewLocation,
      isNewDevice,
      recentTxCount10m,
      isUnusualAmount,
      riskScore: analysis.score,
      riskCategory: analysis.category,
      riskFactors: analysis.triggeredFactors.map((f) => f.label),
      explanation: analysis.plainExplanation,
    });
  }

  return items.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function generateSyntheticMerchants(): SyntheticMerchantMetric[] {
  return [
    {
      id: "MRC-01",
      merchantName: "Kaveri Fresh Mart",
      category: "Groceries & Daily Goods",
      transactionVolume: 1420,
      totalAmountInr: 1845000,
      syntheticDisputeCount: 4,
      disputeRatioPct: 0.28,
      riskIndicator: "Low Risk",
      primaryReason: "Duplicate transaction",
    },
    {
      id: "MRC-02",
      merchantName: "LoomCraft Home Studio",
      category: "Home & Decor",
      transactionVolume: 610,
      totalAmountInr: 3290000,
      syntheticDisputeCount: 9,
      disputeRatioPct: 1.48,
      riskIndicator: "Moderate Risk",
      primaryReason: "Product not received",
    },
    {
      id: "MRC-03",
      merchantName: "CloudNote Workspace",
      category: "SaaS & Subscriptions",
      transactionVolume: 980,
      totalAmountInr: 2450000,
      syntheticDisputeCount: 14,
      disputeRatioPct: 1.43,
      riskIndicator: "Moderate Risk",
      primaryReason: "Subscription-related dispute",
    },
    {
      id: "MRC-04",
      merchantName: "VoltEdge Gadgets Demo",
      category: "Consumer Electronics",
      transactionVolume: 430,
      totalAmountInr: 6820000,
      syntheticDisputeCount: 15,
      disputeRatioPct: 3.49,
      riskIndicator: "High Risk",
      primaryReason: "Unauthorized transaction",
    },
    {
      id: "MRC-05",
      merchantName: "Horizon Skill Academy",
      category: "Online Courses",
      transactionVolume: 510,
      totalAmountInr: 1785000,
      syntheticDisputeCount: 6,
      disputeRatioPct: 1.18,
      riskIndicator: "Low Risk",
      primaryReason: "Credit not processed",
    },
    {
      id: "MRC-06",
      merchantName: "SwiftStay Bookings",
      category: "Travel & Hospitality",
      transactionVolume: 365,
      totalAmountInr: 4190000,
      syntheticDisputeCount: 11,
      disputeRatioPct: 3.01,
      riskIndicator: "High Risk",
      primaryReason: "Service not provided",
    },
  ];
}

export function createInitialDemoHistory(): HistoryEntry[] {
  const tx1Input = {
    amountInr: 1850,
    type: "UPI" as TransactionType,
    date: "2026-11-26",
    time: "14:20",
    location: "Bengaluru",
    isNewLocation: false,
    isNewDevice: false,
    recentTxCount10m: 1,
    isUnusualAmount: false,
    description: "Demo grocery & pharmacy payment",
  };
  const tx1Result = evaluateTransactionRisk(tx1Input, DEFAULT_RISK_WEIGHTS);

  const tx2Input = {
    amountInr: 42500,
    type: "Credit Card" as TransactionType,
    date: "2026-11-25",
    time: "23:45",
    location: "Jaipur",
    isNewLocation: true,
    isNewDevice: false,
    recentTxCount10m: 2,
    isUnusualAmount: true,
    description: "Demo late-night electronics merchant check",
  };
  const tx2Result = evaluateTransactionRisk(tx2Input, DEFAULT_RISK_WEIGHTS);

  const tx3Input = {
    amountInr: 86000,
    type: "UPI" as TransactionType,
    date: "2026-11-24",
    time: "02:15",
    location: "Delhi NCR",
    isNewLocation: true,
    isNewDevice: true,
    recentTxCount10m: 5,
    isUnusualAmount: true,
    description: "Demo high-velocity new-device transfer simulation",
  };
  const tx3Result = evaluateTransactionRisk(tx3Input, DEFAULT_RISK_WEIGHTS);

  const demoDispute = createInitialDemoDisputes()[0];
  const disputeAssess = evaluateDisputeCompleteness(demoDispute.evidenceChecklist);

  return [
    {
      id: "demo-tx-1",
      entryType: "transaction",
      createdAt: "2026-11-26T08:50:00.000Z",
      riskScore: tx1Result.score,
      riskCategory: tx1Result.category,
      summary: tx1Result.summary,
      input: tx1Input,
      result: tx1Result,
      isDemo: true,
    },
    {
      id: "demo-dispute-hist-1",
      entryType: "dispute",
      createdAt: "2026-11-25T18:10:00.000Z",
      riskScore: 100 - disputeAssess.completenessPct,
      riskCategory:
        disputeAssess.completenessPct >= 80
          ? "Low Risk"
          : disputeAssess.completenessPct >= 45
          ? "Moderate Risk"
          : "High Risk",
      summary: `Demo dispute ${demoDispute.disputeId} (${demoDispute.reason}) · ${disputeAssess.completenessPct}% evidence complete.`,
      disputeId: demoDispute.disputeId,
      reason: demoDispute.reason,
      amountInr: demoDispute.amountInr,
      completenessPct: disputeAssess.completenessPct,
      isDemo: true,
    },
    {
      id: "demo-scam-1",
      entryType: "scam_message",
      createdAt: "2026-11-25T16:15:00.000Z",
      riskScore: 84,
      riskCategory: "High Risk",
      summary: "Demo sample: Urgent fake KYC suspension SMS requesting link verification.",
      messageExcerpt: "Dear Customer, your bank account KYC is suspended today. Click bit.ly/verify-kyc-now within 2 hrs...",
      fullMessage:
        "Dear Customer, your bank account KYC is suspended today. Click bit.ly/verify-kyc-now within 2 hrs to avoid permanent freeze.",
      scanResult: {
        riskScore: 84,
        scamLikelihood: "High",
        possibleCategory: "Fake Bank KYC Phishing",
        warningSigns: [
          "Shortened third-party URL instead of official bank domain",
          "Threat of immediate permanent account freeze",
          "Generic greeting ('Dear Customer')",
        ],
        manipulationTactics: ["Artificial 2-hour urgency", "Fear of losing account access"],
        suspiciousPhrases: ["KYC is suspended today", "bit.ly/verify-kyc-now", "within 2 hrs"],
        explanation:
          "Legitimate banks do not send shortened URLs threatening immediate account closure within hours. This matches common credential phishing patterns.",
        recommendedActions: [
          "Open your official bank mobile app directly to check KYC status.",
          "Delete the SMS without replying or tapping the link.",
        ],
        whatToAvoid: [
          "Do not click shortened links.",
          "Do not enter PINs, OTPs, or net-banking passwords on linked pages.",
        ],
        summary: "High-risk phishing pattern combining urgency and an unofficial shortened link.",
      },
      isDemo: true,
    },
    {
      id: "demo-tx-2",
      entryType: "transaction",
      createdAt: "2026-11-25T11:30:00.000Z",
      riskScore: tx2Result.score,
      riskCategory: tx2Result.category,
      summary: tx2Result.summary,
      input: tx2Input,
      result: tx2Result,
      isDemo: true,
    },
    {
      id: "demo-tx-3",
      entryType: "transaction",
      createdAt: "2026-11-24T09:10:00.000Z",
      riskScore: tx3Result.score,
      riskCategory: tx3Result.category,
      summary: tx3Result.summary,
      input: tx3Input,
      result: tx3Result,
      isDemo: true,
    },
    {
      id: "demo-det-1",
      entryType: "detective",
      createdAt: "2026-11-23T14:00:00.000Z",
      riskScore: 78,
      riskCategory: "High Risk",
      summary: "Demo sample: Buyer sent QR code claiming I need to scan and enter PIN to receive payment.",
      userPrompt: "A buyer on a marketplace sent me a QR code to receive money for my furniture. Is this safe?",
      replyText:
        "You never need to scan a QR code or enter your UPI PIN to receive money into your account. Scanning a payment QR and entering a PIN always authorizes sending money out.",
      analysis: {
        riskLevel: "High",
        scamCategory: "QR Code Collect Scam",
        redFlags: [
          "Request to scan a QR code in order to 'receive' funds",
          "Asking for UPI PIN entry to complete an incoming payment",
        ],
        psychologicalTactics: ["Distraction with quick sale", "False technical explanation"],
        whySuspicious:
          "UPI QR codes initiate outgoing payments from your account; receiving money only requires sharing your UPI ID or letting the sender scan your receive QR.",
        immediateSteps: [
          "Do not scan the sender's QR code or enter your UPI PIN.",
          "Ask the buyer to pay via your static receive QR or verified cash/bank transfer.",
        ],
        futurePrevention: [
          "Remember the core rule: PIN entry is only for sending money, never for receiving.",
        ],
        plainExplanation:
          "This strongly matches a classic QR collect scam. Decline the QR scan calmly.",
      },
      isDemo: true,
    },
  ];
}

export function createInitialAuditLog(): AuditLogEntry[] {
  return [
    {
      eventId: "AUD-1001",
      timestamp: "2026-11-26T08:50:00.000Z",
      eventType: "Transaction analyzed",
      recordId: "demo-tx-1",
      summary: "Demo baseline UPI transaction scored (Low Risk).",
    },
    {
      eventId: "AUD-1002",
      timestamp: "2026-11-25T18:10:00.000Z",
      eventType: "Dispute analyzed",
      recordId: "DSP-2026-4108",
      summary: "Sample Product not received dispute checklist evaluated (80% complete).",
    },
    {
      eventId: "AUD-1003",
      timestamp: "2026-11-25T16:15:00.000Z",
      eventType: "Scam message analyzed",
      recordId: "demo-scam-1",
      summary: "Demo KYC phishing SMS sample added to history.",
    },
  ];
}
