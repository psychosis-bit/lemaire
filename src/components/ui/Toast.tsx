import React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

type ToastVariant = "default" | "destructive";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  toasts: Toast[];
  add: (toast: Omit<Toast, "id">) => void;
  remove: (id: string) => void;
}

const ToastContext =
  React.createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION = 5000;

let id = 0;
function nextId(): string {
  return `toast-${++id}`;
}

/**
 * Toast provider. Place once near the root of the app.
 */
export function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactNode {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const remove = React.useCallback((targetId: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== targetId));
  }, []);

  const add = React.useCallback(
    (toast: Omit<Toast, "id">) => {
      const newToast: Toast = { ...toast, id: nextId() };
      setToasts((current) => [...current.slice(-2), newToast]);
      if (newToast.duration !== 0) {
        const timer = window.setTimeout(
          () => remove(newToast.id),
          newToast.duration ?? DEFAULT_DURATION
        );
        return () => window.clearTimeout(timer);
      }
      return undefined;
    },
    [remove]
  );

  return (
    <ToastContext.Provider value={{ toasts, add, remove }}>
      {children}
      <ToastList />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

export function ToastList(): React.ReactNode {
  const { toasts, remove } = useToast();

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="pointer-events-none fixed right-4 top-20 z-[500] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-24">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "pointer-events-auto flex animate-fade-in items-start gap-4 border border-hairline bg-ground-paper/95 p-4 text-sm shadow-2xl backdrop-blur-xl sm:p-5",
            toast.variant === "destructive"
              ? "border-accent text-accent"
              : "text-ink-deep"
          )}
          role="status"
        >
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  toast.variant === "destructive" ? "bg-accent" : "bg-accent"
                )}
              />
              <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-muted">
                {toast.variant === "destructive" ? "Notice" : "LEMAIRE"}
              </p>
            </div>
            {toast.title && (
              <h3 className="font-display text-xl leading-tight text-ink-deep">
                {toast.title}
              </h3>
            )}
            {toast.description && (
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline text-ink-muted transition-colors hover:border-ink-deep hover:text-ink-deep"
            onClick={() => remove(toast.id)}
            aria-label="Dismiss toast"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
}
