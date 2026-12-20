import React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Accessible dialog rendered into a portal at the bottom of <body>.
 * Pressing Escape closes the modal.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: ModalProps): React.ReactNode {
  React.useEffect(() => {
    if (!open) return;
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-modal bg-black/10 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-drawer flex items-center justify-center p-4 sm:p-6">
        <div
          className={cn(
            "bg-ground-paper border border-hairline rounded-none p-8 w-full max-w-lg shadow-xl",
            className
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? "modal-title" : undefined}
        >
          {title && (
            <h2 id="modal-title" className="text-4xl text-balance mb-6">
              {title}
            </h2>
          )}
          <div className="mt-8">{children}</div>
          <div className="mt-10 flex justify-end">
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
