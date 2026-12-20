import React from "react";
import { ToastProvider } from "@/components/ui/Toast";

interface Props {
  children: React.ReactNode;
}

/**
 * Application providers. Every shared context lives here so feature builders
 * can rely on a single `<Providers>` wrapper at the root.
 */
export function Providers({ children }: Props): React.ReactNode {
  return <ToastProvider>{children}</ToastProvider>;
}
