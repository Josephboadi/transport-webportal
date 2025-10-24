import React from "react";

// Code splitting types
export interface LazyComponentConfig {
  fallback?: React.ComponentType;
  errorComponent?: React.ComponentType<{ error: Error; retry: () => void }>;
  timeout?: number;
  retryLimit?: number;
  preload?: boolean;
  suspense?: boolean;
}

export interface ChunkInfo {
  name: string;
  size: number;
  loaded: boolean;
  loading: boolean;
  error: Error | null;
}

export interface CodeSplittingConfig {
  enablePreloading: boolean;
  enablePrefetching: boolean;
  chunkTimeout: number;
  retryLimit: number;
  enableServiceWorker: boolean;
  cacheStrategy: "cache-first" | "network-first" | "stale-while-revalidate";
}

// Chunk registry
class ChunkRegistry {
  private chunks: Map<string, ChunkInfo> = new Map();
  private loadPromises: Map<string, Promise<unknown>> = new Map();

  // Register chunk
  register(name: string, loadFn: () => Promise<unknown>): void {
    this.chunks.set(name, {
      name,
      size: 0,
      loaded: false,
      loading: false,
      error: null,
    });

    // Store load function for later use
    (loadFn as unknown as { _chunkName: string })._chunkName = name;
  }

  // Get chunk info
  getChunk(name: string): ChunkInfo | undefined {
    return this.chunks.get(name);
  }

  // Get all chunks
  getAllChunks(): ChunkInfo[] {
    return Array.from(this.chunks.values());
  }

  // Update chunk status
  updateChunk(name: string, updates: Partial<ChunkInfo>): void {
    const chunk = this.chunks.get(name);
    if (chunk) {
      this.chunks.set(name, { ...chunk, ...updates });
    }
  }

  // Load chunk
  async loadChunk(
    name: string,
    loadFn: () => Promise<unknown>
  ): Promise<unknown> {
    // Return existing promise if loading
    if (this.loadPromises.has(name)) {
      return this.loadPromises.get(name);
    }

    // Check if already loaded
    const chunk = this.chunks.get(name);
    if (chunk?.loaded) {
      return chunk;
    }

    // Start loading
    this.updateChunk(name, { loading: true, error: null });

    const loadPromise = this.executeLoad(name, loadFn);
    this.loadPromises.set(name, loadPromise);

    try {
      const result = await loadPromise;
      this.updateChunk(name, {
        loaded: true,
        loading: false,
        error: null,
        size: this.estimateChunkSize(result),
      });
      this.loadPromises.delete(name);
      return result;
    } catch (error) {
      this.updateChunk(name, {
        loaded: false,
        loading: false,
        error: error as Error,
      });
      this.loadPromises.delete(name);
      throw error;
    }
  }

  // Execute load with timeout and retry
  private async executeLoad(
    name: string,
    loadFn: () => Promise<unknown>
  ): Promise<unknown> {
    const config = getCodeSplittingConfig();
    let attempts = 0;
    const maxAttempts = config.retryLimit;

    while (attempts < maxAttempts) {
      try {
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(
            () => reject(new Error("Chunk load timeout")),
            config.chunkTimeout
          );
        });

        return await Promise.race([loadFn(), timeoutPromise]);
      } catch (error) {
        attempts++;
        if (attempts >= maxAttempts) {
          throw error;
        }

        // Exponential backoff
        await new Promise((resolve) =>
          setTimeout(resolve, Math.pow(2, attempts) * 1000)
        );
      }
    }

    throw new Error("Failed to load chunk after retries");
  }

  // Estimate chunk size (rough approximation)
  private estimateChunkSize(chunk: unknown): number {
    if (typeof chunk === "function") {
      return chunk.toString().length;
    }
    return JSON.stringify(chunk).length;
  }

  // Preload chunk
  preloadChunk(name: string, loadFn: () => Promise<unknown>): void {
    if (!this.chunks.has(name)) {
      this.register(name, loadFn);
    }

    const chunk = this.chunks.get(name);
    if (chunk && !chunk.loaded && !chunk.loading) {
      // Load in background without blocking
      this.loadChunk(name, loadFn).catch(() => {
        // Ignore preload errors
      });
    }
  }

  // Clear registry
  clear(): void {
    this.chunks.clear();
    this.loadPromises.clear();
  }
}

