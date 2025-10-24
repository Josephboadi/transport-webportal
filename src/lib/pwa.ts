import React from "react";

// PWA types
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Navigator {
    standalone?: boolean;
  }
}
export interface PWAConfig {
  enableServiceWorker: boolean;
  enablePushNotifications: boolean;
  enableBackgroundSync: boolean;
  enableOfflineMode: boolean;
  cacheStrategy: "cache-first" | "network-first" | "stale-while-revalidate";
  cacheName: string;
  offlinePage: string;
  manifestPath: string;
  scope: string;
}

export interface ServiceWorkerStatus {
  supported: boolean;
  enabled: boolean;
  registered: boolean;
  installing: boolean;
  activated: boolean;
  error: Error | null;
}

export interface PushNotificationConfig {
  publicKey: string;
  vapidPublicKey: string;
  enabled: boolean;
  permissions: "default" | "granted" | "denied";
}

export interface OfflineConfig {
  enabled: boolean;
  cacheStrategy: "cache-first" | "network-first" | "stale-while-revalidate";
  cacheName: string;
  maxCacheSize: number;
  cacheExpiration: number;
  offlineIndicator: boolean;
}

export interface PendingSyncRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
  timestamp: number;
  key: Request;
}

// Service Worker Manager
export class ServiceWorkerManager {
  private config: PWAConfig;
  private registration: ServiceWorkerRegistration | null = null;
  private listeners: Set<(status: ServiceWorkerStatus) => void> = new Set();

  constructor(config: PWAConfig) {
    this.config = config;
    this.initialize();
  }

  // Initialize service worker
  private async initialize(): Promise<void> {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      this.notifyStatus({
        supported: false,
        enabled: false,
        registered: false,
        installing: false,
        activated: false,
        error: null,
      });
      return;
    }

    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: this.config.scope,
      });

      this.registration = registration;
      this.setupEventListeners();

      this.notifyStatus({
        supported: true,
        enabled: true,
        registered: true,
        installing: false,
        activated: registration.active !== null,
        error: null,
      });
    } catch (error) {
      this.notifyStatus({
        supported: true,
        enabled: false,
        registered: false,
        installing: false,
        activated: false,
        error: error as Error,
      });
    }
  }

  // Setup event listeners
  private setupEventListeners(): void {
    if (!this.registration) return;

    this.registration.addEventListener("updatefound", () => {
      const installingWorker = this.registration!.installing;
      if (installingWorker) {
        this.notifyStatus({
          supported: true,
          enabled: true,
          registered: true,
          installing: true,
          activated: false,
          error: null,
        });

        installingWorker.addEventListener("statechange", () => {
          if (
            installingWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            // New version available
            this.notifyNewVersionAvailable();
          }
        });
      }
    });

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      // Controller changed, reload page
      window.location.reload();
    });
  }

  // Notify status change
  private notifyStatus(status: ServiceWorkerStatus): void {
    this.listeners.forEach((listener) => listener(status));
  }

  // Notify new version available
  private notifyNewVersionAvailable(): void {
    // Custom event for new version
    window.dispatchEvent(new CustomEvent("sw-update-available"));
  }

  // Subscribe to status changes
  subscribe(listener: (status: ServiceWorkerStatus) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get current status
  getStatus(): ServiceWorkerStatus {
    return {
      supported: "serviceWorker" in navigator,
      enabled: this.registration !== null,
      registered: this.registration !== null,
      installing: this.registration?.installing !== null,
      activated: this.registration?.active !== null,
      error: null,
    };
  }

  // Skip waiting
  async skipWaiting(): Promise<void> {
    if (this.registration?.waiting) {
      this.registration.waiting.postMessage({ type: "SKIP_WAITING" });
    }
  }

  // Unregister service worker
  async unregister(): Promise<boolean> {
    if (this.registration) {
      const success = await this.registration.unregister();
      if (success) {
        this.registration = null;
        this.notifyStatus({
          supported: true,
          enabled: false,
          registered: false,
          installing: false,
          activated: false,
          error: null,
        });
      }
      return success;
    }
    return false;
  }
}

// Push Notification Manager
export class PushNotificationManager {
  private config: PushNotificationConfig;
  private registration: ServiceWorkerRegistration | null = null;
  private subscription: PushSubscription | null = null;

  constructor(config: PushNotificationConfig) {
    this.config = config;
  }

  // Initialize with service worker registration
  async initialize(registration: ServiceWorkerRegistration): Promise<void> {
    this.registration = registration;
    await this.checkPermissions();
  }

