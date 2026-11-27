import { useMemo, useState, FormEvent } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Edit3,
  FileText,
  Info,
  Loader2,
  RefreshCw,
  Scale,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  AuditEventType,
  DisputeHistoryEntry,
  DisputeReason,
  DisputeRecord,
  DisputeTimelineEvent,
  EvidenceStatus,
  TransactionType,
} from "../types/fraudlens";
import {
  buildDefaultTimeline,
  buildEvidenceChecklistForReason,
  DISPUTE_REASONS,
  evaluateDisputeCompleteness,
  SAMPLE_DISPUTE_PRESETS,
} from "../utils/disputeEngine";
import {
  draftDisputeResponseAI,
  explainDisputeEvidenceAI,
} from "../utils/aiClient";
import { RiskScoreGauge } from "./Charts";
import { DisputeTimeline } from "./DisputeTimeline";
import { EvidenceChecklist } from "./EvidenceChecklist";
import { StatCard } from "./StatCard";

interface DisputeDeskProps {
  disputes: DisputeRecord[];
  onSaveDispute: (record: DisputeRecord, isNew: boolean) => void;
  onDeleteDispute: (id: string) => void;
  onSaveToHistory: (entry: DisputeHistoryEntry) => void;
  onLogAudit: (eventType: AuditEventType, recordId: string, summary: string) => void;
  onNotify: (title: string, description: string, variant?: "success" | "warning" | "error" | "info") => void;
}

const PAYMENT_METHODS: TransactionType[] = [
  "UPI",
  "Debit Card",
  "Credit Card",
  "Bank Transfer",
  "Digital Wallet",
];

function createBlankDisputeForm() {
  const reason: DisputeReason = "Product not received";
  return {
    id: "",
    disputeId: `DSP-2026-${Math.floor(4200 + Math.random() * 5700)}`,
    transactionId: `TXN-${Math.floor(900000 + Math.random() * 90000)}`,
    amountInr: 12500,
    transactionDate: "2026-11-18",
    disputeDate: "2026-11-26",
    paymentMethod: "Credit Card" as TransactionType,
    reason,
    communicationStatus: "Awaiting customer reply",
    productDescription: "",
    deliveryStatus: "Shipped via courier",
    refundStatus: "No refund issued",
    merchantNotes: "",
  };
}

