import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RotateCcw, ShieldAlert, Trash2 } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ChristFire ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetSaveAndReload = () => {
    try {
      localStorage.removeItem('christfire_omega_v10_save');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#05070f] text-slate-100 flex items-center justify-center p-5">
          <div className="max-w-md w-full bg-[#0e1633] border border-amber-400/50 rounded-2xl p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6 text-amber-400" />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-serif font-black text-amber-300 m-0">
                Sanctuary Recovery Mode
              </h1>
              <p className="text-xs text-slate-300 leading-relaxed m-0">
                ChristFire encountered an unexpected state and paused safely to protect your progress.
              </p>
            </div>
            <div className="p-2.5 bg-[#070b1a] border border-slate-800 rounded-xl text-[11px] font-mono text-rose-300 break-words">
              {this.state.errorMessage}
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload Game</span>
              </button>
              <button
                type="button"
                onClick={this.handleResetSaveAndReload}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-rose-500/40 text-rose-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Local Cache &amp; Restart</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
