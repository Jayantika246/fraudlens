import { useCallback, useEffect, useMemo, useState } from "react";
import { AIFraudDetective } from "./components/AIFraudDetective";
import { ConfirmationDialog } from "./components/ConfirmationDialog";
import { DisputeDesk } from "./components/DisputeDesk";
import { FraudPatternLab } from "./components/FraudPatternLab";
import { HistoryPage } from "./components/HistoryPage";
import { OverviewDashboard } from "./components/OverviewDashboard";
import { SafetyHub } from "./components/SafetyHub";
import { ScamMessageScanner } from "./components/ScamMessageScanner";
import { SettingsPage } from "./components/SettingsPage";
import { Sidebar } from "./components/Sidebar";
import { ToastNotifications } from "./components/ToastNotifications";
import { TopNavbar } from "./components/TopNavbar";
import { TransactionAnalyzer } from "./components/TransactionAnalyzer";
import {
  AppSettings,
  AuditEventType,
  AuditLogEntry,
  DetectiveHistoryEntry,
  DetectiveMessage,
  DisputeHistoryEntry,
  DisputeRecord,
  HistoryEntry,
  NavPage,
  NotificationItem,
  ScamMessageHistoryEntry,
  SyntheticTransaction,
  ToastMessage,
  TransactionAIExplanation,
  TransactionHistoryEntry,
} from "./types/fraudlens";
import { fetchServerHealth } from "./utils/aiClient";
import {
  loadAuditLog,
  loadDetectiveThread,
  loadDisputes,
  loadHistory,
  loadNotifications,
  loadSettings,
  loadSyntheticDataset,
  resetDemoDisputes,
  resetDemoHistory,
  saveAuditLog,
  saveDetectiveThread,
  saveDisputes,
  saveHistory,
  saveNotifications,
  saveSettings,
  saveSyntheticDataset,
} from "./utils/storage";
import { createInitialAuditLog, generateSyntheticDataset } from "./utils/syntheticData";

const PAGE_META: Record<
  NavPage,
  { title: string; subtitle: string; showSearch: boolean }
