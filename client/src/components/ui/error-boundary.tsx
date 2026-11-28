import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './button';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Something went wrong while rendering this view.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[50vh] items-center justify-center p-6">
          <div className="max-w-md rounded-2xl border bg-card p-6 text-center shadow-card" role="alert">
            <AlertTriangle className="mx-auto h-10 w-10 text-warning" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-semibold">Display Error Encountered</h2>
            <p className="mt-1 text-sm text-muted-foreground">{this.state.errorMessage}</p>
            <Button
              className="mt-4"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try Recovering View
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
