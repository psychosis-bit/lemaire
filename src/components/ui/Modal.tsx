import React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  /** Optional compact close control, used by lightbox-style dialogs. */
  bare?: boolean;
}

/**
 * Accessible dialog rendered into a portal at the bottom of <body>.
 * Pressing Escape closes the modal and body scroll is locked while open.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  className,
  bare = false,
}: ModalProps): React.ReactNode {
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
    <div className="fixed inset-0 z-[360] flex items-center justify-center p-3 sm:p-6 lg:p-10">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 max-h-[92vh] w-full overflow-y-auto border border-hairline bg-ground-paper text-ink-deep shadow-2xl animate-fade-in",
          bare ? "max-w-6xl p-0" : "max-w-3xl p-6 sm:p-10",
          className,
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        {!bare && (
          <div className="mb-8 flex items-start justify-between gap-6 border-b border-hairline pb-5">
            <div>
              <p className="eyebrow mb-3">LEMAIRE — The Archive</p>
              {title && (
                <h2 id={titleId} className="font-display text-3xl sm:text-4xl text-balance">
                  {title}
                </h2>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:border-ink-deep hover:bg-ink-deep hover:text-ground-paper"
              aria-label="Close dialog"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                ×
              </span>
            </button>
          </div>
        )}
        {bare && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-ivory backdrop-blur-md transition-colors hover:bg-ivory hover:text-noir"
            aria-label="Close image viewer"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ×
            </span>
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
