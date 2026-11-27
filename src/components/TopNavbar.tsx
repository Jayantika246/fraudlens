import { useState, useRef, useEffect } from "react";
import {
  Bell,
  Menu,
  Search,
  Check,
  Trash2,
  Shield,
  ShieldCheck,
  ChevronDown,
  History,
  SlidersHorizontal,
  Info,
  X,
} from "lucide-react";
import { NavPage, NotificationItem } from "../types/fraudlens";

interface TopNavbarProps {
  title: string;
  subtitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  showSearch: boolean;
  onOpenMobileMenu: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
  onNavigate: (page: NavPage) => void;
}

export function TopNavbar({
  title,
  subtitle,
  searchQuery,
  onSearchChange,
  showSearch,
  onOpenMobileMenu,
  notifications,
  onMarkAllRead,
  onClearNotifications,
  onNavigate,
}: TopNavbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (workspaceRef.current && !workspaceRef.current.contains(e.target as Node)) {
        setWorkspaceOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setWorkspaceOpen(false);
        setAboutOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/95 dark:bg-[#131A16]/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Mobile toggle + Page heading */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#25352B] dark:text-[#F1EDE2] truncate leading-tight">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-[#77776C] dark:text-[#A3AB9F] truncate mt-0.5">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Right: Contextual Search, Notifications, Workspace Menu */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {showSearch && (
              <div className="hidden md:flex items-center relative w-56 lg:w-64">
                <Search className="w-4 h-4 text-[#77776C] dark:text-[#A3AB9F] absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search records or topics..."
                  aria-label="Search records or topics"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] placeholder:text-[#77776C] focus:outline-none focus:ring-2 focus:ring-[#315C43]"
                />
              </div>
            )}

            {/* Notification center */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setWorkspaceOpen(false);
                }}
                aria-label="Open notifications"
                aria-expanded={notifOpen}
                aria-haspopup="true"
                className="relative p-2.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#315C43] text-[#FFFCF6] text-[10px] font-mono-tabular font-semibold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] shadow-xl overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#E1DAC9] dark:border-[#2A3930]">
                    <span className="text-sm font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                      Notifications
                    </span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#315C43] dark:text-[#98C4A3] hover:underline"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Mark read
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={onClearNotifications}
                          className="inline-flex items-center gap-1 text-xs text-[#77776C] hover:text-[#C2594E]"
                          aria-label="Clear notifications"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EEE9DC] dark:divide-[#25322A]">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-xs text-center text-[#77776C] dark:text-[#A3AB9F]">
                        No notifications yet. Completed analyses appear here.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-xs ${
                            !n.read ? "bg-[#DDE8D5]/30 dark:bg-[#223529]/50" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                              {n.title}
                            </span>
                            <span className="text-[11px] font-mono-tabular text-[#77776C] dark:text-[#A3AB9F]">
                              {new Date(n.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="mt-1 text-[#77776C] dark:text-[#A3AB9F] leading-relaxed">
                            {n.detail}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* FraudLens Workspace menu */}
            <div className="relative" ref={workspaceRef}>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="Open FraudLens Workspace menu"
                aria-expanded={workspaceOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 py-1.5 pl-1.5 pr-2.5 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#315C43]"
              >
                <div className="w-8 h-8 rounded-lg bg-[#DDE8D5] dark:bg-[#223529] border border-[#C6D8BC] dark:border-[#324D3C] text-[#315C43] dark:text-[#98C4A3] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-[#25352B] dark:text-[#F1EDE2] leading-none">
                    FraudLens Workspace
                  </p>
                  <p className="text-[10px] text-[#77776C] dark:text-[#A3AB9F] mt-1 leading-none">
                    Financial Risk &amp; Safety
                  </p>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#77776C] dark:text-[#A3AB9F] transition-transform duration-150 hidden sm:block ${
                    workspaceOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {workspaceOpen && (
                <div
                  role="menu"
                  aria-label="FraudLens Workspace options"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] shadow-xl overflow-hidden z-50"
                >
                  {/* Workspace identity header */}
                  <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#EEE9DC] dark:border-[#25322A] bg-[#F5F1E6]/65 dark:bg-[#161F1A]/80">
                    <div className="w-9 h-9 rounded-xl bg-[#315C43] text-[#FFFCF6] flex items-center justify-center shrink-0 shadow-xs">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#25352B] dark:text-[#F1EDE2] truncate">
                        FraudLens Workspace
                      </p>
                      <p className="text-[11px] text-[#77776C] dark:text-[#A3AB9F] truncate mt-0.5">
                        Financial Risk &amp; Safety
                      </p>
                    </div>
                  </div>

                  {/* Functional menu items */}
                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setWorkspaceOpen(false);
                        onNavigate("history");
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-[#25352B] dark:text-[#F1EDE2] hover:bg-[#DDE8D5]/60 dark:hover:bg-[#223529] transition-colors text-left"
                    >
                      <History className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0" />
                      <span>View Analysis History</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setWorkspaceOpen(false);
                        onNavigate("settings");
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-[#25352B] dark:text-[#F1EDE2] hover:bg-[#DDE8D5]/60 dark:hover:bg-[#223529] transition-colors text-left"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0" />
                      <span>Account &amp; Preferences</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setWorkspaceOpen(false);
                        setNotifOpen(true);
                      }}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-[#25352B] dark:text-[#F1EDE2] hover:bg-[#DDE8D5]/60 dark:hover:bg-[#223529] transition-colors text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <Bell className="w-4 h-4 text-[#315C43] dark:text-[#98C4A3] shrink-0" />
                        <span>Notifications</span>
                      </span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#F8E6A5] dark:bg-[#3B331C] text-[#6E4F0E] dark:text-[#F8E6A5] text-[10px] font-mono-tabular font-semibold">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    <div className="my-1 border-t border-[#EEE9DC] dark:border-[#25322A]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setWorkspaceOpen(false);
                        setAboutOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-[#25352B] dark:text-[#F1EDE2] hover:bg-[#DDE8D5]/60 dark:hover:bg-[#223529] transition-colors text-left"
                    >
                      <Info className="w-4 h-4 text-[#77776C] dark:text-[#A3AB9F] shrink-0" />
                      <span>About FraudLens</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* About FraudLens Modal */}
      {aboutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-fraudlens-title"
          onClick={() => setAboutOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-4 border-b border-[#EEE9DC] dark:border-[#25322A] bg-[#F5F1E6]/60 dark:bg-[#161F1A]/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#315C43] text-[#FFFCF6] flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="about-fraudlens-title"
                    className="font-display text-lg font-semibold text-[#25352B] dark:text-[#F1EDE2] leading-tight"
                  >
                    FraudLens
                  </h2>
                  <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5">
                    Detect. Prevent. Stay Safe.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label="Close About FraudLens"
                className="p-1.5 rounded-lg text-[#77776C] hover:text-[#25352B] dark:hover:text-[#F1EDE2] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-[#25352B] dark:text-[#F1EDE2] leading-relaxed">
              <p className="text-[#58635B] dark:text-[#C5CCC2]">
                FraudLens is an AI-assisted financial safety and risk intelligence workspace designed to help individuals evaluate suspicious activity and assist merchants with chargeback readiness.
              </p>

              <div className="rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/70 dark:bg-[#212E26]/70 p-3.5 space-y-2">
                <p className="font-semibold text-[#25352B] dark:text-[#F1EDE2]">
                  Workspace Modules
                </p>
                <ul className="space-y-1 text-[#58635B] dark:text-[#C5CCC2]">
                  <li>• Transaction Risk Analyzer &amp; Fraud Pattern Lab</li>
                  <li>• AI Scam Message Scanner &amp; Fraud Detective</li>
                  <li>• Merchant Dispute Desk &amp; Evidence Readiness</li>
                  <li>• Financial Safety Hub &amp; Analysis History</li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#E7C968]/60 dark:border-[#4C4122] bg-[#F8E6A5]/45 dark:bg-[#2B2618] px-3.5 py-2.5 text-[11px] text-[#6E4F0E] dark:text-[#E7C968]">
                Educational &amp; decision-support tool only. Not a bank, payment processor, or legal service—always verify financial requests directly through official channels.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[#EEE9DC] dark:border-[#25322A] bg-[#F5F1E6]/40 dark:bg-[#161F1A]/50">
              <button
                type="button"
                onClick={() => {
                  setAboutOpen(false);
                  onNavigate("safety");
                }}
                className="px-3.5 py-2 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26] text-xs font-medium text-[#25352B] dark:text-[#F1EDE2] transition-colors"
              >
                Open Safety Hub
              </button>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-xs font-medium transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