export function DisputeDesk({
  disputes,
  onSaveDispute,
  onDeleteDispute,
  onSaveToHistory,
  onLogAudit,
  onNotify,
}: DisputeDeskProps) {
  const [sampleCursor, setSampleCursor] = useState(0);
  const initialActive = disputes[0] || null;

  const [activeId, setActiveId] = useState<string | null>(initialActive?.id ?? null);
  const [form, setForm] = useState(() =>
    initialActive
      ? {
          id: initialActive.id,
          disputeId: initialActive.disputeId,
          transactionId: initialActive.transactionId,
          amountInr: initialActive.amountInr,
          transactionDate: initialActive.transactionDate,
          disputeDate: initialActive.disputeDate,
          paymentMethod: initialActive.paymentMethod,
          reason: initialActive.reason,
          communicationStatus: initialActive.communicationStatus,
          productDescription: initialActive.productDescription,
          deliveryStatus: initialActive.deliveryStatus,
          refundStatus: initialActive.refundStatus,
          merchantNotes: initialActive.merchantNotes,
        }
      : createBlankDisputeForm()
  );

  const [checklist, setChecklist] = useState(() =>
    initialActive
      ? initialActive.evidenceChecklist
      : buildEvidenceChecklistForReason(form.reason)
  );
  const [timeline, setTimeline] = useState<DisputeTimelineEvent[]>(() =>
    initialActive
      ? initialActive.timeline
      : buildDefaultTimeline(
          form.transactionDate,
          form.disputeDate,
          form.communicationStatus,
          form.deliveryStatus,
          form.refundStatus
        )
  );
  const [aiExplanation, setAiExplanation] = useState(
    initialActive?.aiEvidenceExplanation ?? null
  );
  const [responseDraft, setResponseDraft] = useState(
    initialActive?.responseDraft ?? ""
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [aiExplainLoading, setAiExplainLoading] = useState(false);
  const [aiDraftLoading, setAiDraftLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);

  // History table filters
  const [historySearch, setHistorySearch] = useState("");
  const [reasonFilter, setReasonFilter] = useState<"All" | DisputeReason>("All");
  const [evidenceFilter, setEvidenceFilter] = useState<"All" | "complete" | "missing">("All");

  const assessment = useMemo(
    () => evaluateDisputeCompleteness(checklist),
    [checklist]
  );

  const overviewStats = useMemo(() => {
    let openCount = 0;
    let completeCount = 0;
    let missingCount = 0;

    disputes.forEach((d) => {
      const a = evaluateDisputeCompleteness(d.evidenceChecklist);
      if (d.status === "Open") openCount++;
      if (a.completenessPct >= 80) completeCount++;
      else missingCount++;
    });

    return {
      total: disputes.length,
      openCount,
      completeCount,
      missingCount,
    };
  }, [disputes]);

  const filteredDisputes = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return disputes.filter((d) => {
      if (reasonFilter !== "All" && d.reason !== reasonFilter) return false;
      const a = evaluateDisputeCompleteness(d.evidenceChecklist);
      if (evidenceFilter === "complete" && a.completenessPct < 80) return false;
      if (evidenceFilter === "missing" && a.completenessPct >= 80) return false;
      if (q) {
        const hay = `${d.disputeId} ${d.transactionId} ${d.reason} ${d.productDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [disputes, historySearch, reasonFilter, evidenceFilter]);

  const buildCurrentRecord = (overrideId?: string): DisputeRecord => {
    const id = overrideId || activeId || `dsp-${Date.now()}`;
    const existing = disputes.find((d) => d.id === id);
    const now = new Date().toISOString();
    return {
      id,
      disputeId: form.disputeId.trim() || `DSP-${Date.now()}`,
      transactionId: form.transactionId.trim() || `TXN-${Date.now()}`,
      amountInr: Math.max(1, Number(form.amountInr) || 1),
      transactionDate: form.transactionDate,
      disputeDate: form.disputeDate,
      paymentMethod: form.paymentMethod,
      reason: form.reason,
      communicationStatus: form.communicationStatus.trim(),
      productDescription: form.productDescription.trim(),
      deliveryStatus: form.deliveryStatus.trim(),
      refundStatus: form.refundStatus.trim(),
      merchantNotes: form.merchantNotes.trim(),
      status: responseDraft.trim()
        ? "Draft Prepared"
        : assessment.completenessPct >= 80
        ? "Reviewed"
        : "Open",
      evidenceChecklist: checklist,
      timeline,
      aiEvidenceExplanation: aiExplanation ?? undefined,
      responseDraft: responseDraft || undefined,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      isDemo: existing?.isDemo ?? false,
    };
  };

  const handleReasonChange = (nextReason: DisputeReason) => {
    setForm((f) => ({ ...f, reason: nextReason }));
    setChecklist((prev) => buildEvidenceChecklistForReason(nextReason, prev));
  };

  const handleAnalyzeDispute = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.disputeId.trim() || !form.transactionId.trim()) {
      setFormError("Dispute ID and Transaction ID are required.");
      return;
    }
    if (!Number.isFinite(form.amountInr) || form.amountInr <= 0) {
      setFormError("Transaction amount must be greater than ₹0.");
      return;
    }

    const isNew = !activeId || !disputes.some((d) => d.id === activeId);
    const id = isNew ? `dsp-${Date.now()}` : activeId!;
    const record = buildCurrentRecord(id);
    record.isDemo = false;

    setActiveId(id);
    onSaveDispute(record, isNew);

    const histEntry: DisputeHistoryEntry = {
      id: `hist-dsp-${Date.now()}`,
      entryType: "dispute",
      createdAt: new Date().toISOString(),
      riskScore: 100 - assessment.completenessPct,
      riskCategory:
        assessment.completenessPct >= 80
          ? "Low Risk"
          : assessment.completenessPct >= 45
          ? "Moderate Risk"
          : "High Risk",
      summary: `${record.disputeId} (${record.reason}) · ₹${record.amountInr.toLocaleString("en-IN")} · ${assessment.completenessPct}% evidence complete.`,
      disputeId: record.disputeId,
      reason: record.reason,
      amountInr: record.amountInr,
      completenessPct: assessment.completenessPct,
      isDemo: false,
    };
    onSaveToHistory(histEntry);
    onLogAudit(
      isNew ? "Dispute created" : "Dispute analyzed",
      record.disputeId,
      `${record.reason} · ${assessment.completenessPct}% evidence completeness (${record.status}).`
    );
    onNotify(
      `Dispute ${isNew ? "Created" : "Analyzed"}: ${record.disputeId}`,
      `${assessment.completenessPct}% evidence complete — ${assessment.decisionLabel}`,
      assessment.completenessPct >= 80 ? "success" : "info"
    );
  };

  const handleLoadSample = () => {
    const preset = SAMPLE_DISPUTE_PRESETS[sampleCursor % SAMPLE_DISPUTE_PRESETS.length];
    setSampleCursor((c) => c + 1);
    setActiveId(null);
    setForm({
      id: "",
      disputeId: preset.disputeId,
      transactionId: preset.transactionId,
      amountInr: preset.amountInr,
      transactionDate: preset.transactionDate,
      disputeDate: preset.disputeDate,
      paymentMethod: preset.paymentMethod,
      reason: preset.reason,
      communicationStatus: preset.communicationStatus,
      productDescription: preset.productDescription,
      deliveryStatus: preset.deliveryStatus,
      refundStatus: preset.refundStatus,
      merchantNotes: preset.merchantNotes,
    });
    setChecklist(preset.evidenceChecklist.map((item) => ({ ...item })));
    setTimeline(preset.timeline.map((ev) => ({ ...ev })));
    setAiExplanation(null);
    setResponseDraft("");
    setFormError(null);
    setAiError(null);
    onNotify("Sample dispute loaded", `${preset.disputeId} (${preset.reason}) ready to inspect.`, "info");
  };

  const handleSelectDispute = (record: DisputeRecord) => {
    setActiveId(record.id);
    setForm({
      id: record.id,
      disputeId: record.disputeId,
      transactionId: record.transactionId,
      amountInr: record.amountInr,
      transactionDate: record.transactionDate,
      disputeDate: record.disputeDate,
      paymentMethod: record.paymentMethod,
      reason: record.reason,
      communicationStatus: record.communicationStatus,
      productDescription: record.productDescription,
      deliveryStatus: record.deliveryStatus,
      refundStatus: record.refundStatus,
      merchantNotes: record.merchantNotes,
    });
    setChecklist(record.evidenceChecklist.map((i) => ({ ...i })));
    setTimeline(record.timeline.map((t) => ({ ...t })));
    setAiExplanation(record.aiEvidenceExplanation ?? null);
    setResponseDraft(record.responseDraft ?? "");
    setAiError(null);
    setFormError(null);
  };

  const persistChecklistOrTimeline = (
    nextChecklist = checklist,
    nextTimeline = timeline,
    nextDraft = responseDraft,
    nextExplain = aiExplanation
  ) => {
    if (!activeId || !disputes.some((d) => d.id === activeId)) return;
    const existing = disputes.find((d) => d.id === activeId);
    if (!existing) return;
    const nextAssess = evaluateDisputeCompleteness(nextChecklist);
    onSaveDispute(
      {
        ...existing,
        evidenceChecklist: nextChecklist,
        timeline: nextTimeline,
        responseDraft: nextDraft || undefined,
        aiEvidenceExplanation: nextExplain ?? undefined,
        status: nextDraft.trim()
          ? "Draft Prepared"
          : nextAssess.completenessPct >= 80
          ? "Reviewed"
          : "Open",
        updatedAt: new Date().toISOString(),
      },
      false
    );
  };

  const handleChecklistStatus = (id: string, status: EvidenceStatus) => {
    const next = checklist.map((item) => (item.id === id ? { ...item, status } : item));
    setChecklist(next);
    persistChecklistOrTimeline(next);
    onLogAudit(
      "Evidence checklist updated",
      form.disputeId,
      `Updated "${checklist.find((i) => i.id === id)?.label}" to ${status}.`
    );
  };

  const handleChecklistNotes = (id: string, notes: string) => {
    const next = checklist.map((item) => (item.id === id ? { ...item, notes } : item));
    setChecklist(next);
    persistChecklistOrTimeline(next);
  };

  const handleExplainEvidenceAI = async () => {
    setAiExplainLoading(true);
    setAiError(null);
    try {
      const record = buildCurrentRecord();
      const res = await explainDisputeEvidenceAI(record);
      setAiExplanation(res);
      persistChecklistOrTimeline(checklist, timeline, responseDraft, res);
      onNotify("Evidence analysis ready", "Review the structured AI evidence notes.", "success");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "AI evidence explanation unavailable.");
    } finally {
      setAiExplainLoading(false);
    }
  };

  const handleDraftResponseAI = async () => {
    setAiDraftLoading(true);
    setAiError(null);
    try {
      const record = buildCurrentRecord();
      const res = await draftDisputeResponseAI(record);
      setResponseDraft(res.draft);
      persistChecklistOrTimeline(checklist, timeline, res.draft, aiExplanation);
      onLogAudit(
        "Response draft generated",
        record.disputeId,
        `Generated editable AI response draft (${assessment.completenessPct}% evidence complete).`
      );
      onNotify(
        "Dispute draft generated",
        "Review placeholders and verify every fact before external submission.",
        "success"
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "AI response drafting unavailable.");
    } finally {
      setAiDraftLoading(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!responseDraft.trim()) return;
    try {
      await navigator.clipboard.writeText(responseDraft);
      setCopiedDraft(true);
      onNotify("Draft copied", "Dispute response draft copied to clipboard.", "success");
      window.setTimeout(() => setCopiedDraft(false), 2000);
    } catch {
      onNotify("Copy failed", "Please select and copy the draft text manually.", "warning");
    }
  };

  return (
    <div className="space-y-6">
      {/* Dispute Overview KPI Cards */}
      <section aria-label="Dispute overview" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Disputes Analyzed"
          value={overviewStats.total}
          detail="Simulated & entered merchant cases"
          icon={Scale}
          tone="neutral"
        />
        <StatCard
          label="Open Disputes"
          value={overviewStats.openCount}
          detail="Awaiting review or draft"
          icon={FileText}
          tone="yellow"
        />
        <StatCard
          label="Evidence Complete (80%+)"
          value={overviewStats.completeCount}
          detail="Relatively complete checklists"
          icon={CheckCircle2}
          tone="sage"
        />
        <StatCard
          label="Evidence Missing"
          value={overviewStats.missingCount}
          detail="Additional records recommended"
          icon={AlertCircle}
          tone="coral"
        />
      </section>

      {/* Main Split: Dispute Form & Checklist vs Completeness, AI & Draft */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Dispute Details + Evidence Checklist + Timeline */}
        <div className="xl:col-span-7 space-y-6">
          <form
            onSubmit={handleAnalyzeDispute}
            className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  {activeId ? `Editing Dispute · ${form.disputeId}` : "Create or Analyze Dispute"}
                </h2>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
                  Enter simulated dispute details only—never input real card numbers or customer PII.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="px-3 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6] dark:bg-[#212E26] hover:bg-[#EAE4D4] text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] whitespace-nowrap"
                >
                  Load Sample Dispute
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const blank = createBlankDisputeForm();
                    setActiveId(null);
                    setForm(blank);
                    setChecklist(buildEvidenceChecklistForReason(blank.reason));
                    setTimeline(
                      buildDefaultTimeline(
                        blank.transactionDate,
                        blank.disputeDate,
                        blank.communicationStatus,
                        blank.deliveryStatus,
                        blank.refundStatus
                      )
                    );
                    setAiExplanation(null);
                    setResponseDraft("");
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] text-xs font-medium text-[#77776C] hover:text-[#25352B] dark:hover:text-[#F1EDE2] whitespace-nowrap"
                >
                  New Case
                </button>
              </div>
            </div>

            {formError && (
              <div className="rounded-xl border border-[#E2B5B0] bg-[#FAE9E6] dark:bg-[#3A211F] px-3.5 py-2.5 text-xs text-[#B0453A] dark:text-[#E28075]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Dispute ID</label>
                <input
                  type="text"
                  value={form.disputeId}
                  onChange={(e) => setForm((f) => ({ ...f, disputeId: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Transaction ID</label>
                <input
                  type="text"
                  value={form.transactionId}
                  onChange={(e) => setForm((f) => ({ ...f, transactionId: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Amount (INR)</label>
                <input
                  type="number"
                  min={1}
                  value={form.amountInr || ""}
                  onChange={(e) => setForm((f) => ({ ...f, amountInr: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-xs font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Transaction Date</label>
                <input
                  type="date"
                  value={form.transactionDate}
                  onChange={(e) => setForm((f) => ({ ...f, transactionDate: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Dispute Date</label>
                <input
                  type="date"
                  value={form.disputeDate}
                  onChange={(e) => setForm((f) => ({ ...f, disputeDate: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono-tabular rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Payment Method</label>
                <select
                  value={form.paymentMethod}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, paymentMethod: e.target.value as TransactionType }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Dispute Reason</label>
                <select
                  value={form.reason}
                  onChange={(e) => handleReasonChange(e.target.value as DisputeReason)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                >
                  {DISPUTE_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Customer Communication Status</label>
                <input
                  type="text"
                  value={form.communicationStatus}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, communicationStatus: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Delivery / Fulfillment Status</label>
                <input
                  type="text"
                  value={form.deliveryStatus}
                  onChange={(e) => setForm((f) => ({ ...f, deliveryStatus: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Refund Status</label>
                <input
                  type="text"
                  value={form.refundStatus}
                  onChange={(e) => setForm((f) => ({ ...f, refundStatus: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Product or Service Description</label>
              <input
                type="text"
                value={form.productDescription}
                onChange={(e) =>
                  setForm((f) => ({ ...f, productDescription: e.target.value }))
                }
                placeholder="e.g., Online workshop enrollment or hardware accessory order"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Merchant Notes</label>
              <textarea
                rows={2}
                value={form.merchantNotes}
                onChange={(e) => setForm((f) => ({ ...f, merchantNotes: e.target.value }))}
                placeholder="Internal context about fulfillment, policies, or verified facts..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Scale className="w-4 h-4" />
              <span>Analyze Dispute</span>
            </button>
          </form>

          {/* Evidence Checklist */}
          <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  Evidence Checklist · {form.reason}
                </h3>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                  Mark each item Available, Missing, or Not applicable to recalculate readiness.
                </p>
              </div>
              <span className="text-xs font-mono-tabular font-semibold text-[#315C43] dark:text-[#98C4A3]">
                {assessment.completenessPct}%
              </span>
            </div>

            <EvidenceChecklist
              items={checklist}
              onChangeStatus={handleChecklistStatus}
              onChangeNotes={handleChecklistNotes}
            />
          </section>

          {/* Editable Dispute Timeline */}
          <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                Dispute Timeline
              </h3>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                Organize chronological milestones from entered details or add custom events.
              </p>
            </div>

            <DisputeTimeline
              events={timeline}
              onAddEvent={(ev) => {
                const next = [...timeline, ev];
                setTimeline(next);
                persistChecklistOrTimeline(checklist, next);
              }}
              onUpdateEvent={(id, patch) => {
                const next = timeline.map((t) => (t.id === id ? { ...t, ...patch } : t));
                setTimeline(next);
                persistChecklistOrTimeline(checklist, next);
              }}
              onDeleteEvent={(id) => {
                const next = timeline.filter((t) => t.id !== id);
                setTimeline(next);
                persistChecklistOrTimeline(checklist, next);
              }}
            />
          </section>
        </div>

        {/* Right Column: Completeness Score, Decision Support, AI Tools & Editable Draft */}
        <div className="xl:col-span-5 space-y-6">
          {/* Completeness & Decision Support */}
          <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-[#EEE9DC] dark:border-[#25322A]">
              <RiskScoreGauge
                score={assessment.completenessPct}
                category={assessment.decisionLabel}
                size={132}
              />
              <div className="flex-1 text-center sm:text-left space-y-1.5">
                <p className="text-xs font-medium text-[#77776C] dark:text-[#A3AB9F]">
                  Evidence Completeness
                </p>
                <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  {assessment.decisionLabel}
                </h3>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                  {assessment.decisionReason}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <p className="font-semibold text-[#315C43] dark:text-[#98C4A3]">
                  Available ({assessment.availableCount})
                </p>
                {assessment.availableItems.length === 0 ? (
                  <p className="text-[#77776C]">None marked available yet.</p>
                ) : (
                  <ul className="space-y-1 text-[#25352B] dark:text-[#F1EDE2]">
                    {assessment.availableItems.map((i) => (
                      <li key={i.id}>• {i.label}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-1.5">
                <p className="font-semibold text-[#B0453A] dark:text-[#E28075]">
                  Missing ({assessment.missingCount})
                </p>
                {assessment.missingItems.length === 0 ? (
                  <p className="text-[#315C43] dark:text-[#98C4A3]">All applicable items ready.</p>
                ) : (
                  <ul className="space-y-1 text-[#58635B] dark:text-[#C4CDC0]">
                    {assessment.missingItems.map((i) => (
                      <li key={i.id}>• {i.label}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {assessment.missingRecommendations.length > 0 && (
              <div className="rounded-xl bg-[#F8E6A5]/45 dark:bg-[#2B2618] p-3.5 space-y-1.5 text-xs">
                <p className="font-semibold text-[#7A570F] dark:text-[#E7C968]">
                  Missing Evidence Recommendations
                </p>
                <ul className="space-y-1 text-[#25352B] dark:text-[#F1EDE2]">
                  {assessment.missingRecommendations.map((rec, idx) => (
                    <li key={idx}>• {rec}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="flex items-start gap-1.5 text-[11px] text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Decision support reflects documentation completeness only—not a probability of
                winning or a legal recommendation. Review carefully before acting.
              </span>
            </p>
          </section>

          {/* AI Actions */}
          <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                AI Dispute Assistance
              </h3>
              <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
                Strictly references only the evidence and facts you entered above.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={aiExplainLoading}
                onClick={handleExplainEvidenceAI}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8E6A5] dark:bg-[#38301B] hover:bg-[#E7C968]/80 text-[#5C410A] dark:text-[#F8E6A5] text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {aiExplainLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Explain Evidence with AI</span>
              </button>

              <button
                type="button"
                disabled={aiDraftLoading}
                onClick={handleDraftResponseAI}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {aiDraftLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Edit3 className="w-3.5 h-3.5" />
                )}
                <span>Draft Dispute Response</span>
              </button>
            </div>

            {aiError && (
              <div className="rounded-xl border border-[#E2D29B] bg-[#F8E6A5]/50 dark:bg-[#2B2618] p-3 text-xs text-[#7A570F] dark:text-[#E7C968]">
                {aiError}
              </div>
            )}

            {aiExplanation && (
              <div className="rounded-xl border border-[#DCE5D5] dark:border-[#2E4235] bg-[#DDE8D5]/30 dark:bg-[#223529]/50 p-4 space-y-2.5 text-xs">
                <p className="font-semibold text-[#315C43] dark:text-[#98C4A3]">
                  AI Evidence Explanation
                </p>
                <p className="text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                  <strong>Why this evidence matters:</strong> {aiExplanation.whyEvidenceMatters}
                </p>
                <p className="text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                  <strong>How available items relate:</strong> {aiExplanation.relationToReason}
                </p>
                <p className="text-[#58635B] dark:text-[#C4CDC0] leading-relaxed">
                  <strong>Missing items note:</strong> {aiExplanation.missingDocumentationNotes}
                </p>
                {aiExplanation.merchantReviewPoints.length > 0 && (
                  <ul className="space-y-1 text-[#25352B] dark:text-[#F1EDE2] pt-1">
                    {aiExplanation.merchantReviewPoints.map((pt, idx) => (
                      <li key={idx}>• {pt}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Editable Response Draft */}
            <div className="space-y-2.5 pt-2 border-t border-[#EEE9DC] dark:border-[#25322A]">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="dispute-draft-box" className="text-xs font-semibold">
                  Editable Dispute Response Draft
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={aiDraftLoading}
                    onClick={handleDraftResponseAI}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#315C43] dark:text-[#98C4A3] hover:underline disabled:opacity-50"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Regenerate</span>
                  </button>
                  <button
                    type="button"
                    disabled={!responseDraft.trim()}
                    onClick={handleCopyDraft}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E1DAC9] dark:border-[#2A3930] text-xs font-medium disabled:opacity-40"
                  >
                    {copiedDraft ? <Check className="w-3 h-3" /> : <ClipboardCopy className="w-3 h-3" />}
                    <span>{copiedDraft ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <textarea
                id="dispute-draft-box"
                rows={10}
                value={responseDraft}
                onChange={(e) => {
                  setResponseDraft(e.target.value);
                  persistChecklistOrTimeline(checklist, timeline, e.target.value);
                }}
                placeholder="Click 'Draft Dispute Response' to generate a structured factual template with placeholders for any missing evidence..."
                className="w-full rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] p-3.5 text-xs leading-relaxed text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
              />
              <p className="text-[11px] text-[#77776C] dark:text-[#A3AB9F]">
                Drafts are never submitted automatically and do not guarantee a successful dispute outcome.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Saved Dispute History */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              Dispute History
            </h3>
            <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
              Click any dispute to view or edit its checklist, timeline, and draft
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#77776C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search ID or product..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
              />
            </div>

            <select
              value={reasonFilter}
              onChange={(e) => setReasonFilter(e.target.value as "All" | DisputeReason)}
              className="px-3 py-1.5 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
            >
              <option value="All">All Reasons</option>
              {DISPUTE_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              value={evidenceFilter}
              onChange={(e) => setEvidenceFilter(e.target.value as "All" | "complete" | "missing")}
              className="px-3 py-1.5 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16]"
            >
              <option value="All">All Evidence Status</option>
              <option value="complete">Evidence Complete (80%+)</option>
              <option value="missing">Evidence Missing (&lt;80%)</option>
            </select>
          </div>
        </div>

        {filteredDisputes.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#77776C] dark:text-[#A3AB9F]">
            No disputes match the current filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E1DAC9] dark:border-[#2A3930] text-[#77776C] dark:text-[#A3AB9F]">
                  <th className="py-2.5 pr-3 font-medium">Dispute ID</th>
                  <th className="py-2.5 px-3 font-medium">Reason</th>
                  <th className="py-2.5 px-3 font-medium text-right">Amount</th>
                  <th className="py-2.5 px-3 font-medium">Method</th>
                  <th className="py-2.5 px-3 font-medium">Completeness</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
                {filteredDisputes.map((d) => {
                  const a = evaluateDisputeCompleteness(d.evidenceChecklist);
                  return (
                    <tr
                      key={d.id}
                      onClick={() => handleSelectDispute(d)}
                      className={`cursor-pointer transition-colors hover:bg-[#F5F1E6] dark:hover:bg-[#212E26] ${
                        activeId === d.id ? "bg-[#DDE8D5]/35 dark:bg-[#223529]/50" : ""
                      }`}
                    >
                      <td className="py-3 pr-3 font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                        {d.disputeId}
                        {d.isDemo && (
                          <span className="ml-1.5 text-[10px] font-normal text-[#77776C]">
                            (Sample)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[#25352B] dark:text-[#F1EDE2]">{d.reason}</td>
                      <td className="py-3 px-3 text-right font-mono-tabular font-semibold">
                        ₹{d.amountInr.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-3 text-[#77776C] dark:text-[#A3AB9F]">
                        {d.paymentMethod}
                      </td>
                      <td className="py-3 px-3 font-mono-tabular">
                        <span
                          className={
                            a.completenessPct >= 80
                              ? "text-[#315C43] dark:text-[#98C4A3] font-semibold"
                              : "text-[#9E7319] dark:text-[#E7C968] font-semibold"
                          }
                        >
                          {a.completenessPct}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#77776C] dark:text-[#A3AB9F]">{d.status}</td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteDispute(d.id);
                            if (activeId === d.id) setActiveId(null);
                          }}
                          aria-label={`Delete dispute ${d.disputeId}`}
                          className="p-1.5 rounded-lg text-[#77776C] hover:text-[#C2594E] hover:bg-[#FAE9E6] dark:hover:bg-[#3A211F]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
