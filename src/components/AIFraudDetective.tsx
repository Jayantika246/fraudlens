import { useState, useRef, useEffect, FormEvent } from "react";
import {
  AlertTriangle,
  Bot,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { DETECTIVE_EXAMPLE_PROMPTS } from "../data/safetyContent";
import {
  DetectiveHistoryEntry,
  DetectiveMessage,
  RiskCategory,
} from "../types/fraudlens";
import { askDetectiveAI } from "../utils/aiClient";
import { RiskBadge } from "./RiskBadge";

interface AIFraudDetectiveProps {
  messages: DetectiveMessage[];
  onUpdateMessages: (next: DetectiveMessage[]) => void;
  onSaveHistory: (entry: DetectiveHistoryEntry) => void;
  onNotify: (title: string, description: string, variant?: "success" | "warning" | "error" | "info") => void;
}

export function AIFraudDetective({
  messages,
  onUpdateMessages,
  onSaveHistory,
  onNotify,
}: AIFraudDetectiveProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string, isRetry = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    let baseMessages = messages;
    let nextMessages = messages;

    if (isRetry && messages[messages.length - 1]?.role === "user") {
      baseMessages = messages.slice(0, -1);
      nextMessages = messages;
    } else {
      const userMsg: DetectiveMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text: trimmed,
        timestamp: new Date().toISOString(),
      };
      nextMessages = [...messages, userMsg];
      onUpdateMessages(nextMessages);
      setInput("");
    }

    setLoading(true);

    try {
      const historyPayload = baseMessages
        .filter((m) => m.id !== "welcome-detective")
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await askDetectiveAI(historyPayload, trimmed);
      const botMsg: DetectiveMessage = {
        id: `bot-${Date.now()}`,
        role: "model",
        text: response.conversationalReply,
        timestamp: new Date().toISOString(),
        analysis: response.includeAnalysisCard ? response.analysis : undefined,
      };

      onUpdateMessages([...nextMessages, botMsg]);

      if (response.includeAnalysisCard && response.analysis) {
        const level = response.analysis.riskLevel;
        const scoreMap: Record<string, number> = {
          High: 82,
          Moderate: 52,
          Low: 18,
          Uncertain: 45,
        };
        const catMap: Record<string, RiskCategory> = {
          High: "High Risk",
          Moderate: "Moderate Risk",
          Low: "Low Risk",
          Uncertain: "Moderate Risk",
        };
        onSaveHistory({
          id: `det-${Date.now()}`,
          entryType: "detective",
          createdAt: new Date().toISOString(),
          riskScore: scoreMap[level] ?? 45,
          riskCategory: catMap[level] ?? "Moderate Risk",
          summary: `${response.analysis.scamCategory}: ${response.analysis.plainExplanation}`,
          userPrompt: trimmed,
          replyText: response.conversationalReply,
          analysis: response.analysis,
          isDemo: false,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI Fraud Detective is unavailable right now."
      );
      onNotify(
        "AI Detective Unavailable",
        err instanceof Error ? err.message : "Could not reach Gemini AI service.",
        "warning"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    onUpdateMessages([
      {
        id: "welcome-detective",
        role: "model",
        text: "Conversation cleared. Describe any call, payment prompt, link, or offer you received and I will help you spot warning signs calmly.",
        timestamp: new Date().toISOString(),
      },
    ]);
    setError(null);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Example Prompts */}
      <aside className="xl:col-span-4 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#F8E6A5] dark:bg-[#38301B] text-[#8E6512] dark:text-[#E7C968]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              Example Situations
            </h2>
            <p className="text-xs text-[#77776C] dark:text-[#A3AB9F]">
              Click any scenario to ask the Detective
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {DETECTIVE_EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(prompt)}
              className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/70 dark:bg-[#212E26]/70 hover:bg-[#DDE8D5]/70 dark:hover:bg-[#263B2E] text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] transition-colors leading-snug disabled:opacity-60"
            >
              {prompt}
            </button>
          ))}
        </div>

        <p className="pt-2 border-t border-[#EEE9DC] dark:border-[#25322A] text-[11px] text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
          Safety note: Never enter real OTPs, PINs, card numbers, or banking passwords here.
          AI Fraud Detective provides educational guidance only.
        </p>
      </aside>

      {/* Right: Chat Workspace */}
      <section className="xl:col-span-8 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] flex flex-col h-[680px]">
        {/* Chat header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E1DAC9] dark:border-[#2A3930]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#315C43] text-[#FFFCF6] flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                AI Fraud Detective
              </h3>
              <p className="text-[11px] text-[#77776C] dark:text-[#A3AB9F]">
                Calm, beginner-friendly scam pattern assistant
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] text-xs font-medium text-[#77776C] dark:text-[#A3AB9F] hover:text-[#25352B] dark:hover:text-[#F1EDE2] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26] transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear conversation</span>
          </button>
        </div>

        {/* Message List */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${
                    isUser
                      ? "bg-[#EEE9DC] dark:bg-[#212E26] text-[#25352B] dark:text-[#F1EDE2]"
                      : "bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#98C4A3]"
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[85%] space-y-3 ${isUser ? "items-end text-right" : ""}`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed text-left ${
                      isUser
                        ? "bg-[#315C43] text-[#FFFCF6]"
                        : "bg-[#F5F1E6] dark:bg-[#212E26] text-[#25352B] dark:text-[#F1EDE2] border border-[#E1DAC9] dark:border-[#2A3930]"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Structured AI-generated analysis card */}
                  {msg.analysis && (
                    <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#161F1A] p-4 sm:p-5 text-left space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EEE9DC] dark:border-[#25322A]">
                        <div>
                          <p className="text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F]">
                            Possible Pattern
                          </p>
                          <h4 className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                            {msg.analysis.scamCategory}
                          </h4>
                        </div>
                        <RiskBadge category={`${msg.analysis.riskLevel} Risk`} />
                      </div>

                      <p className="text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                        {msg.analysis.plainExplanation}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div>
                          <p className="font-semibold text-[#B0453A] dark:text-[#E28075] mb-1">
                            Red Flags
                          </p>
                          <ul className="space-y-1 text-[#58635B] dark:text-[#C4CDC0]">
                            {msg.analysis.redFlags.map((flag, i) => (
                              <li key={i}>• {flag}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="font-semibold text-[#8E6512] dark:text-[#E7C968] mb-1">
                            Manipulation Tactics
                          </p>
                          <ul className="space-y-1 text-[#58635B] dark:text-[#C4CDC0]">
                            {msg.analysis.psychologicalTactics.map((tac, i) => (
                              <li key={i}>• {tac}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="text-xs space-y-1">
                        <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                          Why This May Be Suspicious
                        </p>
                        <p className="text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                          {msg.analysis.whySuspicious}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-3 border-t border-[#EEE9DC] dark:border-[#25322A]">
                        <div>
                          <p className="inline-flex items-center gap-1 font-semibold text-[#315C43] dark:text-[#98C4A3] mb-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Immediate Safety Steps
                          </p>
                          <ul className="space-y-1 text-[#25352B] dark:text-[#F1EDE2]">
                            {msg.analysis.immediateSteps.map((step, i) => (
                              <li key={i}>• {step}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
                            How to Avoid in Future
                          </p>
                          <ul className="space-y-1 text-[#77776C] dark:text-[#A3AB9F]">
                            {msg.analysis.futurePrevention.map((prev, i) => (
                              <li key={i}>• {prev}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#98C4A3] flex items-center justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6] dark:bg-[#212E26] px-4 py-2.5 text-xs text-[#77776C] dark:text-[#A3AB9F]">
                Reviewing situation for warning signs...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-[#E2D29B] dark:border-[#4C4122] bg-[#F8E6A5]/50 dark:bg-[#2B2618] p-3.5 text-xs text-[#7A570F] dark:text-[#E7C968] flex items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {messages.some((m) => m.role === "user") && (
                <button
                  type="button"
                  onClick={() => {
                    const lastUser = [...messages].reverse().find((m) => m.role === "user");
                    if (lastUser) sendMessage(lastUser.text, true);
                  }}
                  className="px-3 py-1 rounded-lg bg-[#315C43] text-[#FFFCF6] text-xs font-medium shrink-0 hover:bg-[#234735]"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-[#E1DAC9] dark:border-[#2A3930] flex items-center gap-2.5"
        >
          <input
            type="text"
            maxLength={2500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe what happened (e.g., 'A caller asked me to install an app for KYC')..."
            aria-label="Describe your situation to AI Fraud Detective"
            className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2] placeholder:text-[#77776C] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
