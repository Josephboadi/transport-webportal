import React from "react";

// Performance types
export interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  apiResponseTime: number;
  memoryUsage: number;
  bundleSize: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  firstInputDelay: number;
  timeToInteractive: number;
}

export interface PerformanceConfig {
  enableMonitoring: boolean;
  enableBundleAnalysis: boolean;
  enableMemoryTracking: boolean;
  enableNetworkTracking: boolean;
  sampleRate: number;
  maxSamples: number;
  reportEndpoint?: string;
}

export interface PerformanceEntryData {
  name: string;
  startTime: number;
  duration: number;
  type: "navigation" | "render" | "api" | "resource" | "custom";
  metadata?: Record<string, unknown>;
}

// Performance monitoring service
export class PerformanceService {
  private config: PerformanceConfig;
  private entries: PerformanceEntryData[] = [];
  private observers: PerformanceObserver[] = [];
  private startTime: number = Date.now();

  constructor(config: PerformanceConfig) {
    this.config = config;
    this.initializeObservers();
  }

  // Initialize performance observers
  private initializeObservers(): void {
    if (typeof window === "undefined" || !window.performance) return;

    // Navigation timing
    if ("PerformanceObserver" in window) {
      try {
        const navObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (entry.entryType === "navigation") {
              const navEntry = entry as PerformanceNavigationTiming;
              this.addEntry({
                name: "page-navigation",
                startTime: navEntry.startTime,
                duration: navEntry.duration,
                type: "navigation",
                metadata: {
                  domContentLoaded:
                    navEntry.domContentLoadedEventEnd -
                    navEntry.domContentLoadedEventStart,
                  loadComplete: navEntry.loadEventEnd - navEntry.loadEventStart,
                },
              });
            }
          });
        });
        navObserver.observe({ entryTypes: ["navigation"] });
        this.observers.push(navObserver);
      } catch (e) {
        console.warn("Navigation observer not supported:", e);
      }

      // Resource timing
      try {
        const resourceObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (entry.entryType === "resource") {
              const resEntry = entry as PerformanceResourceTiming;
              this.addEntry({
                name: resEntry.name,
                startTime: resEntry.startTime,
                duration: resEntry.duration,
                type: "resource",
                metadata: {
                  size: resEntry.transferSize || 0,
                  type: resEntry.initiatorType,
                },
              });
            }
          });
        });
        resourceObserver.observe({ entryTypes: ["resource"] });
        this.observers.push(resourceObserver);
      } catch (e) {
        console.warn("Resource observer not supported:", e);
      }
    }

    // Core Web Vitals
    this.trackCoreWebVitals();
  }

  // Track Core Web Vitals
  private trackCoreWebVitals(): void {
    // First Contentful Paint
    this.observePerformanceEntry("paint", (entry) => {
      if (entry.name === "first-contentful-paint") {
        this.addEntry({
          name: "first-contentful-paint",
          startTime: 0,
          duration: entry.startTime,
          type: "custom",
        });
      }
    });

    // Largest Contentful Paint
    this.observePerformanceEntry("largest-contentful-paint", (entry) => {
      const lcpEntry = entry as LargestContentfulPaint;
      this.addEntry({
        name: "largest-contentful-paint",
        startTime: 0,
        duration: lcpEntry.startTime,
        type: "custom",
        metadata: {
          element: lcpEntry.element?.tagName,
          url: lcpEntry.url,
        },
      });
    });

    // Cumulative Layout Shift
    this.observePerformanceEntry("layout-shift", (entry) => {
      const lsEntry = entry as unknown as {
        value: number;
        hadRecentInput: boolean;
      };
      if (!lsEntry.hadRecentInput) {
        this.addEntry({
          name: "cumulative-layout-shift",
          startTime: 0,
          duration: lsEntry.value,
          type: "custom",
        });
      }
    });

    // First Input Delay
    this.observePerformanceEntry("first-input", (entry) => {
      const fiEntry = entry as unknown as { processingStart: number };
      this.addEntry({
        name: "first-input-delay",
        startTime: 0,
        duration: fiEntry.processingStart - entry.startTime,
        type: "custom",
      });
    });
  }

  // Observe performance entries
  private observePerformanceEntry(
    type: string,
    callback: (entry: PerformanceEntry) => void
  ): void {
    if ("PerformanceObserver" in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(callback);
        });
        observer.observe({ entryTypes: [type] });
        this.observers.push(observer);
      } catch (e) {
        console.warn(`${type} observer not supported:`, e);
      }
    }
  }

  // Add performance entry
  addEntry(entry: PerformanceEntryData): void {
    if (!this.config.enableMonitoring) return;

    this.entries.push(entry);

    // Limit entries
    if (this.entries.length > this.config.maxSamples) {
      this.entries = this.entries.slice(-this.config.maxSamples);
    }

    // Report if endpoint configured
    if (this.config.reportEndpoint) {
      this.reportEntry(entry);
    }
  }

  // Measure render performance
  measureRender(componentName: string, renderFn: () => void): void {
    if (!this.config.enableMonitoring) return;

    const startMark = `${componentName}-start`;
    const endMark = `${componentName}-end`;
    const measureName = `${componentName}-render`;

    performance.mark(startMark);
    renderFn();
    performance.mark(endMark);
    performance.measure(measureName, startMark, endMark);

    const measure = performance.getEntriesByName(measureName, "measure")[0];
    if (measure) {
      this.addEntry({
        name: componentName,
        startTime: measure.startTime,
        duration: measure.duration,
        type: "render",
      });
    }
  }

  // Measure API performance
  async measureApiCall<T>(name: string, apiCall: () => Promise<T>): Promise<T> {
    if (!this.config.enableMonitoring) {
      return apiCall();
    }

    const startTime = performance.now();
    try {
      const result = await apiCall();
      const duration = performance.now() - startTime;

      this.addEntry({
        name,
        startTime,
        duration,
        type: "api",
        metadata: { success: true },
      });

      return result;
    } catch (error) {
      const duration = performance.now() - startTime;

      this.addEntry({
        name,
        startTime,
        duration,
        type: "api",
        metadata: {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        },
      });

      throw error;
    }
  }

  // Get performance metrics
  getMetrics(): PerformanceMetrics {
    const navigation = performance.getEntriesByType(
      "navigation"
    )[0] as PerformanceNavigationTiming;

    return {
      loadTime: navigation
        ? navigation.loadEventEnd - navigation.loadEventStart
        : 0,
      renderTime: this.getAverageRenderTime(),
      apiResponseTime: this.getAverageApiResponseTime(),
      memoryUsage: this.getMemoryUsage(),
      bundleSize: this.getBundleSize(),
      firstContentfulPaint: this.getMetricByName("first-contentful-paint"),
      largestContentfulPaint: this.getMetricByName("largest-contentful-paint"),
      cumulativeLayoutShift: this.getMetricByName("cumulative-layout-shift"),
      firstInputDelay: this.getMetricByName("first-input-delay"),
      timeToInteractive: this.getTimeToInteractive(),
    };
  }

  // Get average render time
  private getAverageRenderTime(): number {
    const renderEntries = this.entries.filter((e) => e.type === "render");
    if (renderEntries.length === 0) return 0;

    const total = renderEntries.reduce((sum, entry) => sum + entry.duration, 0);
    return total / renderEntries.length;
  }

  // Get average API response time
  private getAverageApiResponseTime(): number {
    const apiEntries = this.entries.filter((e) => e.type === "api");
    if (apiEntries.length === 0) return 0;

    const total = apiEntries.reduce((sum, entry) => sum + entry.duration, 0);
    return total / apiEntries.length;
  }

  // Get memory usage
  private getMemoryUsage(): number {
    if ("memory" in performance) {
      return (performance as unknown as { memory: { usedJSHeapSize: number } })
        .memory.usedJSHeapSize;
    }
    return 0;
  }

  // Get bundle size
  private getBundleSize(): number {
    const resourceEntries = this.entries.filter(
      (e) => e.type === "resource" && e.metadata?.type === "script"
    );

    return resourceEntries.reduce(
      (total, entry) => total + (Number(entry.metadata?.size) || 0),
      0
    );
  }

  // Get metric by name
  private getMetricByName(name: string): number {
    const entry = this.entries.find((e) => e.name === name);
    return entry ? entry.duration : 0;
  }

  // Get time to interactive
  private getTimeToInteractive(): number {
    const navigation = performance.getEntriesByType(
      "navigation"
    )[0] as PerformanceNavigationTiming;
    if (!navigation) return 0;

    // TTI approximation
    return navigation.domInteractive - navigation.startTime;
  }

  // Report entry to endpoint
  private async reportEntry(entry: PerformanceEntryData): Promise<void> {
    if (!this.config.reportEndpoint) return;

    try {
      await fetch(this.config.reportEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entry,
          userAgent: navigator.userAgent,
          url: window.location.href,
          timestamp: Date.now(),
        }),
      });
    } catch (error) {
      console.warn("Failed to report performance entry:", error);
    }
  }

  // Get performance entries
  getEntries(type?: PerformanceEntryData["type"]): PerformanceEntryData[] {
    return type ? this.entries.filter((e) => e.type === type) : this.entries;
  }

  // Clear entries
  clearEntries(): void {
    this.entries = [];
  }

  // Cleanup
  cleanup(): void {
    this.observers.forEach((observer) => observer.disconnect());
    this.observers = [];
    this.entries = [];
  }
}

