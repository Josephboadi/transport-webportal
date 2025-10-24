import React from "react";

// Monitoring types
export interface MonitoringConfig {
  enableErrorTracking: boolean;
  enablePerformanceMonitoring: boolean;
  enableUserTracking: boolean;
  enableNetworkMonitoring: boolean;
  enableConsoleCapture: boolean;
  sampleRate: number;
  endpoint?: string;
  apiKey?: string;
  environment: "development" | "staging" | "production";
}

export interface MonitoringErrorEvent {
  id: string;
  timestamp: number;
  message: string;
  stack?: string;
  source: "javascript" | "network" | "console" | "unhandledrejection";
  level: "error" | "warning" | "info" | "debug";
  url: string;
  userAgent: string;
  userId?: string;
  sessionId: string;
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
}

export interface PerformanceEvent {
  id: string;
  timestamp: number;
  name: string;
  value: number;
  unit: "ms" | "bytes" | "count" | "percentage";
  type: "navigation" | "render" | "api" | "resource" | "custom";
  url: string;
  userId?: string;
  sessionId: string;
  tags?: Record<string, string>;
}

export interface UserEvent {
  id: string;
  timestamp: number;
  type: "click" | "pageview" | "scroll" | "form" | "custom";
  element?: string;
  page: string;
  userId?: string;
  sessionId: string;
  data?: Record<string, unknown>;
}

export interface NetworkEvent {
  id: string;
  timestamp: number;
  url: string;
  method: string;
  status: number;
  duration: number;
  size: number;
  success: boolean;
  userId?: string;
  sessionId: string;
  tags?: Record<string, string>;
}

// Session Manager
export class SessionManager {
  private sessionId: string;
  private userId: string | null = null;
  private startTime: number;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.startTime = Date.now();
  }

  // Generate session ID
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get session ID
  getSessionId(): string {
    return this.sessionId;
  }

  // Set user ID
  setUserId(userId: string): void {
    this.userId = userId;
  }

  // Get user ID
  getUserId(): string | null {
    return this.userId;
  }

  // Get session duration
  getSessionDuration(): number {
    return Date.now() - this.startTime;
  }

  // Reset session
  resetSession(): void {
    this.sessionId = this.generateSessionId();
    this.startTime = Date.now();
  }
}

// Error Tracking Service
export class ErrorTrackingService {
  private config: MonitoringConfig;
  private sessionManager: SessionManager;
  private errors: MonitoringErrorEvent[] = [];
  private listeners: Set<(error: MonitoringErrorEvent) => void> = new Set();

  constructor(config: MonitoringConfig, sessionManager: SessionManager) {
    this.config = config;
    this.sessionManager = sessionManager;
    this.initialize();
  }

  // Initialize error tracking
  private initialize(): void {
    if (!this.config.enableErrorTracking) return;

    // Global error handler
    window.addEventListener("error", (event: ErrorEvent) =>
      this.handleGlobalError(event)
    );

    // Unhandled promise rejection handler
    window.addEventListener(
      "unhandledrejection",
      this.handleUnhandledRejection.bind(this)
    );

    // Console error capture
    if (this.config.enableConsoleCapture) {
      this.interceptConsole();
    }
  }

  // Handle global error
  private handleGlobalError(event: ErrorEvent): void {
    const errorEvent: MonitoringErrorEvent = {
      id: this.generateId(),
      timestamp: Date.now(),
      message: event.message,
      stack: event.error?.stack,
      source: "javascript",
      level: "error",
      url: event.filename || window.location.href,
      userAgent: navigator.userAgent,
      userId: this.sessionManager.getUserId() || undefined,
      sessionId: this.sessionManager.getSessionId(),
      tags: {
        lineno: event.lineno?.toString(),
        colno: event.colno?.toString(),
      },
    };

    this.captureError(errorEvent);
  }

