import React from "react";
import { Button } from "@/components/ui/Button";

interface Props {
  children: React.ReactNode;
  fallback?: (props: {
    error: Error;
    reset: () => void;
  }) => React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Foundation error boundary. Keeps a crashed feature route from taking down
 * the whole exhibition. Feature builders may nest their own boundaries.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // eslint-disable-next-line no-console
    console.error("[LEMAIRE] ErrorBoundary caught:", error, errorInfo);
  }

  reset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      const { fallback } = this.props;
      if (fallback) {
        return fallback({ error: this.state.error!, reset: this.reset });
      }
      return <DefaultFallback error={this.state.error!} reset={this.reset} />;
    }
    return this.props.children;
  }
}

function DefaultFallback({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}): React.ReactNode {
  return (
    <div
      className="fixed inset-0 z-modal bg-ground-paper flex flex-column items-center justify-center p-8 text-center sm:p-12"
      role="alertdialog"
      aria-modal="true"
    >
      <h2 className="text-5xl font-display mb-2">
        Exhibition temporarily closed
      </h2>
      <p className="text-ink-muted mb-6 max-w-md">{error.message}</p>
      <Button variant="outline" onClick={reset}>
        Return to entrance
      </Button>
    </div>
  );
}
