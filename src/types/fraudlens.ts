export type NavPage =
  | "overview"
  | "analyzer"
  | "scanner"
  | "detective"
  | "dispute"
  | "lab"
  | "safety"
  | "history"
  | "settings";

export type TransactionType =
  | "UPI"
  | "Debit Card"
  | "Credit Card"
  | "Bank Transfer"
  | "Digital Wallet";

export type RiskCategory = "Low Risk" | "Moderate Risk" | "High Risk";

export interface RiskWeights {
  highAmountThresholdInr: number;
  veryHighAmountThresholdInr: number;
  highAmountWeight: number;
  veryHighAmountWeight: number;
  unusualHourWeight: number;
  newDeviceWeight: number;
  newLocationWeight: number;
  frequentTxWeight: number;
  burstTxWeight: number;
  unusualBehaviorWeight: number;
}

export interface TransactionInput {
  amountInr: number;
  type: TransactionType;
  date: string;
  time: string;
  location: string;
  isNewLocation: boolean;
  isNewDevice: boolean;
  recentTxCount10m: number;
  isUnusualAmount: boolean;
  description?: string;
}

export interface RiskFactorResult {
  id: string;
  label: string;
  points: number;
  triggered: boolean;
  explanation: string;
}

export interface TransactionAnalysisResult {
  score: number;
  category: RiskCategory;
  factors: RiskFactorResult[];
  triggeredFactors: RiskFactorResult[];
  suggestedNextStep: string;
  plainExplanation: string;
  summary: string;
}

export interface TransactionAIExplanation {
  explanation: string;
  verificationChecklist: string[];
}

export interface ScamScanResult {
  riskScore: number;
  scamLikelihood: "Low" | "Moderate" | "High";
  possibleCategory: string;
  warningSigns: string[];
  manipulationTactics: string[];
  suspiciousPhrases: string[];
  explanation: string;
  recommendedActions: string[];
  whatToAvoid: string[];
  summary: string;
}

export interface DetectiveAnalysisCard {
  riskLevel: "Low" | "Moderate" | "High" | "Uncertain";
  scamCategory: string;
  redFlags: string[];
  psychologicalTactics: string[];
  whySuspicious: string;
  immediateSteps: string[];
  futurePrevention: string[];
  plainExplanation: string;
}

export interface DetectiveMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  analysis?: DetectiveAnalysisCard;
}

// Dispute Desk Types
export type DisputeReason =
  | "Product not received"
  | "Service not provided"
  | "Duplicate transaction"
  | "Credit not processed"
  | "Unauthorized transaction"
  | "Subscription-related dispute"
  | "Other";

export type EvidenceStatus = "Available" | "Missing" | "Not applicable";

export interface EvidenceItem {
  id: string;
  label: string;
  guidance: string;
  status: EvidenceStatus;
  notes: string;
}

export interface DisputeTimelineEvent {
  id: string;
  title: string;
  date: string;
  detail: string;
  isCustom?: boolean;
}

export type DecisionSupportLabel =
  | "Evidence appears relatively complete."
  | "Additional evidence recommended."
  | "Evidence is insufficient for a confident assessment.";

export interface DisputeAssessment {
  completenessPct: number;
  applicableCount: number;
  availableCount: number;
  missingCount: number;
  availableItems: EvidenceItem[];
  missingItems: EvidenceItem[];
  decisionLabel: DecisionSupportLabel;
  decisionReason: string;
  missingRecommendations: string[];
  evidenceSummary: string;
}

export interface DisputeAIExplanation {
  whyEvidenceMatters: string;
  missingDocumentationNotes: string;
  relationToReason: string;
  merchantReviewPoints: string[];
}

export interface DisputeRecord {
  id: string;
  disputeId: string;
  transactionId: string;
  amountInr: number;
  transactionDate: string;
  disputeDate: string;
  paymentMethod: TransactionType;
  reason: DisputeReason;
  communicationStatus: string;
  productDescription: string;
  deliveryStatus: string;
  refundStatus: string;
  merchantNotes: string;
  status: "Open" | "Reviewed" | "Draft Prepared";
  evidenceChecklist: EvidenceItem[];
  timeline: DisputeTimelineEvent[];
  aiEvidenceExplanation?: DisputeAIExplanation;
  responseDraft?: string;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface SyntheticMerchantMetric {
  id: string;
  merchantName: string;
  category: string;
  transactionVolume: number;
  totalAmountInr: number;
  syntheticDisputeCount: number;
  disputeRatioPct: number;
  riskIndicator: RiskCategory;
  primaryReason: DisputeReason;
}

export type AuditEventType =
  | "Transaction analyzed"
  | "Scam message analyzed"
  | "AI Detective reviewed"
  | "Dispute created"
  | "Dispute analyzed"
  | "Evidence checklist updated"
  | "Response draft generated"
  | "Analysis deleted";

export interface AuditLogEntry {
  eventId: string;
  timestamp: string;
  eventType: AuditEventType;
  recordId?: string;
  summary: string;
}

export type HistoryEntryType = "transaction" | "scam_message" | "detective" | "dispute";

export interface BaseHistoryEntry {
  id: string;
  entryType: HistoryEntryType;
  createdAt: string;
  riskScore: number;
  riskCategory: RiskCategory;
  summary: string;
  isDemo?: boolean;
}

export interface TransactionHistoryEntry extends BaseHistoryEntry {
  entryType: "transaction";
  input: TransactionInput;
  result: TransactionAnalysisResult;
  aiExplanation?: TransactionAIExplanation;
}

export interface ScamMessageHistoryEntry extends BaseHistoryEntry {
  entryType: "scam_message";
  messageExcerpt: string;
  fullMessage: string;
  scanResult: ScamScanResult;
}

export interface DetectiveHistoryEntry extends BaseHistoryEntry {
  entryType: "detective";
  userPrompt: string;
  replyText: string;
  analysis?: DetectiveAnalysisCard;
}

export interface DisputeHistoryEntry extends BaseHistoryEntry {
  entryType: "dispute";
  disputeId: string;
  reason: DisputeReason;
  amountInr: number;
  completenessPct: number;
}

export type HistoryEntry =
  | TransactionHistoryEntry
  | ScamMessageHistoryEntry
  | DetectiveHistoryEntry
  | DisputeHistoryEntry;

export interface SyntheticTransaction {
  id: string;
  amountInr: number;
  type: TransactionType;
  date: string;
  time: string;
  hour: number;
  location: string;
  isNewLocation: boolean;
  isNewDevice: boolean;
  recentTxCount10m: number;
  isUnusualAmount: boolean;
  riskScore: number;
  riskCategory: RiskCategory;
  riskFactors: string[];
  explanation: string;
}

export interface AppSettings {
  theme: "light" | "dark";
  riskWeights: RiskWeights;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "warning" | "error" | "info";
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  severity: "info" | "warning" | "danger";
}

export interface SafetyTopic {
  id: string;
  title: string;
  shortIntro: string;
  howItWorks: string;
  warningSigns: string[];
  suspiciousExample: string;
  whatToDo: string[];
  howToPrevent: string[];
}
