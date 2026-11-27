import {
  DecisionSupportLabel,
  DisputeAssessment,
  DisputeReason,
  DisputeRecord,
  DisputeTimelineEvent,
  EvidenceItem,
} from "../types/fraudlens";

export const DISPUTE_REASONS: DisputeReason[] = [
  "Product not received",
  "Service not provided",
  "Duplicate transaction",
  "Credit not processed",
  "Unauthorized transaction",
  "Subscription-related dispute",
  "Other",
];

const CHECKLIST_TEMPLATES: Record<
  DisputeReason,
  Array<{ id: string; label: string; guidance: string }>
> = {
  "Product not received": [
    {
      id: "delivery_conf",
      label: "Delivery confirmation",
      guidance: "Courier confirmation showing delivery to the order address.",
    },
    {
      id: "tracking_info",
      label: "Tracking information",
      guidance: "Carrier tracking number and transit milestone log.",
    },
    {
      id: "shipping_details",
      label: "Shipping details",
      guidance: "Dispatch receipt, recipient address match, or pickup manifest.",
    },
    {
      id: "cust_comm",
      label: "Customer communication",
      guidance: "Emails or chat logs addressing shipping updates with the buyer.",
    },
    {
      id: "order_details",
      label: "Order details",
      guidance: "Itemized invoice and order confirmation record.",
    },
  ],
  "Service not provided": [
    {
      id: "service_records",
      label: "Service records",
      guidance: "Booking logs, session attendance, or access timestamps.",
    },
    {
      id: "completion_records",
      label: "Completion records",
      guidance: "Signed delivery note, milestone sign-off, or usage proof.",
    },
    {
      id: "cust_comm",
      label: "Customer communication",
      guidance: "Support threads or onboarding messages with the customer.",
    },
    {
      id: "service_agreement",
      label: "Service agreement",
      guidance: "Terms of service or scope agreed upon at checkout.",
    },
    {
      id: "supporting_docs",
      label: "Relevant supporting documentation",
      guidance: "System logs, deliverables, or appointment confirmations.",
    },
  ],
  "Credit not processed": [
    {
      id: "refund_records",
      label: "Refund records",
      guidance: "Credit note, refund ARN, or reversal reference ID.",
    },
    {
      id: "refund_status",
      label: "Refund status",
      guidance: "Timestamped settlement or processor refund confirmation.",
    },
    {
      id: "cust_comm",
      label: "Customer communication",
      guidance: "Notification sent to customer regarding refund timeline or policy.",
    },
    {
      id: "tx_history",
      label: "Transaction history",
      guidance: "Original payment capture and adjustment ledger entries.",
    },
  ],
  "Duplicate transaction": [
    {
      id: "tx_records",
      label: "Transaction records",
      guidance: "Distinct authorization/settlement records for each charge.",
    },
    {
      id: "order_records",
      label: "Order records",
      guidance: "Separate order IDs or itemized receipts demonstrating distinct purchases.",
    },
    {
      id: "payment_timestamps",
      label: "Payment timestamps",
      guidance: "Exact timestamps showing separate customer checkouts or sessions.",
    },
    {
      id: "tx_refs",
      label: "Relevant transaction references",
      guidance: "Gateway reference IDs or refund proof if duplicate was already reversed.",
    },
  ],
  "Subscription-related dispute": [
    {
      id: "sub_terms",
      label: "Subscription terms",
      guidance: "Checkout disclosure showing recurring billing cadence and renewal terms.",
    },
    {
      id: "cancel_records",
      label: "Cancellation records",
      guidance: "Logs confirming whether cancellation was requested prior to renewal.",
    },
    {
      id: "cust_notif",
      label: "Customer notifications",
      guidance: "Pre-renewal reminder or billing confirmation emails.",
    },
    {
      id: "billing_records",
      label: "Billing records",
      guidance: "Prior invoice history and active usage after renewal date.",
    },
    {
      id: "cust_comm",
      label: "Customer communication",
      guidance: "Any support messages regarding plan changes or billing questions.",
    },
  ],
  "Unauthorized transaction": [
    {
      id: "payment_records",
      label: "Relevant payment records",
      guidance: "Order summary, billing details, and payment confirmation reference.",
    },
    {
      id: "cust_comm",
      label: "Customer communication",
      guidance: "Account correspondence or prior verified orders with the customer.",
    },
    {
      id: "auth_records",
      label: "Available authentication or verification records",
      guidance: "3DS/OTP completion indicator, AVS/CVV match, or device login confirmation.",
    },
    {
      id: "other_records",
      label: "Any other appropriate records",
      guidance: "Delivery to verified address or account activity matching prior history.",
    },
  ],
  Other: [
    {
      id: "order_invoice",
      label: "Order and payment invoice",
      guidance: "Itemized checkout summary and payment reference.",
    },
    {
      id: "cust_comm",
      label: "Customer communication",
      guidance: "Relevant messages exchanged before or after the dispute.",
    },
    {
      id: "fulfillment_proof",
      label: "Fulfillment or service proof",
      guidance: "Delivery, access, or refund records supporting your account of events.",
    },
    {
      id: "policy_terms",
      label: "Merchant policy disclosure",
      guidance: "Applicable return, refund, or service terms shown at purchase.",
    },
  ],
};

