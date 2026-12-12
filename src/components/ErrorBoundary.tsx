import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--rf-app-bg)] text-[var(--rf-app-text)] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] p-6 shadow-lg space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 mx-auto flex items-center justify-center border border-amber-200 dark:border-amber-800">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-[var(--rf-app-text)]">
                Rétablissement de l’affichage
              </h2>
              <p className="text-sm text-[var(--rf-app-muted)] leading-relaxed">
                Une erreur d’affichage s’est produite sur cet écran. Vous pouvez réessayer ou recharger l’application.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-left overflow-x-auto text-xs font-mono text-amber-800 dark:text-amber-200 max-h-32">
                {this.state.error.message || String(this.state.error)}
              </div>
            )}

            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={this.handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-border)]/50 text-[var(--rf-app-text)] text-xs font-semibold transition border border-[var(--rf-app-border)]"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Réessayer</span>
              </button>

              <button
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] text-xs font-semibold transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Recharger la page</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