  // Check notification permissions
  async checkPermissions(): Promise<NotificationPermission> {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      this.config.permissions = permission as "default" | "granted" | "denied";
      return permission;
    }
    return "denied";
  }

  // Subscribe to push notifications
  async subscribe(): Promise<PushSubscription | null> {
    if (!this.registration || this.config.permissions !== "granted") {
      return null;
    }

    try {
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(
          this.config.vapidPublicKey
        ),
      });

      this.subscription = subscription;
      return subscription;
    } catch (error) {
      console.error("Failed to subscribe to push notifications:", error);
      return null;
    }
  }

  // Unsubscribe from push notifications
  async unsubscribe(): Promise<boolean> {
    if (this.subscription) {
      const success = await this.subscription.unsubscribe();
      this.subscription = null;
      return success;
    }
    return false;
  }

  // Get current subscription
  getSubscription(): PushSubscription | null {
    return this.subscription;
  }

  // Convert base64 to Uint8Array
  private urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }

    return outputArray;
  }

  // Show local notification
  showNotification(title: string, options: NotificationOptions = {}): void {
    if (this.config.permissions === "granted" && "Notification" in window) {
      new Notification(title, {
        icon: "/icon-192x192.png",
        badge: "/icon-192x192.png",
        ...options,
      });
    }
  }
}

// Offline Manager
export class OfflineManager {
  private config: OfflineConfig;
  private cache: Cache | null = null;
  private isOnline: boolean = navigator.onLine;
  private listeners: Set<(online: boolean) => void> = new Set();

  constructor(config: OfflineConfig) {
    this.config = config;
    this.initialize();
  }

  // Initialize offline functionality
  private async initialize(): Promise<void> {
    if ("caches" in window) {
      try {
        this.cache = await caches.open(
          this.config.cacheName || "offline-cache"
        );
      } catch (error) {
        console.error("Failed to open cache:", error);
      }
    }

    // Listen for online/offline events
    window.addEventListener("online", this.handleOnlineChange.bind(this));
    window.addEventListener("offline", this.handleOfflineChange.bind(this));
  }

  // Handle online change
  private handleOnlineChange(): void {
    this.isOnline = true;
    this.notifyListeners(true);

    // Sync any pending requests
    this.syncPendingRequests();
  }

  // Handle offline change
  private handleOfflineChange(): void {
    this.isOnline = false;
    this.notifyListeners(false);
  }

  // Notify listeners
  private notifyListeners(online: boolean): void {
    this.listeners.forEach((listener) => listener(online));
  }