export function buildEvidenceChecklistForReason(
  reason: DisputeReason,
  existing?: EvidenceItem[]
): EvidenceItem[] {
  const templates = CHECKLIST_TEMPLATES[reason] || CHECKLIST_TEMPLATES.Other;
  const existingMap = new Map((existing || []).map((item) => [item.id, item]));

  return templates.map((tpl) => {
    const prev = existingMap.get(tpl.id);
    return {
      id: tpl.id,
      label: tpl.label,
      guidance: tpl.guidance,
      status: prev ? prev.status : "Missing",
      notes: prev ? prev.notes : "",
    };
  });
}

export function evaluateDisputeCompleteness(
  checklist: EvidenceItem[]
): DisputeAssessment {
  const applicable = checklist.filter((item) => item.status !== "Not applicable");
  const availableItems = applicable.filter((item) => item.status === "Available");
  const missingItems = applicable.filter((item) => item.status === "Missing");

  const applicableCount = applicable.length;
  const availableCount = availableItems.length;
  const missingCount = missingItems.length;

  const completenessPct =
    applicableCount === 0
      ? 100
      : Math.round((availableCount / applicableCount) * 100);

  let decisionLabel: DecisionSupportLabel;
  let decisionReason: string;

  if (completenessPct >= 80 && missingCount <= 1) {
    decisionLabel = "Evidence appears relatively complete.";
    decisionReason = `${availableCount} of ${applicableCount} applicable checklist items are marked available. Review dates, amounts, and consistency before preparing your final submission.`;
  } else if (completenessPct >= 45) {
    decisionLabel = "Additional evidence recommended.";
    decisionReason = `${missingCount} applicable item${missingCount === 1 ? " is" : "s are"} currently marked missing (${completenessPct}% complete). Gathering the remaining documentation can make your response clearer.`;
  } else {
    decisionLabel = "Evidence is insufficient for a confident assessment.";
    decisionReason = `Only ${availableCount} of ${applicableCount} applicable items are marked available (${completenessPct}%). Locate supporting fulfillment or communication records before deciding how to proceed.`;
  }

  const missingRecommendations = missingItems.map(
    (item) => `Gather ${item.label.toLowerCase()}: ${item.guidance}`
  );

  const evidenceSummary =
    applicableCount === 0
      ? "All checklist items are marked not applicable."
      : `${availableCount} available, ${missingCount} missing out of ${applicableCount} applicable items (${completenessPct}%).`;

  return {
    completenessPct,
    applicableCount,
    availableCount,
    missingCount,
    availableItems,
    missingItems,
    decisionLabel,
    decisionReason,
    missingRecommendations,
    evidenceSummary,
  };
}

export function buildDefaultTimeline(
  txDate: string,
  disputeDate: string,
  communicationStatus: string,
  deliveryStatus: string,
  refundStatus: string
): DisputeTimelineEvent[] {
  return [
    {
      id: "tl-tx-created",
      title: "Transaction created",
      date: txDate || "2026-11-18",
      detail: "Customer completed initial payment checkout.",
    },
    {
      id: "tl-fulfillment",
      title: "Product delivery or service completion",
      date: txDate || "2026-11-19",
      detail: `Fulfillment status: ${deliveryStatus}`,
    },
    {
      id: "tl-comm",
      title: "Customer communication",
      date: disputeDate || "2026-11-21",
      detail: `Communication status: ${communicationStatus}`,
    },
    {
      id: "tl-refund",
      title: "Refund status check",
      date: disputeDate || "2026-11-22",
      detail: `Refund status: ${refundStatus}`,
    },
    {
      id: "tl-dispute",
      title: "Dispute received",
      date: disputeDate || "2026-11-24",
      detail: "Simulated dispute case logged in Dispute Desk.",
    },
  ];
}

