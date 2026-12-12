import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('CampusFind ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center p-6">
          <div className="glass-card rounded-xl max-w-lg w-full p-6 space-y-4">
            <h1 className="text-xl font-bold text-[#0d1c2e]">Something went wrong</h1>
            <p className="text-sm text-[#464555] break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#4f46e5] text-white text-sm font-semibold hover:bg-[#3525cd] transition-colors"
            >
              Reload CampusFind
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
