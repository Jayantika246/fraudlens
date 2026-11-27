import { useState, FormEvent } from "react";
import { Calendar, Plus, Trash2 } from "lucide-react";
import { DisputeTimelineEvent } from "../types/fraudlens";

interface DisputeTimelineProps {
  events: DisputeTimelineEvent[];
  onAddEvent: (event: DisputeTimelineEvent) => void;
  onUpdateEvent: (id: string, patch: Partial<DisputeTimelineEvent>) => void;
  onDeleteEvent: (id: string) => void;
}

export function DisputeTimeline({
  events,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
}: DisputeTimelineProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-11-27");
  const [detail, setDetail] = useState("");

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      id: `tl-${Date.now()}`,
      title: title.trim(),
      date: date || "2026-11-27",
      detail: detail.trim() || "Custom milestone recorded by merchant.",
      isCustom: true,
    });
    setTitle("");
    setDetail("");
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {events.map((ev, index) => (
          <div
            key={ev.id}
            className="flex items-start gap-3 pb-3 border-b last:border-b-0 border-[#EEE9DC] dark:border-[#25322A]"
          >
            <div className="w-7 h-7 rounded-lg bg-[#DDE8D5] dark:bg-[#223529] text-[#315C43] dark:text-[#98C4A3] flex items-center justify-center text-xs font-mono-tabular font-semibold shrink-0 mt-0.5">
              {index + 1}
            </div>

            <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={ev.title}
                  onChange={(e) => onUpdateEvent(ev.id, { title: e.target.value })}
                  aria-label="Timeline event title"
                  className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-transparent hover:border-[#E1DAC9] dark:hover:border-[#2A3930] focus:border-[#315C43] bg-transparent text-[#25352B] dark:text-[#F1EDE2] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="date"
                  value={ev.date}
                  onChange={(e) => onUpdateEvent(ev.id, { date: e.target.value })}
                  aria-label="Timeline event date"
                  className="w-full px-2.5 py-1.5 text-xs font-mono-tabular rounded-lg border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/50 dark:bg-[#131A16] text-[#25352B] dark:text-[#F1EDE2]"
                />
              </div>
              <div className="sm:col-span-5 flex items-center gap-1.5">
                <input
                  type="text"
                  value={ev.detail}
                  onChange={(e) => onUpdateEvent(ev.id, { detail: e.target.value })}
                  aria-label="Timeline event detail"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-transparent hover:border-[#E1DAC9] dark:hover:border-[#2A3930] focus:border-[#315C43] bg-transparent text-[#77776C] dark:text-[#A3AB9F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => onDeleteEvent(ev.id)}
                  aria-label="Remove timeline event"
                  className="p-1.5 rounded-lg text-[#77776C] hover:text-[#C2594E] hover:bg-[#FAE9E6] dark:hover:bg-[#3A211F] shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add custom timeline event */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#F5F1E6]/60 dark:bg-[#131A16] p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
      >
        <div className="sm:col-span-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add milestone (e.g., POD received)"
            aria-label="New timeline event title"
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2]"
          />
        </div>
        <div className="sm:col-span-3 relative">
          <Calendar className="w-3.5 h-3.5 text-[#77776C] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="New timeline event date"
            className="w-full pl-8 pr-2 py-2 text-xs font-mono-tabular rounded-lg border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2]"
          />
        </div>
        <div className="sm:col-span-3">
          <input
            type="text"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="Brief note..."
            aria-label="New timeline event note"
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] text-[#25352B] dark:text-[#F1EDE2]"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={!title.trim()}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#315C43] hover:bg-[#234735] text-[#FFFCF6] text-xs font-medium disabled:opacity-50 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event</span>
          </button>
        </div>
      </form>
    </div>
  );
}
