"use client";

import React, { Component, ReactNode } from "react";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  section?: string;
  onError?: (error: Error, info: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.setState({ errorInfo: info });
    this.props.onError?.(error, info);

    if (typeof window !== "undefined") {
      const sentryWindow = window as unknown as {
        __Sentry?: {
          captureException: (
            error: Error,
            options?: Record<string, unknown>
          ) => void;
        };
      };
      sentryWindow.__Sentry?.captureException(error, {
        contexts: {
          react: {
            componentStack: info.componentStack,
          },
        },
      });
    }

    console.error(
      `[ErrorBoundary${this.props.section ? ` — ${this.props.section}` : ""}]`,
      error,
      info
    );
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return <>{this.props.fallback}</>;
      }

      return (
        <Card className="border border-red-200 bg-red-50 my-4">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-red-800">
                  Something went wrong
                  {this.props.section && ` in ${this.props.section}`}
                </h3>
                <p className="text-xs text-red-700 mt-1">
                  {this.state.error?.message ||
                    "An unexpected error occurred. The error has been reported."}
                </p>

                {process.env.NODE_ENV === "development" &&
                  this.state.errorInfo && (
                    <details className="mt-3">
                      <summary className="text-xs text-red-600 cursor-pointer font-medium">
                        Technical details (dev only)
                      </summary>
                      <pre className="mt-2 text-[10px] text-red-800 bg-red-100 p-3 rounded-lg overflow-auto max-h-40">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </details>
                  )}

                <div className="flex items-center gap-3 mt-4">
                  <Button
                    size="sm"
                    onClick={this.handleReset}
                    className="bg-red-600 hover:bg-red-700 text-white text-xs h-8"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                    Try Again
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => (window.location.href = "/dashboard")}
                    className="text-xs h-8 border-red-200 text-red-700 hover:bg-red-50"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                    Back to Dashboard
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