// React hook for performance monitoring
export function usePerformance(config?: Partial<PerformanceConfig>) {
  const [metrics, setMetrics] = React.useState<PerformanceMetrics | null>(null);
  const [entries, setEntries] = React.useState<PerformanceEntryData[]>([]);
  const [isMonitoring, setIsMonitoring] = React.useState(false);

  const serviceRef = React.useRef<PerformanceService | null>(null);

  React.useEffect(() => {
    const defaultConfig: PerformanceConfig = {
      enableMonitoring: true,
      enableBundleAnalysis: true,
      enableMemoryTracking: true,
      enableNetworkTracking: true,
      sampleRate: 1.0,
      maxSamples: 100,
      reportEndpoint: process.env.NEXT_PUBLIC_PERFORMANCE_ENDPOINT,
      ...config,
    };

    serviceRef.current = new PerformanceService(defaultConfig);
    setIsMonitoring(true);

    // Update metrics periodically
    const interval = setInterval(() => {
      if (serviceRef.current) {
        setMetrics(serviceRef.current.getMetrics());
        setEntries(serviceRef.current.getEntries());
      }
    }, 5000);

    return () => {
      clearInterval(interval);
      if (serviceRef.current) {
        serviceRef.current.cleanup();
      }
    };
  }, [config]);

  // Measure render performance
  const measureRender = React.useCallback(
    (componentName: string, renderFn: () => void) => {
      if (serviceRef.current) {
        serviceRef.current.measureRender(componentName, renderFn);
      } else {
        renderFn();
      }
    },
    []
  );

  // Measure API performance
  const measureApiCall = React.useCallback(
    async <T>(name: string, apiCall: () => Promise<T>): Promise<T> => {
      if (serviceRef.current) {
        return serviceRef.current.measureApiCall(name, apiCall);
      }
      return apiCall();
    },
    []
  );

  // Get performance score
  const getPerformanceScore = React.useCallback((): {
    overall: number;
    metrics: Record<string, number>;
  } => {
    if (!metrics) return { overall: 0, metrics: {} };

    const scores = {
      loadTime: Math.max(0, 100 - metrics.loadTime / 100), // 100ms = 100 points
      renderTime: Math.max(0, 100 - metrics.renderTime / 50), // 50ms = 100 points
      apiResponseTime: Math.max(0, 100 - metrics.apiResponseTime / 200), // 200ms = 100 points
      memoryUsage: Math.max(0, 100 - metrics.memoryUsage / (50 * 1024 * 1024)), // 50MB = 100 points
      firstContentfulPaint: Math.max(
        0,
        100 - metrics.firstContentfulPaint / 1000
      ), // 1s = 100 points
      largestContentfulPaint: Math.max(
        0,
        100 - metrics.largestContentfulPaint / 2500
      ), // 2.5s = 100 points
      cumulativeLayoutShift: Math.max(
        0,
        100 - metrics.cumulativeLayoutShift * 100
      ), // 0.1 = 100 points
      firstInputDelay: Math.max(0, 100 - metrics.firstInputDelay / 100), // 100ms = 100 points
    };

    const overall =
      Object.values(scores).reduce((sum, score) => sum + score, 0) /
      Object.keys(scores).length;

    return { overall, metrics: scores };
  }, [metrics]);

  return {
    metrics,
    entries,
    isMonitoring,
    measureRender,
    measureApiCall,
    getPerformanceScore,
  };
}