// Global chunk registry
const chunkRegistry = new ChunkRegistry();

// Lazy component factory
export function createLazyComponent<
  T extends React.ComponentType<Record<string, unknown>>
>(
  loadFn: () => Promise<{ default: T }>,
  config: LazyComponentConfig = {}
): React.ComponentType<Record<string, unknown>> {
  const {
    fallback: Fallback = () => React.createElement("div", null, "Loading..."),
    errorComponent: ErrorComponent,
    timeout = 10000,
    retryLimit = 3,
    preload = false,
    suspense = true,
  } = config;

  // Generate chunk name
  const chunkName = generateChunkName(loadFn);

  // Register chunk
  chunkRegistry.register(chunkName, loadFn);

  // Preload if requested
  if (preload) {
    chunkRegistry.preloadChunk(chunkName, loadFn);
  }

  // Create lazy component with error handling
  const LazyComponent = React.lazy(() => {
    return new Promise<{ default: T }>((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`Component load timeout: ${chunkName}`));
      }, timeout);

      chunkRegistry
        .loadChunk(chunkName, loadFn)
        .then((module) => {
          clearTimeout(timeoutId);
          resolve(module as { default: T });
        })
        .catch((error) => {
          clearTimeout(timeoutId);
          reject(error);
        });
    });
  });

  // Wrap with error boundary if error component provided
  if (ErrorComponent) {
    const WrappedComponent = (props: React.ComponentProps<T>) => {
      return React.createElement(
        ErrorBoundary,
        {
          fallback: ErrorComponent,
          onError: (error) => {
            console.error(`Failed to load component ${chunkName}:`, error);
          },
        },
        React.createElement(
          suspense ? React.Suspense : React.Fragment,
          suspense ? { fallback: React.createElement(Fallback) } : {},
          React.createElement(
            LazyComponent as React.ComponentType<React.ComponentProps<T>>,
            props
          )
        )
      );
    };

    return WrappedComponent as React.ComponentType<Record<string, unknown>>;
  }

  // Wrap with suspense if requested
  if (suspense) {
    const SuspenseWrapper = (props: React.ComponentProps<T>) => {
      return React.createElement(
        React.Suspense,
        { fallback: React.createElement(Fallback) },
        React.createElement(
          LazyComponent as React.ComponentType<React.ComponentProps<T>>,
          props
        )
      );
    };

    return SuspenseWrapper as React.ComponentType<Record<string, unknown>>;
  }

  return LazyComponent as unknown as React.ComponentType<
    Record<string, unknown>
  >;
}

// Error boundary for lazy components
interface ErrorBoundaryProps {
  fallback: React.ComponentType<{ error: Error; retry: () => void }>;
  onError?: (error: Error) => void;
  children?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  private retryCount = 0;
  private maxRetries = 3;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.props.onError?.(error);
    console.error("Lazy component error:", error, errorInfo);
  }

  retry = () => {
    if (this.retryCount < this.maxRetries) {
      this.retryCount++;
      this.setState({ hasError: false, error: null });
    }
  };

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback;
      return React.createElement(FallbackComponent, {
        error: this.state.error,
        retry: this.retry,
      });
    }

    return this.props.children || null;
  }
}

// Route-based code splitting
export function createLazyRoute<
  T extends React.ComponentType<Record<string, unknown>>
>(
  loadFn: () => Promise<{ default: T }>,
  routeConfig: LazyComponentConfig & {
    path?: string;
    preloadOnHover?: boolean;
    preloadOnVisible?: boolean;
  } = {}
): {
  component: React.ComponentType<Record<string, unknown>>;
  preload: () => void;
  preloadOnHover: () => void;
  preloadOnVisible: () => void;
} {
  const {
    path = "",
    preloadOnHover = false,
    preloadOnVisible = false,
    ...componentConfig
  } = routeConfig;

  const component = createLazyComponent(loadFn, componentConfig);
  const chunkName = generateChunkName(loadFn);

  const preload = () => {
    chunkRegistry.preloadChunk(chunkName, loadFn);
  };

  const preloadOnHoverFn = () => {
    if (preloadOnHover) {
      preload();
    }
  };

  const preloadOnVisibleFn = () => {
    if (preloadOnVisible) {
      // Use Intersection Observer for visibility-based preloading
      if (typeof window !== "undefined" && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                preload();
                observer.disconnect();
              }
            });
          },
          { threshold: 0.1 }
        );

        // Observe route links or triggers
        const routeElements = document.querySelectorAll(
          `[data-route="${path}"]`
        );
        routeElements.forEach((element) => observer.observe(element));
      }
    }
  };

  return {
    component,
    preload,
    preloadOnHover: preloadOnHoverFn,
    preloadOnVisible: preloadOnVisibleFn,
  };
}

