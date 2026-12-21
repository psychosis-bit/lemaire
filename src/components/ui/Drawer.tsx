import React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Slide-over drawer rendered into a portal at the bottom of <body>.
 * Pressing Escape closes the drawer and body scroll is locked while open.
 */
export function Drawer({
  open,
  onClose,
  title,
  children,
  className,
}: DrawerProps): React.ReactNode {
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return undefined;
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeydown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeydown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[400]">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm animate-fade-in"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        aria-hidden="true"
      />
      <aside
        className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l border-hairline bg-ground-paper text-ink-deep shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        <div className="flex items-start justify-between gap-6 border-b border-hairline px-6 py-6 sm:px-8">
          <div>
            <p className="eyebrow mb-3">Your selection</p>
            {title && (
              <h2 id={titleId} className="font-display text-4xl">
                {title}
              </h2>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:border-ink-deep hover:bg-ink-deep hover:text-ground-paper"
            aria-label="Close cart drawer"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ×
            </span>
          </button>
        </div>
        <div className={cn("flex-1 overflow-y-auto px-6 py-6 sm:px-8", className)}>
          {children}
        </div>
      </aside>
    </div>,
    document.body,
  );
}