// Performance monitoring HOC
export function withPerformanceMonitoring<P extends object>(
  Component: React.ComponentType<P>,
  componentName?: string
) {
  return function PerformanceMonitoredComponent(props: P) {
    const { measureRender } = usePerformance();
    const name =
      componentName || Component.displayName || Component.name || "Component";

    const [isRendered, setIsRendered] = React.useState(false);

    React.useEffect(() => {
      if (!isRendered) {
        measureRender(name, () => {
          setIsRendered(true);
        });
      }
    }, [name, measureRender, isRendered]);

    return React.createElement(Component, props);
  };
}

// Performance utilities
export const performanceUtils = {
  // Check if performance API is available
  isSupported(): boolean {
    return typeof window !== "undefined" && "performance" in window;
  },

  // Get navigation timing
  getNavigationTiming(): PerformanceNavigationTiming | null {
    if (!this.isSupported()) return null;

    const entries = performance.getEntriesByType("navigation");
    return entries.length > 0
      ? (entries[0] as PerformanceNavigationTiming)
      : null;
  },

  // Get resource timing
  getResourceTiming(): PerformanceResourceTiming[] {
    if (!this.isSupported()) return [];

    return performance.getEntriesByType(
      "resource"
    ) as PerformanceResourceTiming[];
  },

  // Calculate performance score
  calculateScore(
    value: number,
    threshold: number,
    inverse: boolean = false
  ): number {
    if (inverse) {
      return Math.min(100, (threshold / value) * 100);
    }
    return Math.max(0, 100 - (value / threshold) * 100);
  },

  // Format bytes
  formatBytes(bytes: number): string {
    if (bytes === 0) return "0 B";

    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  },

  // Format time
  formatTime(milliseconds: number): string {
    if (milliseconds < 1000) {
      return `${milliseconds.toFixed(0)}ms`;
    }
    return `${(milliseconds / 1000).toFixed(2)}s`;
  },

  // Get performance recommendations
  getRecommendations(metrics: PerformanceMetrics): string[] {
    const recommendations: string[] = [];

    if (metrics.loadTime > 3000) {
      recommendations.push("Consider optimizing initial load time");
    }

    if (metrics.renderTime > 100) {
      recommendations.push(
        "Component render time is high, consider optimization"
      );
    }

    if (metrics.apiResponseTime > 1000) {
      recommendations.push(
        "API response time is slow, check server performance"
      );
    }

    if (metrics.memoryUsage > 100 * 1024 * 1024) {
      recommendations.push("Memory usage is high, check for memory leaks");
    }

    if (metrics.firstContentfulPaint > 2000) {
      recommendations.push(
        "First Contentful Paint is slow, optimize critical resources"
      );
    }

    if (metrics.largestContentfulPaint > 4000) {
      recommendations.push(
        "Largest Contentful Paint is slow, optimize main content"
      );
    }

    if (metrics.cumulativeLayoutShift > 0.25) {
      recommendations.push(
        "Cumulative Layout Shift is high, ensure proper element sizing"
      );
    }

    if (metrics.firstInputDelay > 300) {
      recommendations.push(
        "First Input Delay is high, optimize JavaScript execution"
      );
    }

    return recommendations;
  },

  // Analyze bundle size
  analyzeBundleSize(): {
    total: number;
    scripts: number;
    styles: number;
    images: number;
    other: number;
  } {
    const resources = this.getResourceTiming();

    const analysis = {
      total: 0,
      scripts: 0,
      styles: 0,
      images: 0,
      other: 0,
    };

    resources.forEach((resource) => {
      const size = resource.transferSize || 0;
      analysis.total += size;

      if (resource.initiatorType === "script") {
        analysis.scripts += size;
      } else if (
        resource.initiatorType === "link" &&
        resource.name.includes(".css")
      ) {
        analysis.styles += size;
      } else if (resource.initiatorType === "img") {
        analysis.images += size;
      } else {
        analysis.other += size;
      }
    });

    return analysis;
  },
};

// Create performance service instance
export function createPerformanceService(
  config?: Partial<PerformanceConfig>
): PerformanceService {
  const defaultConfig: PerformanceConfig = {
    enableMonitoring: true,
    enableBundleAnalysis: true,
    enableMemoryTracking: true,
    enableNetworkTracking: true,
    sampleRate: 1.0,
    maxSamples: 100,
    ...config,
  };

  return new PerformanceService(defaultConfig);
}
