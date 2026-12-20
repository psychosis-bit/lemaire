import React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Slide-over drawer rendered into a portal at the bottom of <body>.
 * Pressing Escape closes the drawer.
 */
export function Drawer({
  open,
  onClose,
  title,
  children,
  className,
}: DrawerProps): React.ReactNode {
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
        className="fixed inset-0 z-drawer bg-black/10 backdrop-blur-sm"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        aria-hidden="true"
      />
      <div className="fixed inset-y-0 right-0 z-[410] w-full max-w-md bg-ground-paper border-l border-hairline p-6 shadow-2xl flex flex-column">
        <div className="flex items-start justify-between mb-6">
          {title && (
            <h2 className="text-3xl text-balance">{title}</h2>
          )}
          <Button variant="ghost" size="icon" onClick={onClose}>
            <span className="visually-hidden">Close drawer</span>
            <span aria-hidden="true">×</span>
          </Button>
        </div>
        <div className={cn("flex-1 overflow-y-auto", className)}>
          {children}
        </div>
      </div>
    </>,
    document.body
  );
}