  // Handle unhandled promise rejection
  private handleUnhandledRejection(event: PromiseRejectionEvent): void {
    const errorEvent: MonitoringErrorEvent = {
      id: this.generateId(),
      timestamp: Date.now(),
      message: event.reason?.message || "Unhandled Promise Rejection",
      stack: event.reason?.stack,
      source: "unhandledrejection",
      level: "error",
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId: this.sessionManager.getUserId() || undefined,
      sessionId: this.sessionManager.getSessionId(),
    };

    this.captureError(errorEvent);
  }

  // Intercept console methods
  private interceptConsole(): void {
    const originalConsole = {
      error: console.error,
      warn: console.warn,
      info: console.info,
    };

    console.error = (...args: unknown[]) => {
      originalConsole.error.apply(console, args);
      this.captureConsoleError("error", args);
    };

    console.warn = (...args: unknown[]) => {
      originalConsole.warn.apply(console, args);
      this.captureConsoleError("warning", args);
    };

    console.info = (...args: unknown[]) => {
      originalConsole.info.apply(console, args);
      this.captureConsoleError("info", args);
    };
  }

  // Capture console error
  private captureConsoleError(
    level: "error" | "warning" | "info",
    args: unknown[]
  ): void {
    const errorEvent: MonitoringErrorEvent = {
      id: this.generateId(),
      timestamp: Date.now(),
      message: args.map((arg) => String(arg)).join(" "),
      source: "console",
      level,
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId: this.sessionManager.getUserId() || undefined,
      sessionId: this.sessionManager.getSessionId(),
    };

    this.captureError(errorEvent);
  }

  // Capture error
  captureError(error: Partial<MonitoringErrorEvent>): void {
    const errorEvent: MonitoringErrorEvent = {
      id: error.id || this.generateId(),
      timestamp: error.timestamp || Date.now(),
      message: error.message || "Unknown error",
      stack: error.stack,
      source: error.source || "javascript",
      level: error.level || "error",
      url: error.url || window.location.href,
      userAgent: navigator.userAgent,
      userId: this.sessionManager.getUserId() || undefined,
      sessionId: this.sessionManager.getSessionId(),
      tags: error.tags,
      extra: error.extra,
    };

    this.errors.push(errorEvent);
    this.notifyListeners(errorEvent);

    // Report to endpoint if configured
    if (this.config.endpoint) {
      this.reportError(errorEvent);
    }

    // Limit errors in memory
    if (this.errors.length > 100) {
      this.errors = this.errors.slice(-100);
    }
  }