> = {
  overview: {
    title: "Overview",
    subtitle: "Your financial safety, at a glance.",
    showSearch: true,
  },
  analyzer: {
    title: "Transaction Risk Analyzer",
    subtitle: "Identify suspicious transaction patterns using an illustrative risk scoring system.",
    showSearch: false,
  },
  scanner: {
    title: "Scam Message Scanner",
    subtitle: "Check suspicious messages before you trust them.",
    showSearch: false,
  },
  detective: {
    title: "AI Fraud Detective",
    subtitle: "Describe a situation. Let AI help you spot the warning signs.",
    showSearch: false,
  },
  dispute: {
    title: "Dispute Desk",
    subtitle: "Organize evidence. Understand disputes. Prepare smarter responses.",
    showSearch: false,
  },
  lab: {
    title: "Fraud Pattern Lab",
    subtitle: "Explore simulated transactions and understand how suspicious patterns can emerge.",
    showSearch: true,
  },
  safety: {
    title: "Financial Safety Hub",
    subtitle: "Know the scams. Recognize the signs. Protect yourself.",
    showSearch: true,
  },
  history: {
    title: "History & Audit Trail",
    subtitle: "Review saved analyses and inspect the local application audit log.",
    showSearch: true,
  },
  settings: {
    title: "Settings",
    subtitle: "Theme preferences, illustrative rule weights, AI status, and local data management.",
    showSearch: false,
  },
};

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [disputes, setDisputes] = useState<DisputeRecord[]>(() => loadDisputes());
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(() => loadAuditLog());
  const [detectiveMessages, setDetectiveMessages] = useState<DetectiveMessage[]>(() =>
    loadDetectiveThread()
  );
  const [syntheticData, setSyntheticData] = useState<SyntheticTransaction[]>(() =>
    loadSyntheticDataset()
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadNotifications()
  );
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedHistoryEntry, setSelectedHistoryEntry] = useState<HistoryEntry | null>(null);
  const [confirmAction, setConfirmAction] = useState<"clear_history" | "reset_demo" | null>(
    null
  );

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveDisputes(disputes);
  }, [disputes]);

  useEffect(() => {
    saveAuditLog(auditLog);
  }, [auditLog]);

  useEffect(() => {
    saveDetectiveThread(detectiveMessages);
  }, [detectiveMessages]);

  useEffect(() => {
    saveSyntheticDataset(syntheticData);
  }, [syntheticData]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  const checkHealth = useCallback(async () => {
    const health = await fetchServerHealth();
    setAiConfigured(health.aiConfigured);
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const logAudit = useCallback(
    (eventType: AuditEventType, recordId: string | undefined, summary: string) => {
      const next: AuditLogEntry = {
        eventId: `AUD-${String(Math.floor(1000 + Math.random() * 8999))}`,
        timestamp: new Date().toISOString(),
        eventType,
        recordId,
        summary,
      };
      setAuditLog((prev) => [next, ...prev]);
    },
    []
  );

  const notify = useCallback(
    (
      title: string,
      description?: string,
      variant: "success" | "warning" | "error" | "info" = "info"
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title,
          detail: description || title,
          timestamp: new Date().toISOString(),
          read: false,
          severity:
            variant === "error" ? "danger" : variant === "warning" ? "warning" : "info",
        },
        ...prev.slice(0, 19),
      ]);
    },
    []
  );

  const handleSaveEntry = useCallback(
    (entry: HistoryEntry) => {
      setHistory((prev) => [entry, ...prev]);
      if (entry.entryType === "transaction") {
        logAudit("Transaction analyzed", entry.id, entry.summary);
      } else if (entry.entryType === "scam_message") {
        logAudit("Scam message analyzed", entry.id, entry.summary);
      } else if (entry.entryType === "detective") {
        logAudit("AI Detective reviewed", entry.id, entry.summary);
      }
    },
    [logAudit]
  );

  const handleSaveDispute = useCallback((record: DisputeRecord, isNew: boolean) => {
    setDisputes((prev) => {
      if (isNew) return [record, ...prev];
      const exists = prev.some((d) => d.id === record.id);
      return exists ? prev.map((d) => (d.id === record.id ? record : d)) : [record, ...prev];
    });
  }, []);

  const handleDeleteDispute = useCallback(
    (id: string) => {
      const target = disputes.find((d) => d.id === id);
      setDisputes((prev) => prev.filter((d) => d.id !== id));
      logAudit(
        "Analysis deleted",
        target?.disputeId || id,
        `Deleted dispute ${target?.disputeId || id} from Dispute Desk.`
      );
      notify("Dispute removed", "Dispute record deleted from local storage.", "info");
    },
    [disputes, logAudit, notify]
  );

  const handleUpdateTransactionAI = useCallback(
    (id: string, aiExplanation: TransactionAIExplanation) => {
      setHistory((prev) =>
        prev.map((item) =>
          item.id === id && item.entryType === "transaction"
            ? { ...item, aiExplanation }
            : item
        )
      );
    },
    []
  );

  const handleDeleteEntry = useCallback(
    (id: string) => {
      const target = history.find((h) => h.id === id);
      setHistory((prev) => prev.filter((h) => h.id !== id));
      if (selectedHistoryEntry?.id === id) {
        setSelectedHistoryEntry(null);
      }
      logAudit(
        "Analysis deleted",
        id,
        `Deleted ${target?.entryType || "analysis"} record from history.`
      );
      notify("Entry removed", "Analysis deleted from local history.", "info");
    },
    [history, selectedHistoryEntry, logAudit, notify]
  );

  const handleConfirmDialog = () => {
    if (confirmAction === "clear_history") {
      setHistory([]);
      setSelectedHistoryEntry(null);
      logAudit("Analysis deleted", "ALL", "Cleared all saved history records.");
      notify("History cleared", "All saved analysis records were removed.", "info");
    } else if (confirmAction === "reset_demo") {
      const demo = resetDemoHistory();
      const demoDisputes = resetDemoDisputes();
      const freshSynthetic = generateSyntheticDataset(150);
      setHistory(demo);
      setDisputes(demoDisputes);
      setSyntheticData(freshSynthetic);
      setAuditLog(createInitialAuditLog());
      setSelectedHistoryEntry(null);
      notify(
        "Demo data restored",
        "Sample analyses, disputes, and 150 synthetic transactions were reset.",
        "success"
      );
    }
    setConfirmAction(null);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (activePage === "overview" && value.trim().length > 0) {
      setActivePage("history");
    }
  };

  const handleInspectFromOverview = (entry: HistoryEntry) => {
    setSelectedHistoryEntry(entry);
    setActivePage("history");
  };

  const transactionHistory = useMemo(
    () =>
      history.filter(
        (h): h is TransactionHistoryEntry => h.entryType === "transaction"
      ),
    [history]
  );

  const meta = PAGE_META[activePage];

  return (
    <div className="min-h-screen flex bg-[#F5F1E6] dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] transition-colors">
      <Sidebar
        activePage={activePage}
        onNavigate={(page) => {
          setActivePage(page);
          setSelectedHistoryEntry(null);
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopNavbar
          title={meta.title}
          subtitle={meta.subtitle}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          showSearch={meta.showSearch}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onClearNotifications={() => setNotifications([])}
          onNavigate={setActivePage}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {activePage === "overview" && (
            <OverviewDashboard
              history={history}
              disputes={disputes}
              syntheticData={syntheticData}
              aiConfigured={aiConfigured}
              onNavigate={setActivePage}
              onInspectHistory={handleInspectFromOverview}
            />
          )}

          {activePage === "analyzer" && (
            <TransactionAnalyzer
              weights={settings.riskWeights}
              transactionHistory={transactionHistory}
              onSaveAnalysis={(entry) => handleSaveEntry(entry)}
              onUpdateEntryAI={handleUpdateTransactionAI}
              onNotify={notify}
            />
          )}

          {activePage === "scanner" && (
            <ScamMessageScanner
              onSaveScan={(entry: ScamMessageHistoryEntry) => handleSaveEntry(entry)}
              onNotify={notify}
            />
          )}

          {activePage === "detective" && (
            <AIFraudDetective
              messages={detectiveMessages}
              onUpdateMessages={setDetectiveMessages}
              onSaveHistory={(entry: DetectiveHistoryEntry) => handleSaveEntry(entry)}
              onNotify={notify}
            />
          )}

          {activePage === "dispute" && (
            <DisputeDesk
              disputes={disputes}
              onSaveDispute={handleSaveDispute}
              onDeleteDispute={handleDeleteDispute}
              onSaveToHistory={(entry: DisputeHistoryEntry) =>
                setHistory((prev) => [entry, ...prev])
              }
              onLogAudit={logAudit}
              onNotify={notify}
            />
          )}

          {activePage === "lab" && (
            <FraudPatternLab
              dataset={syntheticData}
              searchQuery={searchQuery}
              onGenerateNew={() => {
                const seed = Math.floor(Date.now() % 1000000);
                setSyntheticData(generateSyntheticDataset(150, seed));
                notify(
                  "Generated fresh synthetic dataset",
                  "150 new simulated transactions scored across 5 payment channels.",
                  "success"
                );
              }}
              onResetDataset={() => {
                setSyntheticData(generateSyntheticDataset(150));
                notify(
                  "Synthetic dataset reset",
                  "Restored baseline 150 simulated transactions.",
                  "info"
                );
              }}
            />
          )}

          {activePage === "safety" && <SafetyHub externalSearch={searchQuery} />}

          {activePage === "history" && (
            <HistoryPage
              entries={history}
              auditLog={auditLog}
              externalSearch={searchQuery}
              onDeleteEntry={handleDeleteEntry}
              onRequestClearAll={() => setConfirmAction("clear_history")}
              selectedEntry={selectedHistoryEntry}
              onSelectEntry={setSelectedHistoryEntry}
            />
          )}

          {activePage === "settings" && (
            <SettingsPage
              settings={settings}
              aiConfigured={aiConfigured}
              onUpdateSettings={setSettings}
              onRequestResetDemo={() => setConfirmAction("reset_demo")}
              onRequestClearHistory={() => setConfirmAction("clear_history")}
              onRefreshHealth={checkHealth}
            />
          )}
        </main>
      </div>

      <ToastNotifications
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      <ConfirmationDialog
        open={confirmAction !== null}
        title={
          confirmAction === "clear_history"
            ? "Clear all analysis history?"
            : "Reset demo data?"
        }
        description={
          confirmAction === "clear_history"
            ? "This removes every saved transaction analysis, message scan, dispute summary, and AI Detective record from your browser storage."
            : "This restores initial sample records, sample disputes, audit baseline, and 150 synthetic Fraud Pattern Lab transactions."
        }
        confirmLabel={confirmAction === "clear_history" ? "Clear History" : "Reset Demo Data"}
        destructive={confirmAction === "clear_history"}
        onConfirm={handleConfirmDialog}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
