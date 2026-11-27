import "dotenv/config";
import express, { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  analyzeScamMessageWithAI,
  askFraudDetectiveWithAI,
  ChatTurnInput,
  draftDisputeResponseWithAI,
  explainDisputeEvidenceWithAI,
  explainTransactionWithAI,
  isGeminiConfigured,
} from "./server/gemini";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "64kb" }));

function handleGeminiError(res: Response, error: unknown) {
  const errObj = error as { code?: string; status?: number; message?: string };
  const msg = errObj?.message || "AI service error";
  console.error("[FraudLens AI Error]", errObj?.status ?? errObj?.code ?? "ERR", msg);

  if (errObj?.code === "AI_UNAVAILABLE" || !isGeminiConfigured()) {
    return res.status(503).json({
      error: "AI_UNAVAILABLE",
      message:
        "AI features are currently unavailable because GEMINI_API_KEY is not configured on the server. Local rule-based tools continue to work normally.",
    });
  }

  if (errObj?.status === 429 || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
    return res.status(429).json({
      error: "RATE_LIMITED",
      message: "The AI service is temporarily rate-limited. Please wait a few seconds and try again.",
    });
  }

  if (
    errObj?.status === 403 ||
    msg.includes("API_KEY_INVALID") ||
    msg.includes("PERMISSION_DENIED") ||
    msg.includes("API key not valid")
  ) {
    return res.status(502).json({
      error: "AI_AUTH_ERROR",
      message:
        "The configured Gemini API key could not be verified by the AI service. Please check GEMINI_API_KEY in Settings > Secrets.",
    });
  }

  if (errObj?.status === 503 || msg.includes("UNAVAILABLE")) {
    return res.status(503).json({
      error: "AI_OVERLOADED",
      message: "The AI model is experiencing temporary high demand. Please retry in a few seconds.",
    });
  }

  const safeDetail = msg
    .replace(/AIza[0-9A-Za-z_-]+/g, "[REDACTED]")
    .replace(/AQ\.[0-9A-Za-z._-]+/g, "[REDACTED]")
    .slice(0, 180);

  return res.status(502).json({
    error: "AI_REQUEST_FAILED",
    message: `Unable to complete the AI analysis right now (${errObj?.status || "upstream error"}: ${safeDetail}). Please try again shortly.`,
  });
}

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    aiConfigured: isGeminiConfigured(),
    timestamp: new Date().toISOString(),
  });
});

app.post("/api/ai/scan-message", async (req: Request, res: Response) => {
  try {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message) {
      return res.status(400).json({ error: "INVALID_INPUT", message: "Please enter a message to scan." });
    }
    if (message.length > 4000) {
      return res
        .status(400)
        .json({ error: "INPUT_TOO_LONG", message: "Message must be 4,000 characters or fewer." });
    }
    const result = await analyzeScamMessageWithAI(message);
    return res.json(result);
  } catch (error) {
    return handleGeminiError(res, error);
  }
});

app.post("/api/ai/detective", async (req: Request, res: Response) => {
  try {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message) {
      return res.status(400).json({ error: "INVALID_INPUT", message: "Please describe a situation first." });
    }
    if (message.length > 2500) {
      return res
        .status(400)
        .json({ error: "INPUT_TOO_LONG", message: "Description must be 2,500 characters or fewer." });
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const cleanHistory: ChatTurnInput[] = rawHistory
      .filter(
        (item: unknown): item is { role: string; text: string } =>
          Boolean(item) &&
          typeof item === "object" &&
          ("role" in (item as object)) &&
          ("text" in (item as object))
      )
      .slice(-8)
      .map((item: { role: string; text: string }) => ({
        role: item.role === "model" ? ("model" as const) : ("user" as const),
        text: String(item.text).slice(0, 1500),
      }));

    const result = await askFraudDetectiveWithAI(cleanHistory, message);
    return res.json(result);
  } catch (error) {
    return handleGeminiError(res, error);
  }
});