// Hook for code splitting management
export function useCodeSplitting() {
  const [chunks, setChunks] = React.useState<ChunkInfo[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    // Update chunks periodically
    const interval = setInterval(() => {
      setChunks(chunkRegistry.getAllChunks());
      setIsLoading(chunkRegistry.getAllChunks().some((chunk) => chunk.loading));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Preload chunk
  const preloadChunk = React.useCallback(
    (name: string, loadFn: () => Promise<unknown>) => {
      chunkRegistry.preloadChunk(name, loadFn);
    },
    []
  );

  // Load chunk
  const loadChunk = React.useCallback(
    async (name: string, loadFn: () => Promise<unknown>) => {
      return chunkRegistry.loadChunk(name, loadFn);
    },
    []
  );

  // Get chunk status
  const getChunkStatus = React.useCallback((name: string) => {
    return chunkRegistry.getChunk(name);
  }, []);

  // Clear chunks
  const clearChunks = React.useCallback(() => {
    chunkRegistry.clear();
  }, []);

  return {
    chunks,
    isLoading,
    preloadChunk,
    loadChunk,
    getChunkStatus,
    clearChunks,
  };
}

// Service worker integration for chunk caching
export class ChunkServiceWorker {
  private sw: ServiceWorker | null = null;
  private config: CodeSplittingConfig;

  constructor(config: CodeSplittingConfig) {
    this.config = config;
    this.initialize();
  }

  private async initialize(): Promise<void> {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      this.sw = registration.active;
    } catch (error) {
      console.warn("Service worker not available:", error);
    }
  }

  // Cache chunk
  async cacheChunk(name: string, url: string): Promise<void> {
    if (!this.sw || !this.config.enableServiceWorker) return;

    try {
      // Send message to service worker to cache chunk
      this.sw.postMessage({
        type: "CACHE_CHUNK",
        payload: { name, url, strategy: this.config.cacheStrategy },
      });
    } catch (error) {
      console.warn("Failed to cache chunk:", error);
    }
  }

  // Preload chunk
  async preloadChunk(name: string, url: string): Promise<void> {
    if (!this.sw || !this.config.enablePreloading) return;

    try {
      // Send message to service worker to preload chunk
      this.sw.postMessage({
        type: "PRELOAD_CHUNK",
        payload: { name, url },
      });
    } catch (error) {
      console.warn("Failed to preload chunk:", error);
    }
  }

  // Get cached chunks
  async getCachedChunks(): Promise<string[]> {
    if (!this.sw) return [];

    try {
      // Send message to service worker to get cached chunks
      return new Promise((resolve) => {
        const handleMessage = (event: MessageEvent) => {
          if (event.data.type === "CACHED_CHUNKS") {
            navigator.serviceWorker.removeEventListener(
              "message",
              handleMessage
            );
            resolve(event.data.payload);
          }
        };

        navigator.serviceWorker.addEventListener("message", handleMessage);
        this.sw?.postMessage({ type: "GET_CACHED_CHUNKS" });
      });
    } catch (error) {
      console.warn("Failed to get cached chunks:", error);
      return [];
    }
  }
}

// Utility functions
function generateChunkName(loadFn: () => Promise<unknown>): string {
  const fnStr = loadFn.toString();
  const match = fnStr.match(/import\(['"]([^'"]+)['"]\)/);
  if (match) {
    return match[1]
      .split("/")
      .pop()!
      .replace(/\.[^/.]+$/, "");
  }

  // Fallback to function name hash
  const hash = simpleHash(fnStr);
  return `chunk_${hash}`;
}

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}

function getCodeSplittingConfig(): CodeSplittingConfig {
  return {
    enablePreloading: true,
    enablePrefetching: true,
    chunkTimeout: 10000,
    retryLimit: 3,
    enableServiceWorker: true,
    cacheStrategy: "network-first",
  };
}

// Performance monitoring for code splitting
export class CodeSplittingAnalytics {
  private metrics: Map<
    string,
    {
      loadTime: number;
      loadCount: number;
      errorCount: number;
      retryCount: number;
    }
  > = new Map();

  // Record chunk load
  recordLoad(chunkName: string, loadTime: number, success: boolean): void {
    const existing = this.metrics.get(chunkName) || {
      loadTime: 0,
      loadCount: 0,
      errorCount: 0,
      retryCount: 0,
    };

    this.metrics.set(chunkName, {
      loadTime: existing.loadTime + loadTime,
      loadCount: existing.loadCount + 1,
      errorCount: existing.errorCount + (success ? 0 : 1),
      retryCount: existing.retryCount,
    });
  }

  // Record retry
  recordRetry(chunkName: string): void {
    const existing = this.metrics.get(chunkName) || {
      loadTime: 0,
      loadCount: 0,
      errorCount: 0,
      retryCount: 0,
    };

    this.metrics.set(chunkName, {
      ...existing,
      retryCount: existing.retryCount + 1,
    });
  }

  // Get analytics
  getAnalytics(): {
    totalChunks: number;
    totalLoadTime: number;
    averageLoadTime: number;
    errorRate: number;
    retryRate: number;
    chunkMetrics: Record<string, unknown>;
  } {
    const chunks = Array.from(this.metrics.entries());
    const totalChunks = chunks.length;
    const totalLoadTime = chunks.reduce(
      (sum, [, metrics]) => sum + metrics.loadTime,
      0
    );
    const totalErrors = chunks.reduce(
      (sum, [, metrics]) => sum + metrics.errorCount,
      0
    );
    const totalRetries = chunks.reduce(
      (sum, [, metrics]) => sum + metrics.retryCount,
      0
    );
    const totalLoads = chunks.reduce(
      (sum, [, metrics]) => sum + metrics.loadCount,
      0
    );

    return {
      totalChunks,
      totalLoadTime,
      averageLoadTime: totalLoads > 0 ? totalLoadTime / totalLoads : 0,
      errorRate: totalLoads > 0 ? totalErrors / totalLoads : 0,
      retryRate: totalLoads > 0 ? totalRetries / totalLoads : 0,
      chunkMetrics: Object.fromEntries(chunks),
    };
  }

  // Clear analytics
  clear(): void {
    this.metrics.clear();
  }
}

// Create code splitting service
export function createCodeSplittingService(
  config?: Partial<CodeSplittingConfig>
): {
  createLazyComponent: <T extends React.ComponentType<Record<string, unknown>>>(
    loadFn: () => Promise<{ default: T }>,
    config?: LazyComponentConfig
  ) => React.ComponentType<Record<string, unknown>>;
  createLazyRoute: <T extends React.ComponentType<Record<string, unknown>>>(
    loadFn: () => Promise<{ default: T }>,
    routeConfig?: LazyComponentConfig & {
      path?: string;
      preloadOnHover?: boolean;
      preloadOnVisible?: boolean;
    }
  ) => {
    component: React.ComponentType<Record<string, unknown>>;
    preload: () => void;
    preloadOnHover: () => void;
    preloadOnVisible: () => void;
  };
  serviceWorker: ChunkServiceWorker;
  analytics: CodeSplittingAnalytics;
} {
  const finalConfig: CodeSplittingConfig = {
    enablePreloading: true,
    enablePrefetching: true,
    chunkTimeout: 10000,
    retryLimit: 3,
    enableServiceWorker: true,
    cacheStrategy: "network-first",
    ...config,
  };

  const serviceWorker = new ChunkServiceWorker(finalConfig);
  const analytics = new CodeSplittingAnalytics();

  return {
    createLazyComponent,
    createLazyRoute,
    serviceWorker,
    analytics,
  };
}
