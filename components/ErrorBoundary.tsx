'use client';

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-light-surface px-6">
          <div className="max-w-md w-full rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant p-8 flex flex-col gap-4 text-center shadow-sm">
            <h1 className="font-headline text-[32px] leading-[36px] text-light-on-surface">
              Something went wrong
            </h1>
            <p className="font-body text-[14px] leading-5 text-light-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mx-auto px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors"
            >
              Reload Deskframe
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
