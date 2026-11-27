import {
  DetectiveResponsePayload,
  DisputeEvidenceAIResult,
  ExplainTransactionPayload,
  ScanMessagePayload,
} from "../../server/gemini";
import {
  DisputeRecord,
  TransactionAnalysisResult,
  TransactionInput,
} from "../types/fraudlens";

export interface HealthStatus {
  status: string;
  aiConfigured: boolean;
  timestamp: string;
}

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = "API_ERROR", status = 500) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const rawText = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
  } catch {
    throw new ApiError(
      `The server returned an unexpected response (HTTP ${res.status}). Please retry in a moment.`,
      "INVALID_RESPONSE",
      res.status
    );
  }

  if (!res.ok) {
    throw new ApiError(
      typeof data.message === "string" ? data.message : `AI service request failed (HTTP ${res.status}).`,
      typeof data.error === "string" ? data.error : "AI_ERROR",
      res.status
    );
  }

  return data as unknown as T;
}

export async function fetchServerHealth(): Promise<HealthStatus> {
  try {
    const res = await fetch("/api/health");
    if (!res.ok) throw new Error("Health check failed");
    return (await res.json()) as HealthStatus;
  } catch {
    return { status: "degraded", aiConfigured: false, timestamp: new Date().toISOString() };
  }
}

export async function scanMessageWithAI(message: string): Promise<ScanMessagePayload> {
  return postJson<ScanMessagePayload>("/api/ai/scan-message", { message });
}

export async function askDetectiveAI(
  history: Array<{ role: "user" | "model"; text: string }>,
  message: string
): Promise<DetectiveResponsePayload> {
  return postJson<DetectiveResponsePayload>("/api/ai/detective", { history, message });
}

export async function explainTransactionAI(
  input: TransactionInput,
  result: TransactionAnalysisResult
): Promise<ExplainTransactionPayload> {
  return postJson<ExplainTransactionPayload>("/api/ai/explain-transaction", {
    amountInr: input.amountInr,
    type: input.type,
    time: input.time,
    location: input.location,
    isNewLocation: input.isNewLocation,
    isNewDevice: input.isNewDevice,
    recentTxCount10m: input.recentTxCount10m,
    isUnusualAmount: input.isUnusualAmount,
    description: input.description,
    score: result.score,
    category: result.category,
    triggeredFactors: result.triggeredFactors.map((f) => f.label),
  });
}

function buildDisputePayload(dispute: DisputeRecord) {
  return {
    disputeId: dispute.disputeId,
    transactionId: dispute.transactionId,
    amountInr: dispute.amountInr,
    transactionDate: dispute.transactionDate,
    disputeDate: dispute.disputeDate,
    paymentMethod: dispute.paymentMethod,
    reason: dispute.reason,
    communicationStatus: dispute.communicationStatus,
    productDescription: dispute.productDescription,
    deliveryStatus: dispute.deliveryStatus,
    refundStatus: dispute.refundStatus,
    merchantNotes: dispute.merchantNotes,
    availableEvidence: dispute.evidenceChecklist
      .filter((e) => e.status === "Available")
      .map((e) => ({ label: e.label, notes: e.notes })),
    missingEvidence: dispute.evidenceChecklist
      .filter((e) => e.status === "Missing")
      .map((e) => e.label),
  };
}

export async function explainDisputeEvidenceAI(
  dispute: DisputeRecord
): Promise<DisputeEvidenceAIResult> {
  return postJson<DisputeEvidenceAIResult>(
    "/api/ai/explain-evidence",
    buildDisputePayload(dispute)
  );
}

export async function draftDisputeResponseAI(
  dispute: DisputeRecord
): Promise<{ draft: string }> {
  return postJson<{ draft: string }>(
    "/api/ai/draft-dispute",
    buildDisputePayload(dispute)
  );
}
