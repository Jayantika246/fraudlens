import {
  LayoutDashboard,
  ShieldCheck,
  MessageSquareWarning,
  Bot,
  Scale,
  FlaskConical,
  BookOpen,
  History,
  Settings,
  Shield,
  X,
} from "lucide-react";
import { NavPage } from "../types/fraudlens";

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavPage; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "analyzer", label: "Transaction Analyzer", icon: ShieldCheck },
  { id: "scanner", label: "Scam Message Scanner", icon: MessageSquareWarning },
  { id: "detective", label: "AI Fraud Detective", icon: Bot },
  { id: "dispute", label: "Dispute Desk", icon: Scale },
  { id: "lab", label: "Fraud Pattern Lab", icon: FlaskConical },
  { id: "safety", label: "Safety Hub", icon: BookOpen },
  { id: "history", label: "History", icon: History },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#EEE9DC] dark:bg-[#161F1A] border-r border-[#E1DAC9] dark:border-[#2A3930] px-4 py-5 select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between px-2 mb-6">
        <button
          type="button"
          onClick={() => handleSelect("overview")}
          className="flex items-center gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#315C43] rounded-xl"
        >
          <div className="w-10 h-10 rounded-xl bg-[#315C43] text-[#FFFCF6] flex items-center justify-center shadow-sm shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-lg font-semibold tracking-tight text-[#25352B] dark:text-[#F1EDE2] leading-none">
              FraudLens
            </div>
            <p className="text-[11px] font-medium text-[#77776C] dark:text-[#A3AB9F] mt-1">
              Detect. Prevent. Stay Safe.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#77776C] hover:bg-[#E3DDD0] dark:hover:bg-[#212E26]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap ${
                isActive
                  ? "bg-[#DDE8D5] dark:bg-[#263B2E] text-[#234735] dark:text-[#E5F2E8]"
                  : "text-[#58635B] dark:text-[#A3AB9F] hover:bg-[#E5DFD0] dark:hover:bg-[#1E2A23] hover:text-[#25352B] dark:hover:text-[#F1EDE2]"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive
                    ? "text-[#315C43] dark:text-[#98C4A3]"
                    : "text-[#77776C] dark:text-[#8E988B]"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom safety card */}
      <div className="mt-5 rounded-2xl border border-[#DFD8C6] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#DDE8D5] dark:bg-[#223529] shrink-0 flex items-center justify-center">
            <img
              src="/src/assets/images/sidebar_safety_emblem_1795713422157.jpg"
              alt="Protective digital safety emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#25352B] dark:text-[#F1EDE2] leading-snug">
              Your digital safety matters.
            </p>
            <p className="text-[11px] text-[#77776C] dark:text-[#A3AB9F] mt-0.5 leading-snug">
              Verify before you approve. Never share OTPs or PINs.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleSelect("safety")}
          className="mt-3 w-full py-2 px-3 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-xs font-medium transition-colors whitespace-nowrap"
        >
          Open Safety Guide
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 w-[272px] max-w-[85vw] h-full">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