app.post("/api/ai/explain-transaction", async (req: Request, res: Response) => {
  try {
    const body = req.body;
    if (!body || typeof body !== "object") {
      return res.status(400).json({ error: "INVALID_INPUT", message: "Transaction payload is required." });
    }

    const amountInr = Number(body.amountInr);
    if (!Number.isFinite(amountInr) || amountInr <= 0 || amountInr > 100000000) {
      return res.status(400).json({ error: "INVALID_INPUT", message: "Valid transaction amount is required." });
    }

    const triggeredFactors = Array.isArray(body.triggeredFactors)
      ? body.triggeredFactors
          .filter((f: unknown): f is string => typeof f === "string")
          .slice(0, 10)
          .map((f: string) => f.slice(0, 120))
      : [];

    const result = await explainTransactionWithAI({
      amountInr,
      type: String(body.type || "UPI").slice(0, 40),
      time: String(body.time || "12:00").slice(0, 20),
      location: String(body.location || "Unknown").slice(0, 80),
      isNewLocation: Boolean(body.isNewLocation),
      isNewDevice: Boolean(body.isNewDevice),
      recentTxCount10m: Math.max(0, Math.min(100, Number(body.recentTxCount10m) || 0)),
      isUnusualAmount: Boolean(body.isUnusualAmount),
      description: typeof body.description === "string" ? body.description.slice(0, 140) : undefined,
      score: Math.max(0, Math.min(100, Number(body.score) || 0)),
      category: String(body.category || "Low Risk").slice(0, 30),
      triggeredFactors,
    });

    return res.json(result);
  } catch (error) {
    return handleGeminiError(res, error);
  }
});

function sanitizeDisputeBody(body: Record<string, unknown>) {
  const availableEvidence = Array.isArray(body.availableEvidence)
    ? body.availableEvidence
        .filter(
          (item): item is { label: string; notes?: string } =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof (item as { label?: unknown }).label === "string"
        )
        .slice(0, 12)
        .map((item) => ({
          label: item.label.slice(0, 120),
          notes: typeof item.notes === "string" ? item.notes.slice(0, 300) : "",
        }))
    : [];

  const missingEvidence = Array.isArray(body.missingEvidence)
    ? body.missingEvidence
        .filter((m): m is string => typeof m === "string" && m.trim().length > 0)
        .slice(0, 12)
        .map((m) => m.slice(0, 120))
    : [];

  return {
    disputeId: String(body.disputeId || "DSP-DEMO").slice(0, 60),
    transactionId: String(body.transactionId || "TXN-DEMO").slice(0, 60),
    amountInr: Math.max(1, Math.min(100000000, Number(body.amountInr) || 1)),
    transactionDate: String(body.transactionDate || "").slice(0, 30),
    disputeDate: String(body.disputeDate || "").slice(0, 30),
    paymentMethod: String(body.paymentMethod || "UPI").slice(0, 40),
    reason: String(body.reason || "Other").slice(0, 80),
    communicationStatus: String(body.communicationStatus || "").slice(0, 240),
    productDescription: String(body.productDescription || "").slice(0, 300),
    deliveryStatus: String(body.deliveryStatus || "").slice(0, 240),
    refundStatus: String(body.refundStatus || "").slice(0, 240),
    merchantNotes: String(body.merchantNotes || "").slice(0, 800),
    availableEvidence,
    missingEvidence,
  };
}

app.post("/api/ai/explain-evidence", async (req: Request, res: Response) => {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ error: "INVALID_INPUT", message: "Dispute payload is required." });
    }
    const clean = sanitizeDisputeBody(req.body as Record<string, unknown>);
    const result = await explainDisputeEvidenceWithAI(clean);
    return res.json(result);
  } catch (error) {
    return handleGeminiError(res, error);
  }
});

app.post("/api/ai/draft-dispute", async (req: Request, res: Response) => {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ error: "INVALID_INPUT", message: "Dispute payload is required." });
    }
    const clean = sanitizeDisputeBody(req.body as Record<string, unknown>);
    const result = await draftDisputeResponseWithAI(clean);
    return res.json(result);
  } catch (error) {
    return handleGeminiError(res, error);
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FraudLens server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