export const SAMPLE_DISPUTE_PRESETS: Array<Omit<DisputeRecord, "id" | "createdAt" | "updatedAt">> = [
  {
    disputeId: "DSP-2026-4108",
    transactionId: "TXN-884920",
    amountInr: 14850,
    transactionDate: "2026-11-12",
    disputeDate: "2026-11-23",
    paymentMethod: "Credit Card",
    reason: "Product not received",
    communicationStatus: "Customer contacted support once; tracking link shared",
    productDescription: "Ergonomic desk lamp and stand (Order #ORD-9102)",
    deliveryStatus: "Delivered per courier scan on 2026-11-16",
    refundStatus: "No refund issued",
    merchantNotes: "Courier tracking shows signed doorstep delivery; awaiting photo POD from carrier.",
    status: "Reviewed",
    evidenceChecklist: [
      {
        id: "delivery_conf",
        label: "Delivery confirmation",
        guidance: "Courier confirmation showing delivery to the order address.",
        status: "Available",
        notes: "Carrier portal shows delivered on 2026-11-16 at 14:22.",
      },
      {
        id: "tracking_info",
        label: "Tracking information",
        guidance: "Carrier tracking number and transit milestone log.",
        status: "Available",
        notes: "AWB #BD-44810291 transit scan log exported.",
      },
      {
        id: "shipping_details",
        label: "Shipping details",
        guidance: "Dispatch receipt, recipient address match, or pickup manifest.",
        status: "Missing",
        notes: "",
      },
      {
        id: "cust_comm",
        label: "Customer communication",
        guidance: "Emails or chat logs addressing shipping updates with the buyer.",
        status: "Available",
        notes: "Support ticket #SUP-312 sent tracking link on 2026-11-17.",
      },
      {
        id: "order_details",
        label: "Order details",
        guidance: "Itemized invoice and order confirmation record.",
        status: "Available",
        notes: "Invoice #INV-9102 matching checkout billing city.",
      },
    ],
    timeline: [
      {
        id: "tl-1",
        title: "Transaction created",
        date: "2026-11-12",
        detail: "Order #ORD-9102 placed for ₹14,850 via Credit Card.",
      },
      {
        id: "tl-2",
        title: "Product delivery or service completion",
        date: "2026-11-16",
        detail: "Courier marked parcel delivered.",
      },
      {
        id: "tl-3",
        title: "Customer communication",
        date: "2026-11-17",
        detail: "Merchant shared tracking details via email.",
      },
      {
        id: "tl-4",
        title: "Dispute received",
        date: "2026-11-23",
        detail: "Reason logged: Product not received.",
      },
      {
        id: "tl-5",
        title: "Evidence collected",
        date: "2026-11-24",
        detail: "4 of 5 checklist items gathered.",
      },
    ],
    isDemo: true,
  },
  {
    disputeId: "DSP-2026-4192",
    transactionId: "TXN-891044",
    amountInr: 4999,
    transactionDate: "2026-11-05",
    disputeDate: "2026-11-24",
    paymentMethod: "UPI",
    reason: "Subscription-related dispute",
    communicationStatus: "No prior cancellation email found",
    productDescription: "Annual productivity workspace plan (Demo SaaS)",
    deliveryStatus: "Active account logins recorded after renewal",
    refundStatus: "Not requested prior to dispute",
    merchantNotes: "Customer renewed automatically after 7-day email notice; checking cancellation portal logs.",
    status: "Open",
    evidenceChecklist: [
      {
        id: "sub_terms",
        label: "Subscription terms",
        guidance: "Checkout disclosure showing recurring billing cadence and renewal terms.",
        status: "Available",
        notes: "Checkout checkbox log for annual auto-renewal.",
      },
      {
        id: "cancel_records",
        label: "Cancellation records",
        guidance: "Logs confirming whether cancellation was requested prior to renewal.",
        status: "Missing",
        notes: "",
      },
      {
        id: "cust_notif",
        label: "Customer notifications",
        guidance: "Pre-renewal reminder or billing confirmation emails.",
        status: "Available",
        notes: "Reminder email dispatched 7 days before renewal.",
      },
      {
        id: "billing_records",
        label: "Billing records",
        guidance: "Prior invoice history and active usage after renewal date.",
        status: "Missing",
        notes: "",
      },
      {
        id: "cust_comm",
        label: "Customer communication",
        guidance: "Any support messages regarding plan changes or billing questions.",
        status: "Missing",
        notes: "",
      },
    ],
    timeline: [
      {
        id: "tl-s1",
        title: "Transaction created",
        date: "2026-11-05",
        detail: "Annual subscription renewal processed for ₹4,999.",
      },
      {
        id: "tl-s2",
        title: "Dispute received",
        date: "2026-11-24",
        detail: "Subscription-related dispute opened.",
      },
    ],
    isDemo: true,
  },
];

export function createInitialDemoDisputes(): DisputeRecord[] {
  return SAMPLE_DISPUTE_PRESETS.map((preset, idx) => ({
    ...preset,
    id: `demo-dispute-${idx + 1}`,
    createdAt: `2026-11-2${5 - idx}T10:00:00.000Z`,
    updatedAt: `2026-11-2${5 - idx}T10:00:00.000Z`,
  }));
}