  // Subscribe to online/offline changes
  subscribe(listener: (online: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get online status
  getOnlineStatus(): boolean {
    return this.isOnline;
  }

  // Cache response
  async cacheResponse(request: Request, response: Response): Promise<void> {
    if (!this.cache) return;

    try {
      await this.cache.put(request, response.clone());
    } catch (error) {
      console.error("Failed to cache response:", error);
    }
  }

  // Get cached response
  async getCachedResponse(request: Request): Promise<Response | null> {
    if (!this.cache) return null;

    try {
      const response = await this.cache.match(request);
      return response || null;
    } catch (error) {
      console.error("Failed to get cached response:", error);
      return null;
    }
  }

  // Sync pending requests
  private async syncPendingRequests(): Promise<void> {
    if (
      !("serviceWorker" in navigator) ||
      !navigator.serviceWorker.controller
    ) {
      return;
    }

    // Notify service worker to sync pending requests
    navigator.serviceWorker.controller.postMessage({
      type: "SYNC_PENDING_REQUESTS",
    });
  }

  // Store request for later sync
  async storeRequestForSync(request: Request): Promise<void> {
    if (!this.cache) return;

    try {
      const requestData = {
        url: request.url,
        method: request.method,
        headers: Object.fromEntries(request.headers.entries()),
        body: await request.text(),
        timestamp: Date.now(),
      };

      await this.cache.put(
        `/sync-request-${Date.now()}`,
        new Response(JSON.stringify(requestData))
      );
    } catch (error) {
      console.error("Failed to store request for sync:", error);
    }
  }

  // Get pending sync requests
  async getPendingSyncRequests(): Promise<PendingSyncRequest[]> {
    if (!this.cache) return [];

    try {
      const keys = await this.cache.keys();
      const syncKeys = keys.filter((key) => key.url.includes("/sync-request-"));
      const requests = [];

      for (const key of syncKeys) {
        const response = await this.cache.match(key);
        if (response) {
          const requestData = await response.json();
          requests.push({ ...requestData, key });
        }
      }

      return requests;
    } catch (error) {
      console.error("Failed to get pending sync requests:", error);
      return [];
    }
  }

  // Remove synced request
  async removeSyncRequest(key: Request): Promise<void> {
    if (!this.cache) return;

    try {
      await this.cache.delete(key);
    } catch (error) {
      console.error("Failed to remove sync request:", error);
    }
  }
}

// PWA Manager
export class PWAManager {
  private config: PWAConfig;
  private serviceWorkerManager: ServiceWorkerManager;
  private pushNotificationManager: PushNotificationManager;
  private offlineManager: OfflineManager;

  constructor(config: PWAConfig) {
    this.config = config;
    this.serviceWorkerManager = new ServiceWorkerManager(config);
    this.pushNotificationManager = new PushNotificationManager({
      publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "",
      vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "",
      enabled: config.enablePushNotifications,
      permissions: "default",
    });
    this.offlineManager = new OfflineManager({
      enabled: config.enableOfflineMode,
      cacheStrategy: config.cacheStrategy,
      cacheName: config.cacheName,
      maxCacheSize: 50 * 1024 * 1024, // 50MB
      cacheExpiration: 7 * 24 * 60 * 60 * 1000, // 7 days
      offlineIndicator: true,
    });
  }

  // Initialize PWA
  async initialize(): Promise<void> {
    if (this.config.enableServiceWorker) {
      // Wait for service worker to be ready
      await new Promise<void>((resolve) => {
        const unsubscribe = this.serviceWorkerManager.subscribe((status) => {
          if (status.activated) {
            unsubscribe();
            resolve();
          }
        });
      });

      // Initialize push notifications
      if (this.config.enablePushNotifications) {
        const registration = this.serviceWorkerManager["registration"];
        if (registration) {
          await this.pushNotificationManager.initialize(registration);
        }
      }
    }
  }

  // Get service worker manager
  getServiceWorkerManager(): ServiceWorkerManager {
    return this.serviceWorkerManager;
  }

  // Get push notification manager
  getPushNotificationManager(): PushNotificationManager {
    return this.pushNotificationManager;
  }

  // Get offline manager
  getOfflineManager(): OfflineManager {
    return this.offlineManager;
  }

  // Install PWA
  async install(): Promise<boolean> {
    if ("beforeinstallprompt" in window) {
      const promptEvent = (
        window as Window & { beforeinstallprompt?: BeforeInstallPromptEvent }
      ).beforeinstallprompt;
      if (promptEvent) {
        const result = await promptEvent.prompt();
        return result.outcome === "accepted";
      }
    }
    return false;
  }

  // Check if PWA is installed
  isInstalled(): boolean {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }
}

// React hook for PWA
export function usePWA(config?: Partial<PWAConfig>) {
  const [pwaManager] = React.useState(() => {
    const defaultConfig: PWAConfig = {
      enableServiceWorker: true,
      enablePushNotifications: true,
      enableBackgroundSync: true,
      enableOfflineMode: true,
      cacheStrategy: "stale-while-revalidate",
      cacheName: "pwa-cache",
      offlinePage: "/offline",
      manifestPath: "/manifest.json",
      scope: "/",
      ...config,
    };

    return new PWAManager(defaultConfig);
  });

  const [serviceWorkerStatus, setServiceWorkerStatus] =
    React.useState<ServiceWorkerStatus>({
      supported: false,
      enabled: false,
      registered: false,
      installing: false,
      activated: false,
      error: null,
    });

  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const [isInstalled, setIsInstalled] = React.useState(false);
  const [updateAvailable, setUpdateAvailable] = React.useState(false);

  React.useEffect(() => {
    // Initialize PWA
    pwaManager.initialize();

    // Subscribe to service worker status
    const unsubscribeSW = pwaManager
      .getServiceWorkerManager()
      .subscribe((status) => {
        setServiceWorkerStatus(status);
      });

    // Subscribe to online/offline status
    const unsubscribeOffline = pwaManager
      .getOfflineManager()
      .subscribe((online) => {
        setIsOnline(online);
      });

    // Check if PWA is installed
    setIsInstalled(pwaManager.isInstalled());

    // Listen for update available event
    const handleUpdateAvailable = () => {
      setUpdateAvailable(true);
    };

    window.addEventListener("sw-update-available", handleUpdateAvailable);

    return () => {
      unsubscribeSW();
      unsubscribeOffline();
      window.removeEventListener("sw-update-available", handleUpdateAvailable);
    };
  }, [pwaManager]);

  // Install PWA
  const install = React.useCallback(async (): Promise<boolean> => {
    return pwaManager.install();
  }, [pwaManager]);

  // Skip waiting for update
  const skipWaiting = React.useCallback(async (): Promise<void> => {
    await pwaManager.getServiceWorkerManager().skipWaiting();
  }, [pwaManager]);

  // Subscribe to push notifications
  const subscribeToPush =
    React.useCallback(async (): Promise<PushSubscription | null> => {
      return pwaManager.getPushNotificationManager().subscribe();
    }, [pwaManager]);

  // Show notification
  const showNotification = React.useCallback(
    (title: string, options?: NotificationOptions) => {
      pwaManager.getPushNotificationManager().showNotification(title, options);
    },
    [pwaManager]
  );

  return {
    serviceWorkerStatus,
    isOnline,
    isInstalled,
    updateAvailable,
    install,
    skipWaiting,
    subscribeToPush,
    showNotification,
    pwaManager,
  };
}

// PWA Install Prompt Component
export function PWAInstallPrompt() {
  const { isInstalled, install, serviceWorkerStatus } = usePWA();
  const [showPrompt, setShowPrompt] = React.useState(false);
  const [isInstalling, setIsInstalling] = React.useState(false);

  React.useEffect(() => {
    // Show install prompt if not installed and service worker is ready
    if (!isInstalled && serviceWorkerStatus.activated && !showPrompt) {
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isInstalled, serviceWorkerStatus.activated, showPrompt]);

  const handleInstall = React.useCallback(async () => {
    setIsInstalling(true);
    const success = await install();
    if (success) {
      setShowPrompt(false);
    }
    setIsInstalling(false);
  }, [install]);

  const handleDismiss = React.useCallback(() => {
    setShowPrompt(false);
  }, []);

  if (!showPrompt || isInstalled) {
    return null;
  }

  return React.createElement(
    "div",
    {
      className:
        "fixed bottom-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm z-50",
    },
    [
      React.createElement("div", { key: "content" }, [
        React.createElement(
          "h3",
          { key: "title", className: "font-semibold text-gray-900 mb-2" },
          "Install App"
        ),
        React.createElement(
          "p",
          { key: "description", className: "text-sm text-gray-600 mb-4" },
          "Install this app on your device for a better experience."
        ),
        React.createElement(
          "div",
          { key: "actions", className: "flex space-x-2" },
          [
            React.createElement(
              "button",
              {
                key: "install",
                onClick: handleInstall,
                disabled: isInstalling,
                className:
                  "px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50",
              },
              isInstalling ? "Installing..." : "Install"
            ),
            React.createElement(
              "button",
              {
                key: "dismiss",
                onClick: handleDismiss,
                className:
                  "px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300",
              },
              "Not Now"
            ),
          ]
        ),
      ]),
    ]
  );
}

// Offline Indicator Component
export function OfflineIndicator() {
  const { isOnline } = usePWA();
  const [showIndicator, setShowIndicator] = React.useState(false);

  React.useEffect(() => {
    if (!isOnline) {
      setShowIndicator(true);
    } else {
      const timer = setTimeout(() => {
        setShowIndicator(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  if (!showIndicator || isOnline) {
    return null;
  }

  return React.createElement(
    "div",
    {
      className:
        "fixed top-4 left-4 bg-red-600 text-white px-4 py-2 rounded-md shadow-lg z-50",
    },
    [
      React.createElement(
        "div",
        { key: "content", className: "flex items-center space-x-2" },
        [
          React.createElement("div", {
            key: "icon",
            className: "w-2 h-2 bg-white rounded-full",
          }),
          React.createElement(
            "span",
            { key: "text" },
            "You are offline. Some features may be unavailable."
          ),
        ]
      ),
    ]
  );
}

// Create PWA service instance
export function createPWAService(config?: Partial<PWAConfig>): PWAManager {
  const defaultConfig: PWAConfig = {
    enableServiceWorker: true,
    enablePushNotifications: true,
    enableBackgroundSync: true,
    enableOfflineMode: true,
    cacheStrategy: "stale-while-revalidate",
    cacheName: "pwa-cache",
    offlinePage: "/offline",
    manifestPath: "/manifest.json",
    scope: "/",
    ...config,
  };

  return new PWAManager(defaultConfig);
}