  // Report error to endpoint
  private async reportError(error: MonitoringErrorEvent): Promise<void> {
    if (!this.config.endpoint || !this.shouldSample()) return;

    try {
      await fetch(this.config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": this.config.apiKey || "",
        },
        body: JSON.stringify({
          type: "error",
          data: error,
          environment: this.config.environment,
        }),
      });
    } catch (reportError) {
      console.warn("Failed to report error:", reportError);
    }
  }

  // Subscribe to error events
  subscribe(listener: (error: MonitoringErrorEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get errors
  getErrors(): MonitoringErrorEvent[] {
    return this.errors;
  }

  // Clear errors
  clearErrors(): void {
    this.errors = [];
  }

  // Notify listeners
  private notifyListeners(error: MonitoringErrorEvent): void {
    this.listeners.forEach((listener) => listener(error));
  }

  // Generate ID
  private generateId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Check if should sample
  private shouldSample(): boolean {
    return Math.random() < this.config.sampleRate;
  }
}

// Performance Monitoring Service
export class PerformanceMonitoringService {
  private config: MonitoringConfig;
  private sessionManager: SessionManager;
  private metrics: PerformanceEvent[] = [];
  private listeners: Set<(metric: PerformanceEvent) => void> = new Set();

  constructor(config: MonitoringConfig, sessionManager: SessionManager) {
    this.config = config;
    this.sessionManager = sessionManager;
    this.initialize();
  }

  // Initialize performance monitoring
  private initialize(): void {
    if (!this.config.enablePerformanceMonitoring) return;

    // Observe performance entries
    if ("PerformanceObserver" in window) {
      this.observeNavigation();
      this.observeResources();
      this.observePaint();
    }
  }

  // Observe navigation timing
  private observeNavigation(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (entry.entryType === "navigation") {
            const navEntry = entry as PerformanceNavigationTiming;
            this.captureMetric({
              name: "page-load-time",
              value: navEntry.loadEventEnd - navEntry.loadEventStart,
              unit: "ms",
              type: "navigation",
              tags: {
                domContentLoaded: (
                  navEntry.domContentLoadedEventEnd -
                  navEntry.domContentLoadedEventStart
                ).toString(),
                firstPaint: (
                  navEntry.responseStart - navEntry.requestStart
                ).toString(),
              },
            });
          }
        });
      });
      observer.observe({ entryTypes: ["navigation"] });
    } catch (error) {
      console.warn("Navigation timing not supported:", error);
    }
  }

  // Observe resource timing
  private observeResources(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (entry.entryType === "resource") {
            const resourceEntry = entry as PerformanceResourceTiming;
            this.captureMetric({
              name: "resource-load-time",
              value: resourceEntry.duration,
              unit: "ms",
              type: "resource",
              tags: {
                resourceType: resourceEntry.initiatorType,
                resourceSize: resourceEntry.transferSize?.toString(),
              },
            });
          }
        });
      });
      observer.observe({ entryTypes: ["resource"] });
    } catch (error) {
      console.warn("Resource timing not supported:", error);
    }
  }

  // Observe paint timing
  private observePaint(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (entry.entryType === "paint") {
            this.captureMetric({
              name: entry.name,
              value: entry.startTime,
              unit: "ms",
              type: "navigation",
            });
          }
        });
      });
      observer.observe({ entryTypes: ["paint"] });
    } catch (error) {
      console.warn("Paint timing not supported:", error);
    }
  }

  // Capture metric
  captureMetric(metric: Partial<PerformanceEvent>): void {
    const performanceEvent: PerformanceEvent = {
      id: metric.id || this.generateId(),
      timestamp: metric.timestamp || Date.now(),
      name: metric.name || "unknown",
      value: metric.value || 0,
      unit: metric.unit || "ms",
      type: metric.type || "custom",
      url: window.location.href,
      userId: this.sessionManager.getUserId() || undefined,
      sessionId: this.sessionManager.getSessionId(),
      tags: metric.tags,
    };

    this.metrics.push(performanceEvent);
    this.notifyListeners(performanceEvent);

    // Report to endpoint if configured
    if (this.config.endpoint) {
      this.reportMetric(performanceEvent);
    }

    // Limit metrics in memory
    if (this.metrics.length > 200) {
      this.metrics = this.metrics.slice(-200);
    }
  }

  // Report metric to endpoint
  private async reportMetric(metric: PerformanceEvent): Promise<void> {
    if (!this.config.endpoint || !this.shouldSample()) return;

    try {
      await fetch(this.config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": this.config.apiKey || "",
        },
        body: JSON.stringify({
          type: "performance",
          data: metric,
          environment: this.config.environment,
        }),
      });
    } catch (error) {
      console.warn("Failed to report metric:", error);
    }
  }

  // Subscribe to performance events
  subscribe(listener: (metric: PerformanceEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get metrics
  getMetrics(): PerformanceEvent[] {
    return this.metrics;
  }

  // Clear metrics
  clearMetrics(): void {
    this.metrics = [];
  }

  // Notify listeners
  private notifyListeners(metric: PerformanceEvent): void {
    this.listeners.forEach((listener) => listener(metric));
  }

  // Generate ID
  private generateId(): string {
    return `metric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Check if should sample
  private shouldSample(): boolean {
    return Math.random() < this.config.sampleRate;
  }
}

// Network Monitoring Service
export class NetworkMonitoringService {
  private config: MonitoringConfig;
  private sessionManager: SessionManager;
  private requests: NetworkEvent[] = [];
  private listeners: Set<(request: NetworkEvent) => void> = new Set();
  private originalFetch: typeof fetch;

  constructor(config: MonitoringConfig, sessionManager: SessionManager) {
    this.config = config;
    this.sessionManager = sessionManager;
    this.originalFetch = window.fetch;
    this.initialize();
  }

  // Initialize network monitoring
  private initialize(): void {
    if (!this.config.enableNetworkMonitoring) return;

    // Intercept fetch
    window.fetch = this.interceptFetch.bind(this);
  }

  // Intercept fetch calls
  private async interceptFetch(
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> {
    const startTime = Date.now();
    const url = typeof input === "string" ? input : input.toString();
    const method = init?.method || "GET";

    try {
      const response = await this.originalFetch(input, init);
      const duration = Date.now() - startTime;
      const size = parseInt(response.headers.get("content-length") || "0");

      const networkEvent: NetworkEvent = {
        id: this.generateId(),
        timestamp: startTime,
        url,
        method,
        status: response.status,
        duration,
        size,
        success: response.ok,
        userId: this.sessionManager.getUserId() || undefined,
        sessionId: this.sessionManager.getSessionId(),
        tags: {
          responseType: response.type,
          cache: response.headers.get("cache-control") || "",
        },
      };

      this.captureRequest(networkEvent);
      return response;
    } catch (error) {
      const duration = Date.now() - startTime;

      const networkEvent: NetworkEvent = {
        id: this.generateId(),
        timestamp: startTime,
        url,
        method,
        status: 0,
        duration,
        size: 0,
        success: false,
        userId: this.sessionManager.getUserId() || undefined,
        sessionId: this.sessionManager.getSessionId(),
        tags: {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      };

      this.captureRequest(networkEvent);
      throw error;
    }
  }

  // Capture request
  captureRequest(request: NetworkEvent): void {
    this.requests.push(request);
    this.notifyListeners(request);

    // Report to endpoint if configured
    if (this.config.endpoint) {
      this.reportRequest(request);
    }

    // Limit requests in memory
    if (this.requests.length > 100) {
      this.requests = this.requests.slice(-100);
    }
  }

  // Report request to endpoint
  private async reportRequest(request: NetworkEvent): Promise<void> {
    if (!this.config.endpoint || !this.shouldSample()) return;

    try {
      await fetch(this.config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": this.config.apiKey || "",
        },
        body: JSON.stringify({
          type: "network",
          data: request,
          environment: this.config.environment,
        }),
      });
    } catch (error) {
      console.warn("Failed to report request:", error);
    }
  }

  // Subscribe to network events
  subscribe(listener: (request: NetworkEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get requests
  getRequests(): NetworkEvent[] {
    return this.requests;
  }

  // Clear requests
  clearRequests(): void {
    this.requests = [];
  }

  // Restore original fetch
  restore(): void {
    window.fetch = this.originalFetch;
  }

  // Notify listeners
  private notifyListeners(request: NetworkEvent): void {
    this.listeners.forEach((listener) => listener(request));
  }

  // Generate ID
  private generateId(): string {
    return `request_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Check if should sample
  private shouldSample(): boolean {
    return Math.random() < this.config.sampleRate;
  }
}

// Main Monitoring Service
export class MonitoringService {
  private config: MonitoringConfig;
  private sessionManager: SessionManager;
  private errorTracking: ErrorTrackingService;
  private performanceMonitoring: PerformanceMonitoringService;
  private networkMonitoring: NetworkMonitoringService;

  constructor(config: MonitoringConfig) {
    this.config = config;
    this.sessionManager = new SessionManager();
    this.errorTracking = new ErrorTrackingService(config, this.sessionManager);
    this.performanceMonitoring = new PerformanceMonitoringService(
      config,
      this.sessionManager
    );
    this.networkMonitoring = new NetworkMonitoringService(
      config,
      this.sessionManager
    );
  }

  // Get session manager
  getSessionManager(): SessionManager {
    return this.sessionManager;
  }

  // Get error tracking service
  getErrorTracking(): ErrorTrackingService {
    return this.errorTracking;
  }

  // Get performance monitoring service
  getPerformanceMonitoring(): PerformanceMonitoringService {
    return this.performanceMonitoring;
  }

  // Get network monitoring service
  getNetworkMonitoring(): NetworkMonitoringService {
    return this.networkMonitoring;
  }

  // Set user ID
  setUserId(userId: string): void {
    this.sessionManager.setUserId(userId);
  }

  // Get monitoring summary
  getSummary(): {
    errors: number;
    metrics: number;
    requests: number;
    sessionDuration: number;
  } {
    return {
      errors: this.errorTracking.getErrors().length,
      metrics: this.performanceMonitoring.getMetrics().length,
      requests: this.networkMonitoring.getRequests().length,
      sessionDuration: this.sessionManager.getSessionDuration(),
    };
  }

  // Cleanup
  cleanup(): void {
    this.networkMonitoring.restore();
    this.errorTracking.clearErrors();
    this.performanceMonitoring.clearMetrics();
    this.networkMonitoring.clearRequests();
  }
}

// React hook for monitoring
export function useMonitoring(config?: Partial<MonitoringConfig>) {
  const [monitoringService] = React.useState(() => {
    const defaultConfig: MonitoringConfig = {
      enableErrorTracking: true,
      enablePerformanceMonitoring: true,
      enableUserTracking: true,
      enableNetworkMonitoring: true,
      enableConsoleCapture: true,
      sampleRate: 1.0,
      environment: process.env.NODE_ENV as
        | "development"
        | "staging"
        | "production",
      ...config,
    };

    return new MonitoringService(defaultConfig);
  });

  const [summary, setSummary] = React.useState(monitoringService.getSummary());

  React.useEffect(() => {
    const interval = setInterval(() => {
      setSummary(monitoringService.getSummary());
    }, 5000);

    return () => {
      clearInterval(interval);
      monitoringService.cleanup();
    };
  }, [monitoringService]);

  // Capture error
  const captureError = React.useCallback(
    (error: Partial<MonitoringErrorEvent>) => {
      monitoringService.getErrorTracking().captureError(error);
    },
    [monitoringService]
  );

  // Capture metric
  const captureMetric = React.useCallback(
    (metric: Partial<PerformanceEvent>) => {
      monitoringService.getPerformanceMonitoring().captureMetric(metric);
    },
    [monitoringService]
  );

  // Set user ID
  const setUserId = React.useCallback(
    (userId: string) => {
      monitoringService.setUserId(userId);
    },
    [monitoringService]
  );

  return {
    monitoringService,
    summary,
    captureError,
    captureMetric,
    setUserId,
  };
}

// Error Boundary Component
export class MonitoringErrorBoundary extends React.Component<
  {
    children: React.ReactNode;
    fallback?: React.ComponentType<{ error: Error; retry: () => void }>;
  },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: {
    children: React.ReactNode;
    fallback?: React.ComponentType<{ error: Error; retry: () => void }>;
  }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Report error to monitoring service
    // Note: Hook cannot be used in class component
  }

  retry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback;

      if (FallbackComponent) {
        return React.createElement(FallbackComponent, {
          error: this.state.error,
          retry: this.retry,
        });
      }

      return React.createElement(
        "div",
        {
          style: {
            padding: "20px",
            border: "1px solid #ff6b6b",
            borderRadius: "4px",
          },
        },
        [
          React.createElement("h2", { key: "title" }, "Something went wrong"),
          React.createElement(
            "p",
            { key: "message" },
            this.state.error.message
          ),
          React.createElement(
            "button",
            {
              key: "retry",
              onClick: this.retry,
              style: {
                padding: "8px 16px",
                background: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
              },
            },
            "Try again"
          ),
        ]
      );
    }

    return this.props.children;
  }
}

// Create monitoring service instance
export function createMonitoringService(
  config?: Partial<MonitoringConfig>
): MonitoringService {
  const defaultConfig: MonitoringConfig = {
    enableErrorTracking: true,
    enablePerformanceMonitoring: true,
    enableUserTracking: true,
    enableNetworkMonitoring: true,
    enableConsoleCapture: true,
    sampleRate: 1.0,
    environment: process.env.NODE_ENV as
      | "development"
      | "staging"
      | "production",
    ...config,
  };

  return new MonitoringService(defaultConfig);
}
