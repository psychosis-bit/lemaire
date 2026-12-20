import React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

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

  const remove = React.useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const add = React.useCallback(
    (toast: Omit<Toast, "id">) => {
      const newToast: Toast = { ...toast, id: nextId() };
      setToasts((current) => [...current, newToast]);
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

  return createPortal(
    <div className="fixed top-4 right-4 z-toast flex flex-column gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "pointer-events-auto flex items-center gap-3 rounded-none border border-hairline bg-ground-paper p-5 text-sm shadow-xl min-w-[320px] animate-fade-in",
            toast.variant === "destructive"
              ? "border-accent text-accent"
              : "text-ink-deep"
          )}
        >
          <div className="flex-1">
            {toast.title && (
              <h3 className="font-semibold leading-none">{toast.title}</h3>
            )}
            {toast.description && (
              <p className="text-ink-muted leading-relaxed">
                {toast.description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="!text-ink-muted hover:!text-ink-deep shrink-0"
            onClick={() => remove(toast.id)}
            aria-label="Dismiss toast"
          >
            <span className="visually-hidden">Dismiss</span>
            <span aria-hidden="true">×</span>
          </Button>
        </div>
      ))}
    </div>,
    document.body
  );
}
