import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";
import { ToastMessage } from "../types/fraudlens";

interface ToastNotificationsProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastNotifications({ toasts, onDismiss }: ToastNotificationsProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.variant === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[#315C43] dark:text-[#7BB892] shrink-0 mt-0.5" />
          ) : toast.variant === "warning" ? (
            <AlertTriangle className="w-4 h-4 text-[#9E7319] dark:text-[#E7C968] shrink-0 mt-0.5" />
          ) : toast.variant === "error" ? (
            <XCircle className="w-4 h-4 text-[#C2594E] dark:text-[#E28075] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#315C43] dark:text-[#A8C3A0] shrink-0 mt-0.5" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#E1DAC9] dark:border-[#2A3930] bg-[#FFFCF6] dark:bg-[#1A241E] px-4 py-3 shadow-lg text-[#25352B] dark:text-[#F1EDE2]"
            role="status"
          >
            {icon}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#77776C] dark:text-[#A3AB9F] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md text-[#77776C] hover:text-[#25352B] dark:hover:text-[#F1EDE2] hover:bg-[#EEE9DC] dark:hover:bg-[#212E26] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
