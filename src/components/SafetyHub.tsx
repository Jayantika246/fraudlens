import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  PhoneCall,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { SAFETY_TOPICS } from "../data/safetyContent";

interface SafetyHubProps {
  externalSearch: string;
}

export function SafetyHub({ externalSearch }: SafetyHubProps) {
  const [localSearch, setLocalSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(SAFETY_TOPICS[0].id);

  const query = (localSearch || externalSearch).trim().toLowerCase();

  const filteredTopics = useMemo(() => {
    if (!query) return SAFETY_TOPICS;
    return SAFETY_TOPICS.filter((topic) =>
      `${topic.title} ${topic.shortIntro} ${topic.howItWorks} ${topic.warningSigns.join(" ")}`
        .toLowerCase()
        .includes(query)
    );
  }, [query]);

  return (
    <div className="space-y-8">
      {/* Topic Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#77776C] dark:text-[#A3AB9F]">
          Explore <span className="font-mono-tabular font-semibold text-[#25352B] dark:text-[#F1EDE2]">{filteredTopics.length}</span> scam
          patterns, warning signs, and practical prevention habits.
        </p>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#77776C] dark:text-[#A3AB9F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter scam topics (e.g. UPI, QR, OTP)..."
            aria-label="Filter scam topics"
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
          />
        </div>
      </div>

      {/* Expandable Topic Cards */}
      {filteredTopics.length === 0 ? (
        <div className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-10 text-center">
          <p className="text-sm text-[#77776C] dark:text-[#A3AB9F]">
            No safety guides matched &ldquo;{query}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {filteredTopics.map((topic) => {
            const isOpen = expandedId === topic.id;
            return (
              <article
                key={topic.id}
                className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : topic.id)}
                  aria-expanded={isOpen}
                  className="w-full p-5 text-left flex items-start justify-between gap-4 hover:bg-[#F5F1E6]/50 dark:hover:bg-[#212E26]/50 transition-colors"
                >
                  <div>
                    <h2 className="text-base font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                      {topic.title}
                    </h2>
                    <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-1 leading-relaxed">
                      {topic.shortIntro}
                    </p>
                  </div>
                  <div className="p-1.5 rounded-lg bg-[#EEE9DC] dark:bg-[#212E26] text-[#25352B] dark:text-[#F1EDE2] shrink-0">
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-3 border-t border-[#EEE9DC] dark:border-[#25322A] space-y-4 text-xs">
                    <div>
                      <h3 className="font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
                        How It Works
                      </h3>
                      <p className="text-[#58635B] dark:text-[#C4CDC0] leading-relaxed">
                        {topic.howItWorks}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8E6A5]/45 dark:bg-[#2B2618] p-3.5">
                      <h3 className="font-semibold text-[#7A570F] dark:text-[#E7C968] mb-1">
                        Example of a Suspicious Situation
                      </h3>
                      <p className="text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                        {topic.suspiciousExample}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#B0453A] dark:text-[#E28075] mb-1">
                        Common Warning Signs
                      </h3>
                      <ul className="space-y-1 text-[#58635B] dark:text-[#C4CDC0]">
                        {topic.warningSigns.map((sign, idx) => (
                          <li key={idx}>• {sign}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EEE9DC] dark:border-[#25322A]">
                      <div>
                        <h3 className="font-semibold text-[#315C43] dark:text-[#98C4A3] mb-1">
                          What To Do
                        </h3>
                        <ul className="space-y-1 text-[#25352B] dark:text-[#F1EDE2]">
                          {topic.whatToDo.map((item, idx) => (
                            <li key={idx}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-semibold text-[#25352B] dark:text-[#F1EDE2] mb-1">
                          How To Prevent It
                        </h3>
                        <ul className="space-y-1 text-[#77776C] dark:text-[#A3AB9F]">
                          {topic.howToPrevent.map((item, idx) => (
                            <li key={idx}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Emergency Guide */}
      <section className="rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-[#FAE9E6] dark:bg-[#3A211F] text-[#C2594E] dark:text-[#E28075] shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#25352B] dark:text-[#F1EDE2]">
              What to do if you&apos;ve been scammed
            </h2>
            <p className="text-xs sm:text-sm text-[#77776C] dark:text-[#A3AB9F] mt-1">
              Stay calm and act step by step. Quick reporting improves the chance of freezing
              suspicious transfers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  1. Contact your bank via independently verified channels
                </p>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5 leading-relaxed">
                  Use the phone number printed on the back of your debit/credit card or inside
                  your official banking app—never a number sent in an SMS.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  2. Block or freeze compromised payment methods
                </p>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5 leading-relaxed">
                  Temporarily freeze cards, UPI handles, or net-banking access if credentials,
                  OTPs, or screen sharing were exposed.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  3. Change compromised passwords &amp; uninstall unknown apps
                </p>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5 leading-relaxed">
                  Update email, banking, and UPI PINs from a clean device and remove any
                  remote-access software immediately.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  4. Preserve screenshots, messages, and transaction IDs
                </p>
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5 leading-relaxed">
                  Save UTR/reference numbers, sender handles, phone numbers, chat transcripts,
                  and bank statement timestamps before deleting anything.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE5D5] dark:border-[#2E4235] bg-[#DDE8D5]/45 dark:bg-[#223529] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#234735] dark:text-[#E5F2E8]">
                <PhoneCall className="w-4 h-4" />
                <span>Official Reporting in India</span>
              </div>
              <p className="text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
                Report financial cyber fraud immediately via the{" "}
                <strong>National Cyber Crime Reporting Portal</strong> or dial{" "}
                <strong className="font-mono-tabular">1930</strong> (India National Cybercrime
                Helpline). Outside India, contact your local cybercrime authority and your
                card/bank fraud desk immediately.
              </p>
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#315C43] dark:text-[#98C4A3] hover:underline"
              >
                <span>cybercrime.gov.in</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
