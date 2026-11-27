import {
  AppSettings,
  AuditLogEntry,
  DetectiveMessage,
  DisputeRecord,
  HistoryEntry,
  NotificationItem,
  SyntheticTransaction,
} from "../types/fraudlens";
import { createInitialDemoDisputes } from "./disputeEngine";
import { DEFAULT_RISK_WEIGHTS } from "./riskEngine";
import {
  createInitialAuditLog,
  createInitialDemoHistory,
  generateSyntheticDataset,
} from "./syntheticData";

const KEYS = {
  HISTORY: "fraudlens_history_v1",
  SETTINGS: "fraudlens_settings_v1",
  DETECTIVE: "fraudlens_detective_v1",
  SYNTHETIC: "fraudlens_synthetic_v1",
  NOTIFICATIONS: "fraudlens_notifications_v1",
  DISPUTES: "fraudlens_disputes_v1",
  AUDIT: "fraudlens_audit_v1",
} as const;

function safeRead<T>(key: string, fallback: () => T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadSettings(): AppSettings {
  const saved = safeRead<Partial<AppSettings>>(KEYS.SETTINGS, () => ({}));
  return {
    theme: saved.theme === "dark" ? "dark" : "light",
    riskWeights: {
      ...DEFAULT_RISK_WEIGHTS,
      ...(saved.riskWeights || {}),
    },
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.SETTINGS, settings);
}

export function loadHistory(): HistoryEntry[] {
  return safeRead<HistoryEntry[]>(KEYS.HISTORY, () => {
    const seeded = createInitialDemoHistory();
    safeWrite(KEYS.HISTORY, seeded);
    return seeded;
  });
}

export function saveHistory(entries: HistoryEntry[]): void {
  safeWrite(KEYS.HISTORY, entries);
}

export function resetDemoHistory(): HistoryEntry[] {
  const seeded = createInitialDemoHistory();
  safeWrite(KEYS.HISTORY, seeded);
  return seeded;
}

export function loadDisputes(): DisputeRecord[] {
  return safeRead<DisputeRecord[]>(KEYS.DISPUTES, () => {
    const seeded = createInitialDemoDisputes();
    safeWrite(KEYS.DISPUTES, seeded);
    return seeded;
  });
}

export function saveDisputes(disputes: DisputeRecord[]): void {
  safeWrite(KEYS.DISPUTES, disputes);
}

export function resetDemoDisputes(): DisputeRecord[] {
  const seeded = createInitialDemoDisputes();
  safeWrite(KEYS.DISPUTES, seeded);
  return seeded;
}

export function loadAuditLog(): AuditLogEntry[] {
  return safeRead<AuditLogEntry[]>(KEYS.AUDIT, () => {
    const seeded = createInitialAuditLog();
    safeWrite(KEYS.AUDIT, seeded);
    return seeded;
  });
}

export function saveAuditLog(entries: AuditLogEntry[]): void {
  safeWrite(KEYS.AUDIT, entries);
}

export function loadDetectiveThread(): DetectiveMessage[] {
  return safeRead<DetectiveMessage[]>(KEYS.DETECTIVE, () => [
    {
      id: "welcome-detective",
      role: "model",
      text: "Hello! I am AI Fraud Detective, your calm financial safety guide. Describe a call, message, payment request, or offer you received, and I will help break down potential warning signs and safe next steps.",
      timestamp: new Date().toISOString(),
    },
  ]);
}

export function saveDetectiveThread(messages: DetectiveMessage[]): void {
  safeWrite(KEYS.DETECTIVE, messages);
}

export function loadSyntheticDataset(): SyntheticTransaction[] {
  return safeRead<SyntheticTransaction[]>(KEYS.SYNTHETIC, () => {
    const initial = generateSyntheticDataset(150);
    safeWrite(KEYS.SYNTHETIC, initial);
    return initial;
  });
}

export function saveSyntheticDataset(data: SyntheticTransaction[]): void {
  safeWrite(KEYS.SYNTHETIC, data);
}

export function loadNotifications(): NotificationItem[] {
  return safeRead<NotificationItem[]>(KEYS.NOTIFICATIONS, () => [
    {
      id: "notif-welcome",
      title: "Demo Dataset Ready",
      detail: "150 synthetic transactions, sample disputes, and demo analyses are loaded for exploration.",
      timestamp: new Date().toISOString(),
      read: false,
      severity: "info",
    },
  ]);
}

export function saveNotifications(items: NotificationItem[]): void {
  safeWrite(KEYS.NOTIFICATIONS, items);
}
